import type { Metadata } from "next";
import CatalogView from "../CatalogView";
import { getStorefrontCollection, getStorefrontProducts } from "../../lib/storefront-catalog.server";

export const metadata: Metadata = { title: "Shop Drop 001", description: "Explore every piece in the DAWN First Light capsule.", alternates: { canonical: "/shop" } };

export default async function ShopPage() {
  const [allProducts, collection] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("new-drop").catch(() => null),
  ]);
  const products = collection?.products ?? allProducts;
  return <CatalogView eyebrow="DROP 001 / ALL PIECES" title="THE CURRENT CAPSULE." introduction="Six sampling concepts establishing the fit, artwork and product experience for DAWN." products={products} allProducts={allProducts} showCategoryTabs={false} compactShopLayout />;
}
