import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getStorefrontCollection, getStorefrontProducts } from "../lib/storefront-catalog.server";
import { getContentForStorefrontRequest } from "../lib/admin/preview.server";

export const metadata: Metadata = {
  title: "DAWN — Originals for Everyday India",
  description: "A temporary working concept for an original Pan-India streetwear label.",
  alternates: { canonical: "/" },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [allProducts, collection, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("frontpage")
      .catch(() => null)
      .then((frontpage) => frontpage ?? getStorefrontCollection("new-drop").catch(() => null)),
    getContentForStorefrontRequest("home", query["dawn-preview"] === "1"),
  ]);
  const products = collection?.products ?? allProducts;
  return <Storefront products={products} sections={sections} />;
}
