export const DAWN_CONTENT_SECTION_TYPE = "dawn_content_section";
export const DAWN_CONTENT_REVISION_TYPE = "dawn_content_revision";
export const DAWN_CARD_IMAGE_NAMESPACE = "dawn";
export const DAWN_CARD_IMAGE_KEY = "card_image";
export const DAWN_BADGE_NAMESPACE = "custom";
export const DAWN_BADGE_KEY = "badge";
export const DAWN_MAIN_MENU_HANDLE = "dawn-main-menu";
export const HOME_SHOWCASE_TYPE = "showcase" as const;
export const HOME_TOP_TICKER_TYPE = "top_ticker" as const;
export const HOME_HERO_TICKER_TYPE = "hero_ticker" as const;
export const HOME_SOCIAL_PROOF_TYPE = "social_proof" as const;
export const homeShowcasePlacements = [
  { value: "after_hero", label: "Below Hero", base: 100 },
  { value: "before_products", label: "Above Products", base: 200 },
  { value: "after_products", label: "Below Products", base: 300 },
  { value: "after_worlds", label: "Below DAWN Worlds", base: 400 },
  { value: "before_afterlight", label: "Above Afterlight", base: 500 },
  { value: "after_afterlight", label: "Below Afterlight", base: 600 },
] as const;
export type HomeShowcasePlacement = (typeof homeShowcasePlacements)[number]["value"];

export function encodeHomeShowcaseSortOrder(placement: string, order: number) {
  const selected = homeShowcasePlacements.find((candidate) => candidate.value === placement)
    ?? homeShowcasePlacements[5];
  return selected.base + Math.min(50, Math.max(1, Math.trunc(order) || 1));
}

export function decodeHomeShowcaseSortOrder(sortOrder: number) {
  const selected = homeShowcasePlacements.find(
    (candidate) => sortOrder > candidate.base && sortOrder <= candidate.base + 50,
  );
  if (selected) return { placement: selected.value, order: sortOrder - selected.base };
  if (sortOrder < 0) return { placement: "before_afterlight" as const, order: Math.max(1, sortOrder + 100) };
  return { placement: "after_afterlight" as const, order: Math.min(50, Math.max(1, sortOrder || 1)) };
}

export const contentPages = ["home", "studio", "afterlight", "story"] as const;
export type EditorialContentPage = (typeof contentPages)[number];
export type ShopContentPage = `shop/${string}`;
export type ContentPage = EditorialContentPage | ShopContentPage;

export const editorialSectionTypes = [
  "hero",
  "hero_image",
  "world_card",
  "look",
  "movement",
  "material",
  "takeover",
  "manifesto",
  "promo",
  HOME_SHOWCASE_TYPE,
  HOME_TOP_TICKER_TYPE,
  HOME_HERO_TICKER_TYPE,
  HOME_SOCIAL_PROOF_TYPE,
] as const;

export const editorialSectionOptions = [
  { page: "home", sectionType: HOME_TOP_TICKER_TYPE, label: "Home — Top ticker" },
  { page: "home", sectionType: HOME_HERO_TICKER_TYPE, label: "Home — Below-hero ticker" },
  { page: "home", sectionType: HOME_SOCIAL_PROOF_TYPE, label: "Home — Customer count" },
  { page: "home", sectionType: HOME_SHOWCASE_TYPE, label: "Home - Showcase card (repeatable)" },
  { page: "home", sectionType: "hero", label: "Home — Hero banner" },
  { page: "home", sectionType: "manifesto", label: "Home — Manifesto strip" },
  { page: "home", sectionType: "world_card", label: "Home — Collection card" },
  { page: "home", sectionType: "takeover", label: "Home — Feature takeover" },
  { page: "home", sectionType: "promo", label: "Home — Promotion" },
  { page: "studio", sectionType: "hero", label: "Studio — Hero" },
  { page: "studio", sectionType: "hero_image", label: "Studio — Hero image" },
  { page: "studio", sectionType: "look", label: "Studio — Look" },
  { page: "studio", sectionType: "material", label: "Studio — Material feature" },
  { page: "afterlight", sectionType: "hero", label: "Afterlight — Hero" },
  { page: "afterlight", sectionType: "movement", label: "Afterlight — Movement" },
  { page: "afterlight", sectionType: "manifesto", label: "Afterlight — Manifesto" },
  { page: "story", sectionType: "hero", label: "Story — Hero banner" },
] as const satisfies ReadonlyArray<{
  page: EditorialContentPage;
  sectionType: (typeof editorialSectionTypes)[number];
  label: string;
}>;

