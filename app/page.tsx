import type { Metadata } from "next";
import Storefront from "./Storefront";
import { buildStorefrontCollectionGroups, getStorefrontProducts } from "../lib/storefront-catalog.server";
import { getContentForStorefrontRequest } from "../lib/admin/preview.server";

export const metadata: Metadata = {
  title: "DAWN — Originals for Everyday India",
  description: "A temporary working concept for an original Pan-India streetwear label.",
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [products, sections, tShirtSections] = await Promise.all([
    getStorefrontProducts(),
    getContentForStorefrontRequest("home", query["dawn-preview"] === "1"),
    getContentForStorefrontRequest("shop/t-shirts", query["dawn-preview"] === "1"),
  ]);
  const tShirts = products.filter((product) => product.category === "t-shirts");
  const grouping = buildStorefrontCollectionGroups(products, tShirts, tShirtSections);
  const collectionTags = Object.fromEntries(
    grouping.groups.flatMap((group) =>
      group.products.map((product) => [product.id, group.title]),
    ),
  );
  return <Storefront products={products} sections={sections} collectionTags={collectionTags} />;
}
