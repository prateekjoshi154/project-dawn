import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { products } from "../../../lib/catalog";

export const metadata: Metadata = { title: "Hoodies", description: "Heavyweight hoodies from the DAWN/01 working capsule." };

export default function HoodiesPage() {
  const hoodies = products.filter((product) => product.category === "hoodies");
  return <CatalogView eyebrow="CATEGORY / 01 PIECE" title="HEAVYWEIGHT HOODIES." introduction="Dense fleece, relaxed architecture and a studio-piece attitude built for movement after dark." products={hoodies} />;
}
