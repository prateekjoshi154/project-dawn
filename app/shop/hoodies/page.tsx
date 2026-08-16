import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { getContentForStorefrontRequest } from "../../../lib/admin/preview.server";
import { isShopPageLayout } from "../../../lib/admin/content-model";
import { buildStorefrontCollectionGroupsFromShopify, getStorefrontCollection, getStorefrontProducts } from "../../../lib/storefront-catalog.server";

export const metadata: Metadata = { title: "Hoodies", description: "Heavyweight hoodies from the DAWN working capsule.", alternates: { canonical: "/shop/hoodies" } };

export default async function HoodiesPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [products, collection, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("hoodies").catch(() => null),
    getContentForStorefrontRequest("shop/hoodies", query["dawn-preview"] === "1"),
  ]);
  const hoodies = collection?.products ?? products.filter((product) => product.category === "hoodies");
  const grouping = await buildStorefrontCollectionGroupsFromShopify(hoodies, sections);
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "DAWN hoodies",
  } : null;

  return <CatalogView
    eyebrow={presentation?.eyebrow || `CATEGORY / ${String(grouping.displayProducts.length).padStart(2, "0")} ${grouping.displayProducts.length === 1 ? "PIECE" : "PIECES"}`}
    title={presentation?.title || "HEAVYWEIGHT HOODIES."}
    introduction={presentation?.body || "Dense fleece, relaxed architecture and a studio-piece attitude built for movement after dark."}
    products={grouping.ungroupedProducts}
    groups={grouping.groups}
    allProducts={products}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
  />;
}
