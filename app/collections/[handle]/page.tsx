import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView from "@/app/CatalogView";
import { getStorefrontCollection } from "@/lib/storefront-catalog.server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  try {
    const collection = await getStorefrontCollection(handle);
    if (!collection) return { title: "Collection" };
    const canonical = `/shop/${collection.handle}`;
    return {
      title: collection.seo.title || collection.title,
      description: collection.seo.description || collection.description,
      alternates: { canonical },
      openGraph: { url: canonical },
    };
  } catch {
    return { title: "Collection" };
  }
}

export default async function ShopifyCollectionPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  let collection = null;
  try { collection = await getStorefrontCollection(handle); }
  catch { notFound(); }
  if (!collection) notFound();

  return <CatalogView
    eyebrow={`SHOPIFY COLLECTION / ${String(collection.products.length).padStart(2, "0")} PIECES`}
    title={collection.title}
    introduction={collection.description || `Explore the ${collection.title} collection.`}
    products={collection.products}
    allProducts={collection.products}
  />;
}
