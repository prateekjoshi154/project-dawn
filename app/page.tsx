import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getStorefrontCollection, getStorefrontProducts } from "../lib/storefront-catalog.server";
import { getContentForStorefrontRequest } from "../lib/admin/preview.server";

export const metadata: Metadata = {
  title: "DAWN — Originals for Everyday India",
  description: "Shop original DAWN streetwear, heavyweight essentials and expressive graphics made for everyday India.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "DAWN — Originals for Everyday India",
    description: "Shop original DAWN streetwear, heavyweight essentials and expressive graphics made for everyday India.",
    url: "/",
    images: [{ url: "/images/editorial/hero-dawn.webp", width: 1672, height: 941, alt: "DAWN originals for everyday India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DAWN — Originals for Everyday India",
    description: "Shop original DAWN streetwear, heavyweight essentials and expressive graphics made for everyday India.",
    images: ["/images/editorial/hero-dawn.webp"],
  },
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
