import "server-only";

import type { PublicOffer } from "./offers";
import { shopifyAdminRequest } from "./shopify/admin.server";

const PUBLIC_DISCOUNT_TAG = "storefront";

type ShopifyPublicDiscount = {
  __typename: string;
  title: string;
  shortSummary: string;
  tags: string[];
  codes?: { nodes: Array<{ code: string }> };
};

export async function getStorefrontOffers(): Promise<PublicOffer[]> {
  try {
    const data = await shopifyAdminRequest<{
      discountNodes: {
        nodes: Array<{ id: string; discount: ShopifyPublicDiscount }>;
      };
    }, { query: string }>(`#graphql
      query DawnPublicDiscounts($query: String!) {
        discountNodes(first: 50, query: $query, sortKey: TITLE) {
          nodes {
            id
            discount {
              __typename
              ... on DiscountCodeBasic {
                title shortSummary tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountCodeBxgy {
                title shortSummary tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountCodeFreeShipping {
                title shortSummary tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountAutomaticBasic {
                title shortSummary tags
              }
              ... on DiscountAutomaticBxgy {
                title shortSummary: summary tags
              }
              ... on DiscountAutomaticFreeShipping {
                title shortSummary tags
              }
            }
          }
        }
      }
    `, { query: "status:active" }, {
      requiredScopes: ["read_discounts"],
    });

    return data.discountNodes.nodes.flatMap(({ id, discount }) => {
      const taggedForStorefront = discount.tags.some(
        (tag) => tag.trim().toLocaleLowerCase("en-IN") === PUBLIC_DISCOUNT_TAG,
      );
      if (!taggedForStorefront) return [];

      const code = discount.__typename.startsWith("DiscountCode")
        ? discount.codes?.nodes[0]?.code.trim().toLocaleUpperCase("en-IN") || null
        : null;
      return [{
        id,
        title: discount.title.trim(),
        description: discount.shortSummary.trim(),
        code,
      }];
    });
  } catch (error) {
    console.error("Shopify public offer discovery failed.", error);
    // Keep catalogue, BAG and secure checkout available during an upstream failure.
    return [];
  }
}
