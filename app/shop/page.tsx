import type { Metadata } from "next";
import CatalogView from "../CatalogView";
import { getContentForStorefrontRequest } from "../../lib/admin/preview.server";
import { isShopPageLayout, MAIN_SHOP_PAGE_HANDLE } from "../../lib/admin/content-model";
import { getStorefrontCollection, getStorefrontProducts } from "../../lib/storefront-catalog.server";

export const metadata: Metadata = { title: "Shop Drop 001", description: "Explore every piece in the DAWN First Light capsule.", alternates: { canonical: "/shop" } };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [allProducts, collection, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("frontpage")
      .catch(() => null)
      .then((frontpage) => frontpage ?? getStorefrontCollection("new-drop").catch(() => null)),
    getContentForStorefrontRequest(`shop/${MAIN_SHOP_PAGE_HANDLE}`, query["dawn-preview"] === "1"),
  ]);
  const products = collection?.products ?? allProducts;
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "The current DAWN capsule",
  } : null;
  return <CatalogView
    eyebrow={presentation?.eyebrow || "DROP 001 / ALL PIECES"}
    title={presentation?.title || "THE CURRENT CAPSULE."}
    introduction={presentation?.body || "Original pieces built around expressive artwork, substantial fabric and everyday ease."}
    products={products}
    allProducts={allProducts}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
  />;
}
