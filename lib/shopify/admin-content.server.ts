import "server-only";
import { decodeDisplayText, encodeDisplayText } from "@/lib/admin/manual-breaks";

import {
  decodeHomeShowcaseSortOrder,
  DAWN_BADGE_KEY,
  DAWN_BADGE_NAMESPACE,
  DAWN_CARD_IMAGE_KEY,
  DAWN_CARD_IMAGE_NAMESPACE,
  DAWN_CONTENT_REVISION_TYPE,
  DAWN_CONTENT_SECTION_TYPE,
  DAWN_MAIN_MENU_HANDLE,
  encodeHomeShowcaseSortOrder,
  HOME_SHOWCASE_TYPE,
  isContentPage,
  isEditorialContentPage,
  isEditorialSectionForPage,
  isRepeatableEditorialSection,
  isSafeStorefrontUrl,
  isSectionType,
  isShopContentPage,
  isShopPageLayout,
  normalizeHandle,
  SHOP_COLLECTION_GROUP_TYPE,
  type ContentImage,
  type DawnContentSection,
  type DawnContentRevision,
  type DawnNavigation,
  type DawnNavigationItem,
  type DawnPageRecord,
  type ProductCardPresentation,
} from "@/lib/admin/content-model";
import { products as fallbackProducts } from "@/lib/catalog";
import { shopifyAdminRequest, ShopifyAdminError } from "./admin.server";

type ShopifyUserError = {
  field?: string[] | null;
  message: string;
  code?: string | null;
};

type AdminImageReference = {
  id: string;
  image: {
    id?: string | null;
    url: string;
    altText: string | null;
    width: number | null;
    height: number | null;
  } | null;
};

type AdminMetaobject = {
  id: string;
  handle: string;
  updatedAt: string;
  capabilities: {
    publishable: { status: "ACTIVE" | "DRAFT" } | null;
  };
  fields: Array<{
    key: string;
    value: string | null;
    reference: AdminImageReference | null;
  }>;
};

export type SaveContentSectionInput = {
  id?: string;
  handle: string;
  page: string;
  sectionType: string;
  title: string;
  eyebrow: string;
  body: string;
  altText: string;
  ctaLabel: string;
  ctaUrl: string;
  sortOrder: number;
  visible: boolean;
  imageId?: string | null;
  mobileImageId?: string | null;
  actor: string;
};

export type SavePageInput = {
  id?: string;
  title: string;
  handle: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
};

export type AdminCollectionOption = {
  id: string;
  title: string;
  handle: string;
};

export type DawnContentModelStatus = {
  section: boolean;
  revision: boolean;
  cardImage: boolean;
  badge: boolean;
  material: boolean;
  fit: boolean;
  care: boolean;
  detailLines: boolean;
  ready: boolean;
};

const PRODUCT_CONTENT_METAFIELD_DEFINITIONS = [
  {
    statusKey: "material" as const,
    name: "DAWN product material",
    key: "material",
    description: "Product-specific material information displayed by the DAWN storefront.",
    type: "multi_line_text_field",
  },
  {
    statusKey: "fit" as const,
    name: "DAWN product fit",
    key: "fit",
    description: "Product-specific fit information displayed by the DAWN storefront.",
    type: "multi_line_text_field",
  },
  {
    statusKey: "care" as const,
    name: "DAWN product care",
    key: "care",
    description: "Product-specific care instructions displayed by the DAWN storefront.",
    type: "multi_line_text_field",
  },
  {
    statusKey: "detailLines" as const,
    name: "DAWN product details",
    key: "detail_lines",
    description: "Ordered product-detail lines displayed by the DAWN storefront.",
    type: "list.single_line_text_field",
  },
];

const CONTENT_SECTION_DEFINITION = {
  name: "DAWN content section",
  type: DAWN_CONTENT_SECTION_TYPE,
  description:
    "Approved presentation content for the DAWN headless storefront. Contains no commerce controls.",
  displayNameKey: "title",
  access: { storefront: "PUBLIC_READ" },
  capabilities: { publishable: { enabled: true } },
  fieldDefinitions: [
    { name: "Page", key: "page", type: "single_line_text_field", required: true },
    { name: "Section type", key: "section_type", type: "single_line_text_field", required: true },
    { name: "Title", key: "title", type: "single_line_text_field", required: true },
    { name: "Eyebrow", key: "eyebrow", type: "single_line_text_field" },
    { name: "Body", key: "body", type: "multi_line_text_field" },
    { name: "Desktop image", key: "image", type: "file_reference" },
    { name: "Mobile image", key: "mobile_image", type: "file_reference" },
    { name: "Alt text", key: "alt_text", type: "single_line_text_field" },
    { name: "CTA label", key: "cta_label", type: "single_line_text_field" },
    { name: "CTA URL", key: "cta_url", type: "single_line_text_field" },
    { name: "Sort order", key: "sort_order", type: "number_integer" },
    { name: "Visible", key: "visible", type: "boolean" },
  ],
};

const CONTENT_REVISION_DEFINITION = {
  name: "DAWN content revision",
  type: DAWN_CONTENT_REVISION_TYPE,
  description: "Private rollback snapshots created before DAWN content changes.",
  displayNameKey: "label",
  access: { storefront: "NONE" },
  fieldDefinitions: [
    { name: "Label", key: "label", type: "single_line_text_field", required: true },
    { name: "Resource ID", key: "resource_id", type: "single_line_text_field", required: true },
    { name: "Resource type", key: "resource_type", type: "single_line_text_field", required: true },
    { name: "Snapshot", key: "snapshot", type: "json", required: true },
    { name: "Actor", key: "actor", type: "single_line_text_field" },
    { name: "Created at", key: "created_at", type: "date_time", required: true },
  ],
};

