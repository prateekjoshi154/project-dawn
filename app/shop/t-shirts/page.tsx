import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { getContentForStorefrontRequest } from "../../../lib/admin/preview.server";
import { isShopPageLayout } from "../../../lib/admin/content-model";
import { emptyDepartmentCopy, filterDepartment, filterTeeLine } from "../../../lib/shop-merchandising";
import { getStorefrontCollection, getStorefrontProducts } from "../../../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "240 GSM Oversized T-Shirts",
  description: "DAWN 240 GSM oversized unisex T-shirts.",
  alternates: { canonical: "/shop/t-shirts" },
};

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
  const catalog = collection?.products ?? products.filter(
    (product) => product.category === "t-shirts" || product.category === "polos",
  );
  const tShirts = filterTeeLine(filterDepartment(catalog, "t-shirts"), "all");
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
    products={tShirts}
    allProducts={products}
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
