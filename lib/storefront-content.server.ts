import "server-only";
import { decodeDisplayText } from "./admin/manual-breaks";

import {
  DAWN_CONTENT_SECTION_TYPE,
  isContentPage,
  isSafeStorefrontUrl,
  isSectionType,
  type ContentImage,
  type ContentPage,
  type DawnContentSection,
} from "./admin/content-model";
import { shopifyStorefrontRequest } from "./shopify/storefront.server";

type StorefrontImageReference = {
  id: string;
  image: Omit<ContentImage, "id"> & { id: string | null };
};

type StorefrontMetaobject = {
  id: string;
  handle: string;
  updatedAt: string;
  fields: Array<{
    key: string;
    value: string | null;
    reference: StorefrontImageReference | null;
  }>;
};

function toImage(reference: StorefrontImageReference | null): ContentImage | null {
  if (!reference?.image?.url) return null;
  return {
    id: reference.id,
    url: reference.image.url,
    altText: reference.image.altText,
    width: reference.image.width,
    height: reference.image.height,
  };
}

function toSection(metaobject: StorefrontMetaobject): DawnContentSection | null {
  const fields = new Map(metaobject.fields.map((field) => [field.key, field]));
  const page = fields.get("page")?.value ?? "";
  const sectionType = fields.get("section_type")?.value ?? "";
  const visible = fields.get("visible")?.value !== "false";
  if (!visible || !isContentPage(page) || !isSectionType(sectionType)) return null;
  const ctaUrl = fields.get("cta_url")?.value?.trim() ?? "";
  return {
    id: metaobject.id,
    handle: metaobject.handle,
    page,
    sectionType,
    title: decodeDisplayText(fields.get("title")?.value?.trim() ?? ""),
    eyebrow: fields.get("eyebrow")?.value?.trim() ?? "",
    body: fields.get("body")?.value?.trim() ?? "",
    image: toImage(fields.get("image")?.reference ?? null),
    mobileImage: toImage(fields.get("mobile_image")?.reference ?? null),
    altText: fields.get("alt_text")?.value?.trim() ?? "",
    ctaLabel: fields.get("cta_label")?.value?.trim() ?? "",
    ctaUrl: isSafeStorefrontUrl(ctaUrl) ? ctaUrl : "",
    sortOrder: Number(fields.get("sort_order")?.value ?? 0) || 0,
    visible: true,
    status: "ACTIVE",
    updatedAt: metaobject.updatedAt,
  };
}

export async function getStorefrontContent(page: ContentPage) {
  try {
    const data = await shopifyStorefrontRequest<{
      metaobjects: { nodes: StorefrontMetaobject[] };
    }>(`#graphql
      query DawnStorefrontContent {
        metaobjects(type: "${DAWN_CONTENT_SECTION_TYPE}", first: 100) {
          nodes {
            id handle updatedAt
            fields {
              key value
              reference {
                ... on MediaImage {
                  id
                  image {
                    id
                    url(transform: { maxWidth: 2400, preferredContentType: WEBP })
                    altText
                    width
                    height
                  }
                }
              }
            }
          }
        }
      }
    `, undefined, { cache: "force-cache", next: { revalidate: 300, tags: ["dawn-content"] } });
    return data.metaobjects.nodes
      .map(toSection)
      .filter((section): section is DawnContentSection => Boolean(section && section.page === page))
      .sort((left, right) => left.sortOrder - right.sortOrder || left.title.localeCompare(right.title));
  } catch {
    return [];
  }
}

export function firstContentSection(
  sections: DawnContentSection[],
  sectionType: DawnContentSection["sectionType"],
) {
  return sections.find((section) => section.sectionType === sectionType);
}
