import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getContentForStorefrontRequest } from "../lib/admin/preview.server";
import { isTShirt } from "../lib/shop-merchandising";
import { getStorefrontCollection, getStorefrontProducts } from "../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "DAWN — Clothing",
  description: "DAWN clothing. 240 GSM oversized T-shirts now. Hoodies upcoming.",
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
  const products = (collection?.products ?? allProducts).filter(isTShirt);
  return <Storefront products={products} sections={sections} />;
}
