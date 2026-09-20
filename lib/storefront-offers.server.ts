import "server-only";

import type { PublicOffer } from "./offers";
import {
  getShopifyAdminScopeStatus,
  type ShopifyAdminScopeStatus,
  shopifyAdminRequest,
} from "./shopify/admin.server";

const PUBLIC_DISCOUNT_TAG = "storefront";

type ShopifyPublicDiscount = {
  __typename: string;
  title: string;
  shortSummary: string;
  tags: string[];
  codes?: { nodes: Array<{ code: string }> };
  minimumRequirement?:
    | {
        __typename: "DiscountMinimumQuantity";
        greaterThanOrEqualToQuantity: string;
      }
    | {
        __typename: "DiscountMinimumSubtotal";
        greaterThanOrEqualToSubtotal: { amount: string; currencyCode: string };
      }
    | null;
  customerBuys?: {
    value:
      | { __typename: "DiscountQuantity"; quantity: string }
      | { __typename: "DiscountPurchaseAmount"; amount: string };
  };
};

type ShopifyPublicDiscountNode = {
  id: string;
  discount: ShopifyPublicDiscount;
};

const PUBLIC_DISCOUNT_QUERY = `#graphql
  query DawnPublicDiscounts($query: String!) {
    discountNodes(first: 50, query: $query, sortKey: TITLE) {
      nodes {
        id
        discount {
          __typename
          ... on DiscountCodeBasic {
            title shortSummary tags
            minimumRequirement {
              __typename
              ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
              ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
            }
            codes(first: 1) { nodes { code } }
          }
          ... on DiscountCodeBxgy {
            title shortSummary: summary tags
            customerBuys {
              value {
                __typename
                ... on DiscountQuantity { quantity }
                ... on DiscountPurchaseAmount { amount }
              }
            }
            codes(first: 1) { nodes { code } }
          }
          ... on DiscountCodeFreeShipping {
            title shortSummary tags
            minimumRequirement {
              __typename
              ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
              ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
            }
            codes(first: 1) { nodes { code } }
          }
          ... on DiscountAutomaticBasic {
            title shortSummary tags
            minimumRequirement {
              __typename
              ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
              ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
            }
          }
          ... on DiscountAutomaticBxgy {
            title shortSummary: summary tags
            customerBuys {
              value {
                __typename
                ... on DiscountQuantity { quantity }
                ... on DiscountPurchaseAmount { amount }
              }
            }
          }
          ... on DiscountAutomaticFreeShipping {
            title shortSummary tags
            minimumRequirement {
              __typename
              ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
              ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
            }
          }
        }
      }
    }
  }
`;

async function getActiveDiscountNodes(): Promise<ShopifyPublicDiscountNode[]> {
  const data = await shopifyAdminRequest<{
    discountNodes: { nodes: ShopifyPublicDiscountNode[] };
  }, { query: string }>(PUBLIC_DISCOUNT_QUERY, { query: "status:active" }, {
    requiredScopes: ["read_discounts"],
  });
  return data.discountNodes.nodes;
}

function taggedForStorefront(discount: ShopifyPublicDiscount) {
  return discount.tags.some(
    (tag) => tag.trim().toLocaleLowerCase("en-IN") === PUBLIC_DISCOUNT_TAG,
  );
}

function formatMinimumAmount(amount: string, currencyCode: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function storefrontRequirement(discount: ShopifyPublicDiscount) {
  if (discount.minimumRequirement?.__typename === "DiscountMinimumQuantity") {
    return `Minimum quantity of ${discount.minimumRequirement.greaterThanOrEqualToQuantity}`;
  }
  if (discount.minimumRequirement?.__typename === "DiscountMinimumSubtotal") {
    const minimum = discount.minimumRequirement.greaterThanOrEqualToSubtotal;
    return `Minimum purchase of ${formatMinimumAmount(minimum.amount, minimum.currencyCode)}`;
  }
  if (discount.customerBuys?.value.__typename === "DiscountQuantity") {
    return `Minimum quantity of ${discount.customerBuys.value.quantity}`;
  }
  return discount.shortSummary.trim();
}

function toPublicOffer({ id, discount }: ShopifyPublicDiscountNode): PublicOffer {
  const code = discount.__typename.startsWith("DiscountCode")
    ? discount.codes?.nodes[0]?.code.trim().toLocaleUpperCase("en-IN") || null
    : null;
  return {
    id,
    title: discount.title.trim(),
    description: storefrontRequirement(discount),
    code,
  };
}

export type StorefrontOfferDiagnostic = {
  access: ShopifyAdminScopeStatus;
  activeDiscountCount: number;
  taggedDiscounts: Array<{
    title: string;
    code: string | null;
    tags: string[];
    type: string;
  }>;
  error: string | null;
};

export async function getStorefrontOffers(): Promise<PublicOffer[]> {
  try {
    return (await getActiveDiscountNodes())
      .filter(({ discount }) => taggedForStorefront(discount))
      .map(toPublicOffer);
  } catch (error) {
    console.error("Shopify public offer discovery failed.", error);
    // Keep catalogue, BAG and secure checkout available during an upstream failure.
    return [];
  }
}

export async function getStorefrontOfferDiagnostic(): Promise<StorefrontOfferDiagnostic> {
  const access = await getShopifyAdminScopeStatus(["read_discounts"]);
  try {
    const activeDiscounts = await getActiveDiscountNodes();
    return {
      access,
      activeDiscountCount: activeDiscounts.length,
      taggedDiscounts: activeDiscounts
        .filter(({ discount }) => taggedForStorefront(discount))
        .map(({ discount }) => ({
          title: discount.title.trim(),
          code: discount.__typename.startsWith("DiscountCode")
            ? discount.codes?.nodes[0]?.code.trim().toLocaleUpperCase("en-IN") || null
            : null,
          tags: discount.tags,
          type: discount.__typename,
        })),
      error: null,
    };
  } catch (cause) {
    return {
      access,
      activeDiscountCount: 0,
      taggedDiscounts: [],
      error: cause instanceof Error
        ? cause.message
        : "Shopify public-offer lookup could not be checked.",
    };
  }
}
