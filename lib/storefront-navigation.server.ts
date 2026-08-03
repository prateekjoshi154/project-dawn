import "server-only";

import { DAWN_MAIN_MENU_HANDLE, isSafeStorefrontUrl } from "./admin/content-model";
import { shopifyStorefrontRequest } from "./shopify/storefront.server";

export type StorefrontNavigationItem = { title: string; url: string };

export const fallbackStorefrontNavigation: StorefrontNavigationItem[] = [
  { title: "NEW DROP", url: "/shop" },
  { title: "T-SHIRTS", url: "/shop/t-shirts" },
  { title: "HOODIES", url: "/shop/hoodies" },
  { title: "STUDIO", url: "/studio" },
  { title: "AFTERLIGHT", url: "/collections/afterlight" },
  { title: "STORY", url: "/story" },
  { title: "SIZE GUIDE", url: "/help/size-guide" },
];

function storefrontUrl(value: string) {
  try {
    const url = new URL(value);
    const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.toLowerCase();
    if (url.hostname === "dawnclothing.in" || url.hostname === storeDomain) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    // Relative URLs are handled below.
  }
  return value;
}

export async function getStorefrontNavigation() {
  try {
    const data = await shopifyStorefrontRequest<{
      menu: { items: Array<{ title: string; url: string }> } | null;
    }, { handle: string }>(`#graphql
      query DawnStorefrontNavigation($handle: String!) {
        menu(handle: $handle) { items { title url } }
      }
    `, { handle: DAWN_MAIN_MENU_HANDLE }, {
      cache: "force-cache",
      next: { revalidate: 300, tags: ["dawn-navigation"] },
    });
    const items = (data.menu?.items ?? [])
      .map((item) => ({ title: item.title.trim(), url: storefrontUrl(item.url) }))
      .filter((item) => item.title && isSafeStorefrontUrl(item.url))
      .slice(0, 12);
    return items.length ? items : fallbackStorefrontNavigation;
  } catch {
    return fallbackStorefrontNavigation;
  }
}
