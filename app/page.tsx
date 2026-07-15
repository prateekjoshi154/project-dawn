import type { Metadata } from "next";
import Storefront from "./Storefront";
import { products } from "../lib/catalog";

export const metadata: Metadata = {
  title: "DAWN/01 — Originals for Everyday India",
  description: "A temporary working concept for an original Pan-India streetwear label.",
};

export default function Home() {
  return <Storefront products={products} />;
}