export const shopPageLayouts = ["shop_banner", "shop_split", "shop_text"] as const;
export type ShopPageLayout = (typeof shopPageLayouts)[number];
export const SHOP_COLLECTION_GROUP_TYPE = "collection_group" as const;
export const MAIN_SHOP_PAGE_HANDLE = "main-shop" as const;
export const LEGACY_SHOPIFY_FRONTPAGE_HANDLE = "frontpage" as const;

export const fixedShopPages = [
  { id: "dawn-shop-main", handle: MAIN_SHOP_PAGE_HANDLE, title: "Main Shop" },
  { id: "dawn-shop-t-shirts", handle: "t-shirts", title: "T-Shirts" },
  { id: "dawn-shop-hoodies", handle: "hoodies", title: "Hoodies" },
] as const;

export function getFixedShopPage(handle: string) {
  return fixedShopPages.find((page) => page.handle === handle);
}

export function shopPagePublicPath(handle: string) {
  return handle === MAIN_SHOP_PAGE_HANDLE ? "/shop" : `/shop/${handle}`;
}

export function isHiddenShopifyCollectionHandle(handle: string) {
  return handle === LEGACY_SHOPIFY_FRONTPAGE_HANDLE;
}

export const sectionTypes = [
  ...editorialSectionTypes,
  ...shopPageLayouts,
  SHOP_COLLECTION_GROUP_TYPE,
] as const;
export type SectionType = (typeof sectionTypes)[number];

export type ContentImage = {
  id: string;
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type DawnContentSection = {
  id: string;
  handle: string;
  page: ContentPage;
  sectionType: SectionType;
  title: string;
  eyebrow: string;
  body: string;
  image: ContentImage | null;
  mobileImage: ContentImage | null;
  altText: string;
  ctaLabel: string;
  ctaUrl: string;
  sortOrder: number;
  visible: boolean;
  status: "ACTIVE" | "DRAFT";
  updatedAt: string;
};

export type DawnContentRevision = {
  id: string;
  label: string;
  resourceId: string;
  actor: string;
  createdAt: string;
  snapshot: DawnContentSection;
};

export type DawnNavigationItem = {
  id?: string;
  title: string;
  url: string;
  resourceId?: string | null;
  type?: string;
};

export type DawnNavigation = {
  id: string | null;
  handle: string;
  title: string;
  items: DawnNavigationItem[];
};

export type DawnPageRecord = {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
  seoTitle: string;
  seoDescription: string;
};

export type ProductCardMedia = {
  id: string;
  image: ContentImage;
};

export type ProductCardPresentation = {
  id: string;
  title: string;
  handle: string;
  featuredImage: ContentImage | null;
  media: ProductCardMedia[];
  selectedMediaId: string | null;
  badge: string;
};

export function isEditorialSectionForPage(
  page: string,
  sectionType: string,
) {
  return editorialSectionOptions.some(
    (option) => option.page === page && option.sectionType === sectionType,
  );
}

export function shopCollectionHandleFromUrl(value: string) {
  const match = /^\/shop\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(value.trim());
  return match?.[1] ?? null;
}

export function isRepeatableEditorialSection(page: string, sectionType: string) {
  return (
    (page === "home" && (sectionType === HOME_SHOWCASE_TYPE || sectionType === "world_card")) ||
    (page === "studio" && sectionType === "look") ||
    (page === "afterlight" && sectionType === "movement")
  );
}

export function isContentPage(value: string): value is ContentPage {
  return isEditorialContentPage(value) || /^shop\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function isEditorialContentPage(value: string): value is EditorialContentPage {
  return contentPages.includes(value as EditorialContentPage);
}

export function isShopContentPage(value: string): value is ShopContentPage {
  return /^shop\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function isSectionType(value: string): value is SectionType {
  return sectionTypes.includes(value as SectionType);
}

export function isShopPageLayout(value: string): value is ShopPageLayout {
  return shopPageLayouts.includes(value as ShopPageLayout);
}

export function normalizeHandle(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isSafeStorefrontUrl(value: string) {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}
