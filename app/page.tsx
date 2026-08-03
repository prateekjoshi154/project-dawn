import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getStorefrontProducts } from "../lib/storefront-catalog.server";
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
  const [products, sections] = await Promise.all([
    getStorefrontProducts(),
    getContentForStorefrontRequest("home", query["dawn-preview"] === "1"),
  ]);
  return <Storefront products={products} sections={sections} />;
}
