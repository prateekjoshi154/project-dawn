import type { Metadata } from "next";
import CatalogView from "../CatalogView";
import { getContentForStorefrontRequest } from "../../lib/admin/preview.server";
import { isShopPageLayout, MAIN_SHOP_PAGE_HANDLE } from "../../lib/admin/content-model";
import { emptyDepartmentCopy, filterDepartment, filterTeeLine } from "../../lib/shop-merchandising";
import { getStorefrontCollection, getStorefrontProducts } from "../../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop DAWN 240 GSM oversized T-shirts. Hoodies upcoming.",
  alternates: { canonical: "/shop" },
};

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
  const catalog = collection?.products ?? allProducts;
  const tees = filterTeeLine(filterDepartment(catalog, "t-shirts"), "all");
  const empty = emptyDepartmentCopy("t-shirts");
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "DAWN 240 GSM oversized T-shirts",
  } : null;
  return <CatalogView
    eyebrow={presentation?.eyebrow || "T-SHIRT / 240 GSM OVERSIZED"}
    title={presentation?.title || "PEHLI ROSHNI."}
    introduction={presentation?.body || "240 GSM oversized cotton. Built for heat, commute and the long day."}
    products={tees}
    allProducts={allProducts}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
    department="t-shirts"
    teeLine="all"
    emptyTitle={empty.title}
    emptyBody={empty.body}
  />;
}
