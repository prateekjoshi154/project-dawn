import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { products } from "../../../lib/catalog";

export const metadata: Metadata = { title: "T-Shirts", description: "Heavyweight oversized T-shirts from the DAWN working capsule." };

export default function TShirtsPage() {
  const tShirts = products.filter((product) => product.category === "t-shirts");
  return <CatalogView eyebrow={`CATEGORY / ${String(tShirts.length).padStart(2, "0")} PIECES`} title="HEAVYWEIGHT T-SHIRTS." introduction="Oversized unisex forms, substantial cotton and original graphics designed to work from close up and across a room." products={tShirts} allProducts={products} />;
}
