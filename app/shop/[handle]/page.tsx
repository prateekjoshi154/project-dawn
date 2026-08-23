import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CatalogView from "@/app/CatalogView";
import { getContentForStorefrontRequest } from "@/lib/admin/preview.server";
import {
  isShopPageLayout,
  LEGACY_SHOPIFY_FRONTPAGE_HANDLE,
  MAIN_SHOP_PAGE_HANDLE,
  normalizeHandle,
  type DawnContentSection,
  type ShopContentPage,
} from "@/lib/admin/content-model";
import { buildStorefrontCollectionGroupsFromShopify, getStorefrontCollection } from "@/lib/storefront-catalog.server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  if (handle === LEGACY_SHOPIFY_FRONTPAGE_HANDLE || handle === MAIN_SHOP_PAGE_HANDLE) {
    return { title: "Shop Drop 001", alternates: { canonical: "/shop" } };
  }
  if (!handle || normalizeHandle(handle) !== handle) return { title: "Collection" };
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

export default async function ShopCollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  if (handle === LEGACY_SHOPIFY_FRONTPAGE_HANDLE || handle === MAIN_SHOP_PAGE_HANDLE) redirect("/shop");
  if (!handle || normalizeHandle(handle) !== handle) notFound();
  const contentPage = `shop/${handle}` as ShopContentPage;
  let collection: Awaited<ReturnType<typeof getStorefrontCollection>> = null;
  let sections: DawnContentSection[] = [];
  try {
    [collection, sections] = await Promise.all([
      getStorefrontCollection(handle),
      getContentForStorefrontRequest(contentPage, query["dawn-preview"] === "1"),
    ]);
  } catch {
    notFound();
  }
  if (!collection) notFound();
  const grouping = await buildStorefrontCollectionGroupsFromShopify(collection.products, sections);
  const presentation = sections.find((section) => isShopPageLayout(section.sectionType));
  const desktopImage = presentation?.image ?? presentation?.mobileImage;
  const heroMedia = desktopImage ? {
    desktop: desktopImage,
    mobile: presentation?.mobileImage,
    alt: presentation?.altText || desktopImage.altText || `${collection.title} collection`,
  } : null;

  return <CatalogView
    eyebrow={presentation?.eyebrow || `SHOPIFY COLLECTION / ${String(grouping.displayProducts.length).padStart(2, "0")} PIECES`}
    title={presentation?.title || collection.title}
    introduction={presentation?.body || collection.description || `Explore the ${collection.title} collection.`}
    products={grouping.ungroupedProducts}
    groups={grouping.groups}
    allProducts={grouping.displayProducts}
    heroMedia={heroMedia}
    heroLayout={presentation && isShopPageLayout(presentation.sectionType) ? presentation.sectionType : "shop_banner"}
    showCategoryTabs={false}
    compactShopLayout
  />;
}
