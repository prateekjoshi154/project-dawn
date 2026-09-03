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
    eyebrow={presentation?.eyebrow || "HOODIE / NEXT LAYER"}
    title={presentation?.title || "Next layer."}
    introduction={presentation?.body || "Same oversized attitude. More warmth. Soon."}
    products={hoodies}
    allProducts={products}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
    department="hoodies"
    emptyTitle={liveHoodies ? undefined : "Next layer incoming."}
    emptyBody={liveHoodies ? undefined : "Same oversized attitude, more warmth. Till then, 240 GSM tees stay the daily layer."}
    emptyCtaHref={liveHoodies ? undefined : "/shop/t-shirts"}
    emptyCtaLabel={liveHoodies ? undefined : "SHOP T-SHIRTS"}
  />;
}
