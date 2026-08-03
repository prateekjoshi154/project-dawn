import "server-only";

import { shopifyStorefrontRequest } from "./shopify/storefront.server";

export type StorefrontPageRecord = {
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo: { title: string | null; description: string | null };
};

export async function getStorefrontPage(handle: string) {
  const data = await shopifyStorefrontRequest<{
    page: StorefrontPageRecord | null;
  }, { handle: string }>(`#graphql
    query DawnStorefrontPage($handle: String!) {
      page(handle: $handle) {
        title handle body bodySummary seo { title description }
      }
    }
  `, { handle }, { cache: "force-cache", next: { revalidate: 300, tags: ["dawn-pages"] } });
  return data.page;
}

export function pageBodyParagraphs(body: string) {
  return body
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
