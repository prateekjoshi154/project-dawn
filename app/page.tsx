import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getStorefrontProducts } from "../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "DAWN — Originals for Everyday India",
  description: "A temporary working concept for an original Pan-India streetwear label.",
};

export default async function Home() {
  const products = await getStorefrontProducts();
  return <Storefront products={products} />;
}