function requireNoUserErrors(operation: string, errors: ShopifyUserError[]) {
  if (errors.length === 0) return;
  throw new ShopifyAdminError(
    `${operation}: ${errors.map((error) => error.message).join("; ")}`,
    400,
  );
}

function fieldMap(metaobject: AdminMetaobject) {
  return new Map(metaobject.fields.map((field) => [field.key, field]));
}

function imageFromReference(reference: AdminImageReference | null): ContentImage | null {
  if (!reference?.image) return null;
  return {
    id: reference.id,
    url: reference.image.url,
    altText: reference.image.altText,
    width: reference.image.width,
    height: reference.image.height,
  };
}

function toContentSection(metaobject: AdminMetaobject): DawnContentSection | null {
  const fields = fieldMap(metaobject);
  const page = fields.get("page")?.value ?? "";
  const sectionType = fields.get("section_type")?.value ?? "";
  if (!isContentPage(page) || !isSectionType(sectionType)) return null;

  return {
    id: metaobject.id,
    handle: metaobject.handle,
    page,
    sectionType,
    title: decodeDisplayText(fields.get("title")?.value ?? "Untitled section"),
    eyebrow: fields.get("eyebrow")?.value ?? "",
    body: fields.get("body")?.value ?? "",
    image: imageFromReference(fields.get("image")?.reference ?? null),
    mobileImage: imageFromReference(
      fields.get("mobile_image")?.reference ?? null,
    ),
    altText: fields.get("alt_text")?.value ?? "",
    ctaLabel: fields.get("cta_label")?.value ?? "",
    ctaUrl: fields.get("cta_url")?.value ?? "",
    sortOrder: Number(fields.get("sort_order")?.value ?? 0) || 0,
    visible: fields.get("visible")?.value !== "false",
    status: metaobject.capabilities.publishable?.status ?? "DRAFT",
    updatedAt: metaobject.updatedAt,
  };
}

