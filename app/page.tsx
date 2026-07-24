import type { Metadata } from "next";
import Storefront from "./Storefront";
import { getStorefrontCatalog } from "../lib/catalog-service";

export const metadata: Metadata = {
  title: "DAWN — Originals for Everyday India",
  description: "A temporary working concept for an original Pan-India streetwear label.",
};

export default async function Home() {
  const { products } = await getStorefrontCatalog();
  return <Storefront products={products} />;
}
