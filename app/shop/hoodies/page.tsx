import type { Metadata } from "next";
import CatalogView from "../../CatalogView";
import { getContentForStorefrontRequest } from "../../../lib/admin/preview.server";
import { isShopPageLayout } from "../../../lib/admin/content-model";
import { getStorefrontCollection, getStorefrontProducts } from "../../../lib/storefront-catalog.server";

export const metadata: Metadata = {
  title: "Hoodies — Upcoming",
  description: "DAWN hoodies are upcoming. 240 GSM oversized T-shirts are available now.",
  alternates: { canonical: "/shop/hoodies" },
};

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
  const liveHoodies = hoodies.length > 0;
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || "DAWN hoodies",
  } : null;

  return <CatalogView
    eyebrow={presentation?.eyebrow || "हुडी / AGLA LAYER"}
    title={presentation?.title || "Agla layer."}
    introduction={presentation?.body || "Same oversized attitude. Zyada warmth. Jaldi."}
    products={hoodies}
    allProducts={products}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
    department="hoodies"
    emptyTitle={liveHoodies ? undefined : "Agla layer."}
    emptyBody={liveHoodies ? undefined : "Hoodie cut ho raha hai — same oversized attitude, zyada warmth. Tab tak 240 GSM tee hi daily layer hai."}
    emptyCtaHref={liveHoodies ? undefined : "/shop/t-shirts"}
    emptyCtaLabel={liveHoodies ? undefined : "SHOP T-SHIRTS"}
  />;
}
