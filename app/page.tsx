import type { Metadata } from "next";
import CatalogView from "./CatalogView";
import Storefront from "./Storefront";
import { getContentForStorefrontRequest } from "../lib/admin/preview.server";
import { isShopPageLayout } from "../lib/admin/content-model";
import { emptyDepartmentCopy, filterDepartment, filterTeeLine } from "../lib/shop-merchandising";
import { getStorefrontCollection, getStorefrontProducts } from "../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "DAWN — Clothing",
  description: "DAWN clothing. 240 GSM oversized T-shirts now. Hoodies upcoming.",
  alternates: { canonical: "/" },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const [allProducts, tShirtCollection, frontpage, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("t-shirts").catch(() => null),
    getStorefrontCollection("frontpage")
      .catch(() => null)
      .then((collection) => collection ?? getStorefrontCollection("new-drop").catch(() => null)),
    getContentForStorefrontRequest("shop/t-shirts", query["dawn-preview"] === "1"),
  ]);
  const catalog = tShirtCollection?.products ?? frontpage?.products ?? allProducts;
  const tShirts = filterTeeLine(filterDepartment(catalog, "t-shirts"), "all");
  const empty = emptyDepartmentCopy("t-shirts");
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "DAWN 240 GSM oversized T-shirts",
  } : null;

  return (
    <Storefront
      shop={
        <CatalogView
          eyebrow={presentation?.eyebrow || "T-SHIRT / 240 GSM OVERSIZED"}
          title={presentation?.title || "PEHLI ROSHNI."}
          introduction={presentation?.body || "240 GSM oversized cotton. Built for heat, commute and the long day."}
          products={tShirts}
          allProducts={allProducts}
          heroMedia={heroMedia}
          heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
          showCategoryTabs={false}
          compactShopLayout
          department="t-shirts"
          teeLine="all"
          emptyTitle={empty.title}
          emptyBody={empty.body}
        />
      }
    />
  );
}
