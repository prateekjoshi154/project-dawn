import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { getContentForStorefrontRequest } from "../../../lib/admin/preview.server";
import { isShopPageLayout } from "../../../lib/admin/content-model";
import { buildStorefrontCollectionGroupsFromShopify, getStorefrontCollection, getStorefrontProducts } from "../../../lib/storefront-catalog.server";

export const metadata: Metadata = { title: "T-Shirts", description: "Heavyweight oversized T-shirts from the DAWN working capsule.", alternates: { canonical: "/shop/t-shirts" } };

export default async function TShirtsPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [products, collection, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("t-shirts").catch(() => null),
    getContentForStorefrontRequest("shop/t-shirts", query["dawn-preview"] === "1"),
  ]);
  const tShirts = collection?.products ?? products.filter(
    (product) => product.category === "t-shirts" || product.category === "polos",
  );
  const grouping = await buildStorefrontCollectionGroupsFromShopify(tShirts, sections);
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "DAWN T-shirts",
  } : null;

  return <CatalogView
    eyebrow={presentation?.eyebrow || `CATEGORY / ${String(grouping.displayProducts.length).padStart(2, "0")} PIECES`}
    title={presentation?.title || "HEAVYWEIGHT T-SHIRTS."}
    introduction={presentation?.body || "Oversized unisex forms, substantial cotton and original graphics designed to work from close up and across a room."}
    products={grouping.ungroupedProducts}
    groups={grouping.groups}
    allProducts={products}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
  />;
}
