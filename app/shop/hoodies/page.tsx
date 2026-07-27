import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { getStorefrontProducts } from "../../../lib/storefront-catalog.server";

export const metadata: Metadata = { title: "Hoodies", description: "Heavyweight hoodies from the DAWN working capsule." };

export default async function HoodiesPage() {
  const products = await getStorefrontProducts();
  const hoodies = products.filter((product) => product.category === "hoodies");
  return <CatalogView eyebrow={`CATEGORY / ${String(hoodies.length).padStart(2, "0")} ${hoodies.length === 1 ? "PIECE" : "PIECES"}`} title="HEAVYWEIGHT HOODIES." introduction="Dense fleece, relaxed architecture and a studio-piece attitude built for movement after dark." products={hoodies} allProducts={products} />;
}
