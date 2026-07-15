import type { Metadata } from "next";
import CatalogView from "../CatalogView";
import { products } from "../../lib/catalog";

export const metadata: Metadata = { title: "Shop Drop 001", description: "Explore every piece in the DAWN/01 Afterimage capsule." };

export default function ShopPage() {
  return <CatalogView eyebrow="DROP 001 / ALL PIECES" title="THE CURRENT CAPSULE." introduction="Four original placeholders establishing the fit, tone and product-page system for the future label." products={products} />;
}
