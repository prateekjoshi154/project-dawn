export const DAWN_CONTENT_SECTION_TYPE = "dawn_content_section";
export const DAWN_CONTENT_REVISION_TYPE = "dawn_content_revision";
export const DAWN_CARD_IMAGE_NAMESPACE = "dawn";
export const DAWN_CARD_IMAGE_KEY = "card_image";
export const DAWN_MAIN_MENU_HANDLE = "dawn-main-menu";

export const contentPages = ["home", "studio", "afterlight"] as const;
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
  "text",
] as const;

export const shopPageLayouts = ["shop_banner", "shop_split", "shop_text"] as const;
export type ShopPageLayout = (typeof shopPageLayouts)[number];

export const sectionTypes = [
  ...editorialSectionTypes,
  ...shopPageLayouts,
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
};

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