function contentSectionsFromNodes(nodes: AdminMetaobject[]) {
  return nodes
    .map(toContentSection)
    .filter((section): section is DawnContentSection => Boolean(section))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

function validateContentInput(input: SaveContentSectionInput) {
  const handle = normalizeHandle(input.handle || input.title);
  if (!handle) throw new ShopifyAdminError("A valid section handle is required.", 400);
  if (!isContentPage(input.page)) {
    throw new ShopifyAdminError("Choose an approved storefront page.", 400);
  }
  if (!isSectionType(input.sectionType)) {
    throw new ShopifyAdminError("Choose an approved section type.", 400);
  }
  if (
    isEditorialContentPage(input.page) &&
    !isEditorialSectionForPage(input.page, input.sectionType)
  ) {
    throw new ShopifyAdminError("Choose an approved section for this page.", 400);
  }
  if (
    isShopContentPage(input.page) &&
    !isShopPageLayout(input.sectionType) &&
    input.sectionType !== SHOP_COLLECTION_GROUP_TYPE
  ) {
    throw new ShopifyAdminError("Choose an approved shop-page section.", 400);
  }
  if (!input.title.trim() || input.title.trim().length > 160) {
    throw new ShopifyAdminError("Section title must be between 1 and 160 characters.", 400);
  }
  if (!isSafeStorefrontUrl(input.ctaUrl.trim())) {
    throw new ShopifyAdminError("CTA URL must be an internal path or an HTTPS URL.", 400);
  }

  return {
    ...input,
    handle,
    title: input.title.trim(),
    eyebrow: input.eyebrow.trim().slice(0, 160),
    body: input.body.trim().slice(0, 5000),
    altText: input.altText.trim().slice(0, 300),
    ctaLabel: input.ctaLabel.trim().slice(0, 100),
    ctaUrl: input.ctaUrl.trim().slice(0, 500),
    sortOrder: Math.max(-9999, Math.min(9999, Math.trunc(input.sortOrder || 0))),
  };
}

export async function getDawnContentModelStatus(): Promise<DawnContentModelStatus> {
  const definitions = await shopifyAdminRequest<{
    section: { id: string } | null;
    revision: { id: string } | null;
    cardImage: { id: string } | null;
    badge: { id: string } | null;
    material: { id: string } | null;
    fit: { id: string } | null;
    care: { id: string } | null;
    detailLines: { id: string } | null;
  }>(`#graphql
    query DawnContentDefinitions {
      section: metaobjectDefinitionByType(type: "${DAWN_CONTENT_SECTION_TYPE}") { id }
      revision: metaobjectDefinitionByType(type: "${DAWN_CONTENT_REVISION_TYPE}") { id }
      cardImage: metafieldDefinition(
        identifier: {
          namespace: "${DAWN_CARD_IMAGE_NAMESPACE}"
          key: "${DAWN_CARD_IMAGE_KEY}"
          ownerType: PRODUCT
        }
      ) { id }
      badge: metafieldDefinition(
        identifier: {
          namespace: "${DAWN_BADGE_NAMESPACE}"
          key: "${DAWN_BADGE_KEY}"
          ownerType: PRODUCT
        }
      ) { id }
      material: metafieldDefinition(
        identifier: { namespace: "custom" key: "material" ownerType: PRODUCT }
      ) { id }
      fit: metafieldDefinition(
        identifier: { namespace: "custom" key: "fit" ownerType: PRODUCT }
      ) { id }
      care: metafieldDefinition(
        identifier: { namespace: "custom" key: "care" ownerType: PRODUCT }
      ) { id }
      detailLines: metafieldDefinition(
        identifier: { namespace: "custom" key: "detail_lines" ownerType: PRODUCT }
      ) { id }
    }
  `);

  const section = Boolean(definitions.section);
  const revision = Boolean(definitions.revision);
  const cardImage = Boolean(definitions.cardImage);
  const badge = Boolean(definitions.badge);
  const material = Boolean(definitions.material);
  const fit = Boolean(definitions.fit);
  const care = Boolean(definitions.care);
  const detailLines = Boolean(definitions.detailLines);
  return {
    section,
    revision,
    cardImage,
    badge,
    material,
    fit,
    care,
    detailLines,
    ready: section && revision && cardImage && badge && material && fit && care && detailLines,
  };
}

export async function ensureDawnContentModels() {
  const status = await getDawnContentModelStatus();
  if (status.ready) return status;

  if (!status.section) {
    const data = await shopifyAdminRequest<{
      metaobjectDefinitionCreate: {
        metaobjectDefinition: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { definition: Record<string, unknown> }>(
      `#graphql
        mutation CreateDawnContentDefinition($definition: MetaobjectDefinitionCreateInput!) {
          metaobjectDefinitionCreate(definition: $definition) {
            metaobjectDefinition { id }
            userErrors { field message code }
          }
        }
      `,
      { definition: CONTENT_SECTION_DEFINITION },
    );
    requireNoUserErrors(
      "Create DAWN content definition",
      data.metaobjectDefinitionCreate.userErrors,
    );
  }

  if (!status.revision) {
    const data = await shopifyAdminRequest<{
      metaobjectDefinitionCreate: {
        metaobjectDefinition: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { definition: Record<string, unknown> }>(
      `#graphql
        mutation CreateDawnRevisionDefinition($definition: MetaobjectDefinitionCreateInput!) {
          metaobjectDefinitionCreate(definition: $definition) {
            metaobjectDefinition { id }
            userErrors { field message code }
          }
        }
      `,
      { definition: CONTENT_REVISION_DEFINITION },
    );
    requireNoUserErrors(
      "Create DAWN revision definition",
      data.metaobjectDefinitionCreate.userErrors,
    );
  }

  if (!status.cardImage) {
    const data = await shopifyAdminRequest<{
      metafieldDefinitionCreate: {
        createdDefinition: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { definition: Record<string, unknown> }>(
      `#graphql
        mutation CreateDawnCardImageDefinition($definition: MetafieldDefinitionInput!) {
          metafieldDefinitionCreate(definition: $definition) {
            createdDefinition { id }
            userErrors { field message code }
          }
        }
      `,
      {
        definition: {
          name: "DAWN product card image",
          namespace: DAWN_CARD_IMAGE_NAMESPACE,
          key: DAWN_CARD_IMAGE_KEY,
          description:
            "Presentation-only product card image selected by the DAWN content panel.",
          ownerType: "PRODUCT",
          type: "file_reference",
          access: { storefront: "PUBLIC_READ" },
        },
      },
    );
    requireNoUserErrors(
      "Create product card image definition",
      data.metafieldDefinitionCreate.userErrors,
    );
  }

  if (!status.badge) {
    const data = await shopifyAdminRequest<{
      metafieldDefinitionCreate: {
        createdDefinition: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { definition: Record<string, unknown> }>(
      `#graphql
        mutation CreateDawnBadgeDefinition($definition: MetafieldDefinitionInput!) {
          metafieldDefinitionCreate(definition: $definition) {
            createdDefinition { id }
            userErrors { field message code }
          }
        }
      `,
      {
        definition: {
          name: "DAWN product card badge",
          namespace: DAWN_BADGE_NAMESPACE,
          key: DAWN_BADGE_KEY,
          description:
            "Short presentation label such as New, Limited or Studio Art.",
          ownerType: "PRODUCT",
          type: "single_line_text_field",
          access: { storefront: "PUBLIC_READ" },
        },
      },
    );
    requireNoUserErrors(
      "Create product card badge definition",
      data.metafieldDefinitionCreate.userErrors,
    );
  }

  for (const definition of PRODUCT_CONTENT_METAFIELD_DEFINITIONS) {
    if (status[definition.statusKey]) continue;
    const data = await shopifyAdminRequest<{
      metafieldDefinitionCreate: {
        createdDefinition: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { definition: Record<string, unknown> }>(
      `#graphql
        mutation CreateDawnProductContentDefinition($definition: MetafieldDefinitionInput!) {
          metafieldDefinitionCreate(definition: $definition) {
            createdDefinition { id }
            userErrors { field message code }
          }
        }
      `,
      {
        definition: {
          name: definition.name,
          namespace: "custom",
          key: definition.key,
          description: definition.description,
          ownerType: "PRODUCT",
          type: definition.type,
          access: { storefront: "PUBLIC_READ" },
        },
      },
    );
    requireNoUserErrors(
      `Create ${definition.name} definition`,
      data.metafieldDefinitionCreate.userErrors,
    );
  }

  const verified = await getDawnContentModelStatus();
  if (!verified.ready) {
    throw new ShopifyAdminError(
      "Shopify did not confirm all eight DAWN content models. Check the model status and try once more.",
      502,
    );
  }
  return verified;
}

export async function getAdminContentSections() {
  const data = await shopifyAdminRequest<{
    metaobjects: { nodes: AdminMetaobject[] };
  }>(`#graphql
    query DawnAdminContentSections {
      metaobjects(type: "${DAWN_CONTENT_SECTION_TYPE}", first: 100, sortKey: "updated_at", reverse: true) {
        nodes {
          id
          handle
          updatedAt
          capabilities { publishable { status } }
          fields {
            key
            value
            reference {
              ... on MediaImage {
                id
                image { id url altText width height }
              }
            }
          }
        }
      }
    }
  `);

  return contentSectionsFromNodes(data.metaobjects.nodes);
}

async function getAdminContentSectionById(id: string) {
  const data = await shopifyAdminRequest<{
    metaobject: AdminMetaobject | null;
  }, { id: string }>(
    `#graphql
      query DawnAdminContentSection($id: ID!) {
        metaobject(id: $id) {
          id
          handle
          updatedAt
          capabilities { publishable { status } }
          fields {
            key
            value
            reference {
              ... on MediaImage { id image { id url altText width height } }
            }
          }
        }
      }
    `,
    { id },
  );
  return data.metaobject ? toContentSection(data.metaobject) : null;
}

async function createContentRevision(section: DawnContentSection, actor: string) {
  const data = await shopifyAdminRequest<{
    metaobjectCreate: {
      metaobject: { id: string } | null;
      userErrors: ShopifyUserError[];
    };
  }, { metaobject: Record<string, unknown> }>(
    `#graphql
      mutation CreateDawnContentRevision($metaobject: MetaobjectCreateInput!) {
        metaobjectCreate(metaobject: $metaobject) {
          metaobject { id }
          userErrors { field message code }
        }
      }
    `,
    {
      metaobject: {
        type: DAWN_CONTENT_REVISION_TYPE,
        fields: [
          { key: "label", value: `${section.title} / ${new Date().toISOString()}` },
          { key: "resource_id", value: section.id },
          { key: "resource_type", value: DAWN_CONTENT_SECTION_TYPE },
          { key: "snapshot", value: JSON.stringify(section) },
          { key: "actor", value: actor },
          { key: "created_at", value: new Date().toISOString() },
        ],
      },
    },
  );
  requireNoUserErrors(
    "Create content revision",
    data.metaobjectCreate.userErrors,
  );
  try {
    await trimContentRevisions(section.id);
  } catch {
    console.warn("Could not trim old content revisions.");
  }
}

export async function saveAdminContentSection(input: SaveContentSectionInput) {
  const validated = validateContentInput(input);
  const fields = [
    { key: "page", value: validated.page },
    { key: "section_type", value: validated.sectionType },
    { key: "title", value: encodeDisplayText(validated.title) },
    { key: "eyebrow", value: validated.eyebrow },
    { key: "body", value: validated.body },
    { key: "alt_text", value: validated.altText },
    { key: "cta_label", value: validated.ctaLabel },
    { key: "cta_url", value: validated.ctaUrl },
    { key: "sort_order", value: String(validated.sortOrder) },
    { key: "visible", value: String(validated.visible) },
  ];
  if (validated.imageId) fields.push({ key: "image", value: validated.imageId });
  if (validated.mobileImageId) {
    fields.push({ key: "mobile_image", value: validated.mobileImageId });
  }
  const capabilities = {
    publishable: { status: validated.visible ? "ACTIVE" : "DRAFT" },
  };

  if (validated.id) {
    const existing = await getAdminContentSectionById(validated.id);
    if (!existing) throw new ShopifyAdminError("Content section was not found.", 404);
    await createContentRevision(existing, validated.actor);

    const data = await shopifyAdminRequest<{
      metaobjectUpdate: {
        metaobject: { id: string } | null;
        userErrors: ShopifyUserError[];
      };
    }, { id: string; metaobject: Record<string, unknown> }>(
      `#graphql
        mutation UpdateDawnContentSection($id: ID!, $metaobject: MetaobjectUpdateInput!) {
          metaobjectUpdate(id: $id, metaobject: $metaobject) {
            metaobject { id }
            userErrors { field message code }
          }
        }
      `,
      {
        id: validated.id,
        metaobject: {
          handle: validated.handle,
          redirectNewHandle: true,
          fields,
          capabilities,
        },
      },
    );
    requireNoUserErrors("Update content section", data.metaobjectUpdate.userErrors);
    return data.metaobjectUpdate.metaobject?.id ?? validated.id;
  }

  const data = await shopifyAdminRequest<{
    metaobjectCreate: {
      metaobject: { id: string } | null;
      userErrors: ShopifyUserError[];
    };
  }, { metaobject: Record<string, unknown> }>(
    `#graphql
      mutation CreateDawnContentSection($metaobject: MetaobjectCreateInput!) {
        metaobjectCreate(metaobject: $metaobject) {
          metaobject { id }
          userErrors { field message code }
        }
      }
    `,
    {
      metaobject: {
        type: DAWN_CONTENT_SECTION_TYPE,
        handle: validated.handle,
        fields,
        capabilities,
      },
    },
  );
  requireNoUserErrors("Create content section", data.metaobjectCreate.userErrors);
  if (!data.metaobjectCreate.metaobject) {
    throw new ShopifyAdminError("Shopify did not return the created section.");
  }
  return data.metaobjectCreate.metaobject.id;
}

export async function archiveAdminContentSection(id: string, actor: string) {
  const existing = await getAdminContentSectionById(id);
  if (!existing) throw new ShopifyAdminError("Content section was not found.", 404);
  await createContentRevision(existing, actor);
  const data = await shopifyAdminRequest<{
    metaobjectUpdate: { userErrors: ShopifyUserError[] };
  }, { id: string; metaobject: Record<string, unknown> }>(
    `#graphql
      mutation ArchiveDawnContentSection($id: ID!, $metaobject: MetaobjectUpdateInput!) {
        metaobjectUpdate(id: $id, metaobject: $metaobject) {
          userErrors { field message code }
        }
      }
    `,
    {
      id,
      metaobject: {
        fields: [{ key: "visible", value: "false" }],
        capabilities: { publishable: { status: "DRAFT" } },
      },
    },
  );
  requireNoUserErrors("Archive content section", data.metaobjectUpdate.userErrors);
}

async function deleteAdminMetaobject(id: string, operation: string) {
  const data = await shopifyAdminRequest<{
    metaobjectDelete: {
      deletedId: string | null;
      userErrors: ShopifyUserError[];
    };
  }, { id: string }>(
    `#graphql
      mutation DeleteDawnAdminMetaobject($id: ID!) {
        metaobjectDelete(id: $id) {
          deletedId
          userErrors { field message code }
        }
      }
    `,
    { id },
  );
  requireNoUserErrors(operation, data.metaobjectDelete.userErrors);
}

export async function deleteAdminContentSection(id: string, expectedPage: string) {
  if (!id.startsWith("gid://shopify/Metaobject/")) {
    throw new ShopifyAdminError("Invalid content section.", 400);
  }
  if (!isEditorialContentPage(expectedPage)) {
    throw new ShopifyAdminError("Choose a valid editorial page.", 400);
  }
  const existing = await getAdminContentSectionById(id);
  if (!existing) throw new ShopifyAdminError("Content section was not found.", 404);
  if (existing.page !== expectedPage || !isEditorialContentPage(existing.page)) {
    throw new ShopifyAdminError("This section belongs to another page.", 400);
  }

  const data = await shopifyAdminRequest<{
    metaobjects: { nodes: AdminRevisionMetaobject[] };
  }>(`#graphql
    query DawnContentRevisionsForCleanup {
      metaobjects(type: "${DAWN_CONTENT_REVISION_TYPE}", first: 250, sortKey: "updated_at", reverse: true) {
        nodes { id fields { key value } }
      }
    }
  `);
  const revisionIds = contentRevisionsFromNodes(data.metaobjects.nodes)
    .filter((revision) => revision.resourceId === existing.id)
    .map((revision) => revision.id);
  for (let index = 0; index < revisionIds.length; index += 5) {
    await Promise.all(
      revisionIds
        .slice(index, index + 5)
        .map((revisionId) => deleteAdminMetaobject(revisionId, "Delete content revision")),
    );
  }
  await deleteAdminMetaobject(existing.id, "Delete content section");
}

export async function deleteAdminShopPagePresentation(
  id: string,
  expectedPage: string,
  expectedSectionType?: string,
) {
  if (!id.startsWith("gid://shopify/Metaobject/")) {
    throw new ShopifyAdminError("Invalid shop-page presentation.", 400);
  }
  if (!isContentPage(expectedPage) || !expectedPage.startsWith("shop/")) {
    throw new ShopifyAdminError("Choose a valid shop page.", 400);
  }
  const existing = await getAdminContentSectionById(id);
  if (!existing) {
    throw new ShopifyAdminError("Shop-page presentation was not found.", 404);
  }
  if (existing.page !== expectedPage) {
    throw new ShopifyAdminError("This presentation belongs to another page.", 400);
  }
  if (expectedSectionType && existing.sectionType !== expectedSectionType) {
    throw new ShopifyAdminError("This shop-page section has a different type.", 400);
  }

  await deleteAdminMetaobject(id, "Remove shop-page presentation");
}

export async function duplicateAdminContentSection(id: string, actor: string) {
  const existing = await getAdminContentSectionById(id);
  if (!existing) throw new ShopifyAdminError("Content section was not found.", 404);
  if (!isRepeatableEditorialSection(existing.page, existing.sectionType)) {
    throw new ShopifyAdminError("Fixed page sections cannot be duplicated. Edit the existing section instead.", 400);
  }
  const suffix = Date.now().toString(36).slice(-6);
  const currentShowcasePosition = decodeHomeShowcaseSortOrder(existing.sortOrder);
  const duplicateSortOrder = existing.sectionType === HOME_SHOWCASE_TYPE
    ? encodeHomeShowcaseSortOrder(
      currentShowcasePosition.placement,
      currentShowcasePosition.order + 1,
    )
    : existing.sortOrder + 1;
  return saveAdminContentSection({
    handle: `${existing.handle}-copy-${suffix}`,
    page: existing.page,
    sectionType: existing.sectionType,
    title: `${existing.title} copy`,
    eyebrow: existing.eyebrow,
    body: existing.body,
    altText: existing.altText,
    ctaLabel: existing.ctaLabel,
    ctaUrl: existing.ctaUrl,
    sortOrder: duplicateSortOrder,
    visible: false,
    imageId: existing.image?.id,
    mobileImageId: existing.mobileImage?.id,
    actor,
  });
}

type AdminRevisionMetaobject = {
  id: string;
  fields: Array<{ key: string; value: string | null }>;
};

function toContentRevision(metaobject: AdminRevisionMetaobject): DawnContentRevision | null {
  const fields = new Map(metaobject.fields.map((field) => [field.key, field.value ?? ""]));
  try {
    const snapshot = JSON.parse(fields.get("snapshot") ?? "") as DawnContentSection;
    if (!snapshot?.id || !isContentPage(snapshot.page) || !isSectionType(snapshot.sectionType)) return null;
    return {
      id: metaobject.id,
      label: fields.get("label") ?? "Content revision",
      resourceId: fields.get("resource_id") ?? snapshot.id,
      actor: fields.get("actor") ?? "",
      createdAt: fields.get("created_at") ?? "",
      snapshot,
    };
  } catch {
    return null;
  }
}

function contentRevisionsFromNodes(nodes: AdminRevisionMetaobject[]) {
  return nodes
    .map(toContentRevision)
    .filter((revision): revision is DawnContentRevision => Boolean(revision))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function getAdminContentRevisions() {
  const data = await shopifyAdminRequest<{
    metaobjects: { nodes: AdminRevisionMetaobject[] };
  }>(`#graphql
    query DawnContentRevisions {
      metaobjects(type: "${DAWN_CONTENT_REVISION_TYPE}", first: 250, sortKey: "updated_at", reverse: true) {
        nodes { id fields { key value } }
      }
    }
  `);
  return contentRevisionsFromNodes(data.metaobjects.nodes);
}

const CONTENT_REVISION_RETENTION = 2;

async function trimContentRevisions(resourceId: string) {
  const revisions = (await getAdminContentRevisions())
    .filter((revision) => revision.resourceId === resourceId)
    .slice(CONTENT_REVISION_RETENTION);
  await Promise.all(
    revisions.map((revision) => deleteAdminMetaobject(revision.id, "Delete old content revision")),
  );
}

export async function getAdminShopPageWorkspace() {
  const data = await shopifyAdminRequest<{
    collections: { nodes: AdminCollectionOption[] };
    sections: { nodes: AdminMetaobject[] };
    revisions: { nodes: AdminRevisionMetaobject[] };
  }>(`#graphql
    query DawnAdminShopPageWorkspace {
      collections(first: 100, sortKey: TITLE) {
        nodes { id title handle }
      }
      sections: metaobjects(type: "${DAWN_CONTENT_SECTION_TYPE}", first: 100, sortKey: "updated_at", reverse: true) {
        nodes {
          id
          handle
          updatedAt
          capabilities { publishable { status } }
          fields {
            key
            value
            reference {
              ... on MediaImage { id image { id url altText width height } }
            }
          }
        }
      }
      revisions: metaobjects(type: "${DAWN_CONTENT_REVISION_TYPE}", first: 50, sortKey: "updated_at", reverse: true) {
        nodes { id fields { key value } }
      }
    }
  `);

  return {
    collections: data.collections.nodes,
    sections: contentSectionsFromNodes(data.sections.nodes),
    revisions: contentRevisionsFromNodes(data.revisions.nodes),
  };
}

export async function restoreAdminContentRevision(
  revisionId: string,
  actor: string,
  expectedPage?: string,
) {
  if (!revisionId.startsWith("gid://shopify/Metaobject/")) {
    throw new ShopifyAdminError("Invalid content revision.", 400);
  }
  const data = await shopifyAdminRequest<{
    metaobject: AdminRevisionMetaobject | null;
  }, { id: string }>(`#graphql
    query DawnContentRevision($id: ID!) {
      metaobject(id: $id) { id fields { key value } }
    }
  `, { id: revisionId });
  const revision = data.metaobject ? toContentRevision(data.metaobject) : null;
  if (!revision) throw new ShopifyAdminError("Content revision was not found.", 404);
  const snapshot = revision.snapshot;
  if (expectedPage && snapshot.page !== expectedPage) {
    throw new ShopifyAdminError("This saved version belongs to another page.", 400);
  }
  const currentSections = await getAdminContentSections();
  const current = currentSections.find(
    (section) =>
      section.id === snapshot.id ||
      (section.page === snapshot.page && section.handle === snapshot.handle),
  );
  return saveAdminContentSection({
    id: current?.id,
    handle: snapshot.handle,
    page: snapshot.page,
    sectionType: snapshot.sectionType,
    title: snapshot.title,
    eyebrow: snapshot.eyebrow,
    body: snapshot.body,
    altText: snapshot.altText,
    ctaLabel: snapshot.ctaLabel,
    ctaUrl: snapshot.ctaUrl,
    sortOrder: snapshot.sortOrder,
    visible: snapshot.visible && snapshot.status === "ACTIVE",
    imageId: snapshot.image?.id,
    mobileImageId: snapshot.mobileImage?.id,
    actor,
  });
}

export async function uploadAdminImage(file: File, altText: string) {
  const supportedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
  ]);
  if (!supportedTypes.has(file.type)) {
    throw new ShopifyAdminError("Use a JPG, PNG, WebP, AVIF or GIF image.", 400);
  }
  if (file.size <= 0 || file.size > 12 * 1024 * 1024) {
    throw new ShopifyAdminError("Image must be smaller than 12 MB.", 400);
  }
  const filename = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-120);

  const staged = await shopifyAdminRequest<{
    stagedUploadsCreate: {
      stagedTargets: Array<{
        url: string;
        resourceUrl: string;
        parameters: Array<{ name: string; value: string }>;
      }>;
      userErrors: ShopifyUserError[];
    };
  }, { input: Array<Record<string, unknown>> }>(
    `#graphql
      mutation DawnStagedImageUpload($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets { url resourceUrl parameters { name value } }
          userErrors { field message }
        }
      }
    `,
    {
      input: [
        {
          filename,
          mimeType: file.type,
          resource: "IMAGE",
          httpMethod: "POST",
        },
      ],
    },
  );
  requireNoUserErrors("Prepare image upload", staged.stagedUploadsCreate.userErrors);
  const target = staged.stagedUploadsCreate.stagedTargets[0];
  if (!target) throw new ShopifyAdminError("Shopify did not prepare the image upload.");

  const uploadBody = new FormData();
  for (const parameter of target.parameters) {
    uploadBody.append(parameter.name, parameter.value);
  }
  uploadBody.append("file", file, filename);
  const uploadResponse = await fetch(target.url, { method: "POST", body: uploadBody });
  if (!uploadResponse.ok) {
    throw new ShopifyAdminError(
      `Shopify image upload failed (HTTP ${uploadResponse.status}).`,
      502,
    );
  }

  const created = await shopifyAdminRequest<{
    fileCreate: {
      files: Array<{
        id: string;
        fileStatus: string;
        image: {
          url: string;
          altText: string | null;
          width: number | null;
          height: number | null;
        } | null;
      }>;
      userErrors: ShopifyUserError[];
    };
  }, { files: Array<Record<string, unknown>> }>(
    `#graphql
      mutation DawnFileCreate($files: [FileCreateInput!]!) {
        fileCreate(files: $files) {
          files {
            id
            fileStatus
            ... on MediaImage { image { url altText width height } }
          }
          userErrors { field message code }
        }
      }
    `,
    {
      files: [
        {
          alt: altText.trim().slice(0, 300),
          contentType: "IMAGE",
          originalSource: target.resourceUrl,
        },
      ],
    },
  );
  requireNoUserErrors("Create Shopify file", created.fileCreate.userErrors);
  const image = created.fileCreate.files[0];
  if (!image) throw new ShopifyAdminError("Shopify did not return the uploaded file.");
  return {
    id: image.id,
    url: image.image?.url ?? target.resourceUrl,
    altText: image.image?.altText ?? altText,
    width: image.image?.width ?? null,
    height: image.image?.height ?? null,
  } satisfies ContentImage;
}

export async function getAdminProductCardPresentations() {
  const data = await shopifyAdminRequest<{
    products: {
      nodes: Array<{
        id: string;
        title: string;
        handle: string;
        featuredImage: AdminImageReference["image"];
        media: { nodes: AdminImageReference[] };
        metafield: { value: string; reference: AdminImageReference | null } | null;
        badge: { value: string } | null;
      }>;
    };
  }>(`#graphql
    query DawnProductCardPresentations {
      products(first: 100, sortKey: TITLE) {
        nodes {
          id
          title
          handle
          featuredImage { id url altText width height }
          media(first: 20) {
            nodes {
              ... on MediaImage { id image { id url altText width height } }
            }
          }
          metafield(namespace: "${DAWN_CARD_IMAGE_NAMESPACE}", key: "${DAWN_CARD_IMAGE_KEY}") {
            value
            reference { ... on MediaImage { id image { id url altText width height } } }
          }
          badge: metafield(namespace: "${DAWN_BADGE_NAMESPACE}", key: "${DAWN_BADGE_KEY}") { value }
        }
      }
    }
  `);

  return data.products.nodes.map((product): ProductCardPresentation => ({
    id: product.id,
    title: product.title,
    handle: product.handle,
    featuredImage: product.featuredImage
      ? {
          id: product.featuredImage.id ?? "",
          url: product.featuredImage.url,
          altText: product.featuredImage.altText,
          width: product.featuredImage.width,
          height: product.featuredImage.height,
        }
      : null,
    media: product.media.nodes
      .filter((media) => Boolean(media?.id && media.image))
      .map((media) => ({
        id: media.id,
        image: {
          id: media.id,
          url: media.image!.url,
          altText: media.image!.altText,
          width: media.image!.width,
          height: media.image!.height,
        },
      })),
    selectedMediaId: product.metafield?.reference?.id ?? product.metafield?.value ?? null,
    badge:
      product.badge?.value.trim() ||
      fallbackProducts.find(
        (fallback) =>
          fallback.slug === product.handle || fallback.name === product.title,
      )?.badge ||
      "New",
  }));
}

export async function setAdminProductCardPresentation(
  productId: string,
  mediaId: string,
  badgeValue: string,
) {
  if (!productId.startsWith("gid://shopify/Product/")) {
    throw new ShopifyAdminError("Invalid Shopify product.", 400);
  }
  if (mediaId && !mediaId.startsWith("gid://shopify/MediaImage/")) {
    throw new ShopifyAdminError("Choose an image from this product's Shopify media.", 400);
  }
  const badge = badgeValue.trim().slice(0, 40);
  if (!badge) {
    throw new ShopifyAdminError("Enter a product card badge.", 400);
  }
  const metafields: Array<Record<string, unknown>> = [];
  if (mediaId) {
    metafields.push({
      ownerId: productId,
      namespace: DAWN_CARD_IMAGE_NAMESPACE,
      key: DAWN_CARD_IMAGE_KEY,
      type: "file_reference",
      value: mediaId,
    });
  }
  metafields.push({
    ownerId: productId,
    namespace: DAWN_BADGE_NAMESPACE,
    key: DAWN_BADGE_KEY,
    type: "single_line_text_field",
    value: badge,
  });
  const data = await shopifyAdminRequest<{
    metafieldsSet: { userErrors: ShopifyUserError[] };
  }, { metafields: Array<Record<string, unknown>> }>(
    `#graphql
      mutation SetDawnProductCardImage($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors { field message code }
        }
      }
    `,
    { metafields },
  );
  requireNoUserErrors("Save product card presentation", data.metafieldsSet.userErrors);
}

export async function getAdminPages() {
  const data = await shopifyAdminRequest<{
    pages: {
      nodes: Array<{
        id: string;
        title: string;
        handle: string;
        body: string;
        bodySummary: string;
        isPublished: boolean;
        publishedAt: string | null;
        updatedAt: string;
        seoTitle: { value: string } | null;
        seoDescription: { value: string } | null;
      }>;
    };
  }>(`#graphql
    query DawnAdminPages {
      pages(first: 100, sortKey: UPDATED_AT, reverse: true) {
        nodes {
          id title handle body bodySummary isPublished publishedAt updatedAt
          seoTitle: metafield(namespace: "global", key: "title_tag") { value }
          seoDescription: metafield(namespace: "global", key: "description_tag") { value }
        }
      }
    }
  `);
  return data.pages.nodes.map((page): DawnPageRecord => ({
    ...page,
    seoTitle: page.seoTitle?.value ?? "",
    seoDescription: page.seoDescription?.value ?? "",
  }));
}

function plainTextToSafeHtml(value: string) {
  return value
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) =>
      `<p>${paragraph
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/\n/g, "<br>")}</p>`,
    )
    .join("\n");
}

export async function saveAdminPage(input: SavePageInput) {
  const title = input.title.trim().slice(0, 160);
  const handle = normalizeHandle(input.handle || title);
  if (!title || !handle) throw new ShopifyAdminError("Page title and handle are required.", 400);
  const metafields = [
    input.seoTitle.trim()
      ? {
          namespace: "global",
          key: "title_tag",
          type: "single_line_text_field",
          value: input.seoTitle.trim().slice(0, 70),
        }
      : null,
    input.seoDescription.trim()
      ? {
          namespace: "global",
          key: "description_tag",
          type: "single_line_text_field",
          value: input.seoDescription.trim().slice(0, 320),
        }
      : null,
  ].filter((metafield): metafield is NonNullable<typeof metafield> => Boolean(metafield));
  const page = {
    title,
    handle,
    body: plainTextToSafeHtml(input.body.slice(0, 20000)),
    isPublished: input.isPublished,
    ...(metafields.length ? { metafields } : {}),
  };

  if (input.id) {
    const data = await shopifyAdminRequest<{
      pageUpdate: { page: { id: string } | null; userErrors: ShopifyUserError[] };
    }, { id: string; page: Record<string, unknown> }>(
      `#graphql
        mutation UpdateDawnPage($id: ID!, $page: PageUpdateInput!) {
          pageUpdate(id: $id, page: $page) {
            page { id }
            userErrors { field message code }
          }
        }
      `,
      { id: input.id, page: { ...page, redirectNewHandle: true } },
    );
    requireNoUserErrors("Update page", data.pageUpdate.userErrors);
    return data.pageUpdate.page?.id ?? input.id;
  }

  const data = await shopifyAdminRequest<{
    pageCreate: { page: { id: string } | null; userErrors: ShopifyUserError[] };
  }, { page: Record<string, unknown> }>(
    `#graphql
      mutation CreateDawnPage($page: PageCreateInput!) {
        pageCreate(page: $page) {
          page { id }
          userErrors { field message code }
        }
      }
    `,
    { page },
  );
  requireNoUserErrors("Create page", data.pageCreate.userErrors);
  if (!data.pageCreate.page) throw new ShopifyAdminError("Shopify did not return the page.");
  return data.pageCreate.page.id;
}

export async function deleteAdminPage(id: string) {
  if (!id.startsWith("gid://shopify/Page/")) {
    throw new ShopifyAdminError("Invalid Shopify page.", 400);
  }
  const data = await shopifyAdminRequest<{
    pageDelete: { deletedPageId: string | null; userErrors: ShopifyUserError[] };
  }, { id: string }>(
    `#graphql
      mutation DeleteDawnPage($id: ID!) {
        pageDelete(id: $id) {
          deletedPageId
          userErrors { field message code }
        }
      }
    `,
    { id },
  );
  requireNoUserErrors("Delete page", data.pageDelete.userErrors);
  if (!data.pageDelete.deletedPageId) {
    throw new ShopifyAdminError("Shopify did not confirm the page deletion.");
  }
}

function publicMenuUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return `https://dawnclothing.in${value}`;
  }
  return value;
}

function storefrontMenuUrl(value: string) {
  try {
    const url = new URL(value);
    return url.hostname === "dawnclothing.in" || url.hostname.endsWith(".myshopify.com")
      ? `${url.pathname}${url.search}${url.hash}`
      : value;
  } catch {
    return value;
  }
}

export async function getAdminNavigation(): Promise<DawnNavigation> {
  const data = await shopifyAdminRequest<{
    menus: { nodes: Array<{
      id: string;
      handle: string;
      title: string;
      items: Array<{ id: string; title: string; url: string | null; type: string; resourceId: string | null }>;
    }> };
  }>(
    `#graphql
      query DawnAdminNavigation {
        menus(first: 100) {
          nodes {
            id handle title
            items { id title url type resourceId }
          }
        }
      }
    `,
  );
  const menu = data.menus.nodes.find((candidate) => candidate.handle === DAWN_MAIN_MENU_HANDLE);
  if (!menu) {
    return { id: null, handle: DAWN_MAIN_MENU_HANDLE, title: "DAWN main menu", items: [] };
  }
  return {
    ...menu,
    items: menu.items.map((item) => ({ ...item, url: storefrontMenuUrl(item.url ?? "") })),
  };
}

export async function saveAdminNavigation(items: DawnNavigationItem[]) {
  const cleanItems = items
    .slice(0, 20)
    .map((item) => ({ title: item.title.trim().slice(0, 80), url: item.url.trim().slice(0, 500) }))
    .filter((item) => item.title && isSafeStorefrontUrl(item.url));
  const menuItems = cleanItems.map((item) => ({
    title: item.title,
    type: "HTTP",
    url: publicMenuUrl(item.url),
    items: [],
  }));
  const existing = await getAdminNavigation();
  if (existing.id) {
    const data = await shopifyAdminRequest<{
      menuUpdate: { userErrors: ShopifyUserError[] };
    }, { id: string; title: string; handle: string; items: Array<Record<string, unknown>> }>(
      `#graphql
        mutation UpdateDawnNavigation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) {
          menuUpdate(id: $id, title: $title, handle: $handle, items: $items) {
            userErrors { field message code }
          }
        }
      `,
      {
        id: existing.id,
        title: "DAWN main menu",
        handle: DAWN_MAIN_MENU_HANDLE,
        items: menuItems,
      },
    );
    requireNoUserErrors("Update navigation", data.menuUpdate.userErrors);
    return;
  }
  const data = await shopifyAdminRequest<{
    menuCreate: { userErrors: ShopifyUserError[] };
  }, { title: string; handle: string; items: Array<Record<string, unknown>> }>(
    `#graphql
      mutation CreateDawnNavigation($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
        menuCreate(title: $title, handle: $handle, items: $items) {
          userErrors { field message code }
        }
      }
    `,
    { title: "DAWN main menu", handle: DAWN_MAIN_MENU_HANDLE, items: menuItems },
  );
  requireNoUserErrors("Create navigation", data.menuCreate.userErrors);
}

export async function getAdminCollections() {
  const data = await shopifyAdminRequest<{
    collections: { nodes: AdminCollectionOption[] };
  }>(`#graphql
    query DawnAdminCollections {
      collections(first: 100, sortKey: TITLE) { nodes { id title handle } }
    }
  `);
  return data.collections.nodes;
}
