import type { Metadata } from "next";
import CatalogView from "../CatalogView";
import { products } from "../../lib/catalog";

export const metadata: Metadata = { title: "Shop Drop 001", description: "Explore every piece in the DAWN First Light capsule." };

export default function ShopPage() {
  return <CatalogView eyebrow="DROP 001 / ALL PIECES" title="THE CURRENT CAPSULE." introduction="Six sampling concepts establishing the fit, artwork and product experience for DAWN." products={products} allProducts={products} />;
}
