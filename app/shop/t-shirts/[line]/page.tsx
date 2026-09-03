import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView from "../../../CatalogView";
import { getContentForStorefrontRequest } from "../../../../lib/admin/preview.server";
import { isShopPageLayout } from "../../../../lib/admin/content-model";
import { tShirtLine, tShirtLineIds } from "../../../../lib/brand-structure";
import { emptyDepartmentCopy, filterDepartment, filterTeeLine, teeLineLook } from "../../../../lib/shop-merchandising";
import { getStorefrontCollection, getStorefrontProducts } from "../../../../lib/storefront-catalog.server";

export function generateStaticParams() {
  return tShirtLineIds().map((line) => ({ line }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ line: string }>;
}): Promise<Metadata> {
  const { line: lineId } = await params;
  const line = tShirtLine(lineId);
  if (!line) return { title: "T-shirts" };
  return {
    title: `${line.name} T-shirts`,
    description: line.shop?.body || line.summary,
    alternates: { canonical: line.href || `/shop/t-shirts/${line.id}` },
  };
}

export default async function TShirtLinePage({
  params,
  searchParams,
}: {
  params: Promise<{ line: string }>;
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const [{ line: lineId }, query] = await Promise.all([params, searchParams]);
  const line = tShirtLine(lineId);
  if (!line) notFound();
  const [products, collection, sections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollection("t-shirts").catch(() => null),
    getContentForStorefrontRequest("shop/t-shirts", query["dawn-preview"] === "1"),
  ]);
  const catalog = collection?.products ?? products.filter(
    (product) => product.category === "t-shirts" || product.category === "polos",
  );
  const tShirts = filterTeeLine(filterDepartment(catalog, "t-shirts"), line.id);
  const shop = teeLineLook(line.id);
  const empty = shop
    ? { title: shop.emptyTitle, body: shop.emptyBody }
    : emptyDepartmentCopy("t-shirts");
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || `${line.name} T-shirts`,
  } : null;

  return <CatalogView
    eyebrow={shop?.eyebrow || presentation?.eyebrow || "T-SHIRT"}
    title={shop?.title || presentation?.title || line.name}
    introduction={shop?.body || presentation?.body || line.summary}
    products={tShirts}
    allProducts={products}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout={false}
    department="t-shirts"
    teeLine={line.id}
    emptyTitle={empty.title}
    emptyBody={empty.body}
    emptyCtaHref="/shop/t-shirts"
    emptyCtaLabel="ALL T-SHIRTS"
  />;
}
