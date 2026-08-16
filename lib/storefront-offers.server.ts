import "server-only";

import type { PublicOffer } from "./offers";
import { shopifyAdminRequest } from "./shopify/admin.server";

const PUBLIC_DISCOUNT_TAG = "storefront";

type ShopifyPublicDiscount = {
  __typename: string;
  title?: string;
  shortSummary?: string;
  status?: string;
  tags?: string[];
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
                title shortSummary status tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountCodeBxgy {
                title shortSummary status tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountCodeFreeShipping {
                title shortSummary status tags
                codes(first: 1) { nodes { code } }
              }
              ... on DiscountAutomaticBasic {
                title shortSummary status tags
              }
              ... on DiscountAutomaticBxgy {
                title shortSummary status tags
              }
              ... on DiscountAutomaticFreeShipping {
                title shortSummary status tags
              }
            }
          }
        }
      }
    `, { query: `status:active tag:${PUBLIC_DISCOUNT_TAG}` });

    return data.discountNodes.nodes.flatMap(({ id, discount }) => {
      const title = discount.title?.trim() ?? "";
      const taggedForStorefront = discount.tags?.some(
        (tag) => tag.toLocaleLowerCase("en-IN") === PUBLIC_DISCOUNT_TAG,
      );
      if (!title || discount.status !== "ACTIVE" || !taggedForStorefront) return [];

      const code = discount.__typename.startsWith("DiscountCode")
        ? discount.codes?.nodes[0]?.code.trim().toLocaleUpperCase("en-IN") || null
        : null;
      return [{
        id,
        title,
        description: discount.shortSummary?.trim() ?? "",
        code,
      }];
    });
  } catch {
    // Public offer discovery must never block catalogue, BAG or checkout.
    return [];
  }
}
