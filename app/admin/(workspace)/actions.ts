"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAction } from "@/lib/admin/auth.server";
import {
  archiveAdminContentSection,
  deleteAdminContentSection,
  deleteAdminShopPagePresentation,
  deleteAdminPage,
  duplicateAdminContentSection,
  ensureDawnContentModels,
  getAdminCollections,
  getAdminContentSections,
  saveAdminContentSection,
  saveAdminNavigation,
  saveAdminPage,
  restoreAdminContentRevision,
  setAdminProductCardPresentation,
  uploadAdminImage,
} from "@/lib/shopify/admin-content.server";
import {
  encodeHomeShowcaseSortOrder,
  HOME_SHOWCASE_TYPE,
  HOME_TOP_TICKER_TYPE,
  HOME_HERO_TICKER_TYPE,
  HOME_SOCIAL_PROOF_TYPE,
  getFixedShopPage,
  isHiddenShopifyCollectionHandle,
  isEditorialSectionForPage,
  isRepeatableEditorialSection,
  isShopPageLayout,
  normalizeHandle,
  SHOP_COLLECTION_GROUP_TYPE,
  shopPagePublicPath,
} from "@/lib/admin/content-model";
import { ShopifyAdminError } from "@/lib/shopify/admin.server";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function publicError(cause: unknown) {
  if (cause instanceof ShopifyAdminError && cause.status < 500) return cause.message;
  if (cause instanceof Error && /session|role|security|configured|cross-site/i.test(cause.message)) {
    return cause.message;
  }
  return "The change could not be saved. Check Shopify configuration and try again.";
}

function destination(path: string, key: "saved" | "error", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

export async function saveHomeHighlightAction(formData: FormData) {
  let error = "";
  try {
    const session = await requireAdminAction(formData);
    const slot = value(formData, "slot");
    if (![HOME_TOP_TICKER_TYPE, HOME_HERO_TICKER_TYPE, HOME_SOCIAL_PROOF_TYPE].includes(slot as typeof HOME_TOP_TICKER_TYPE)) {
      throw new ShopifyAdminError("Choose a valid home highlight.", 400);
    }
    const sections = await getAdminContentSections();
    const existing = sections.find((section) => section.page === "home" && section.sectionType === slot);
    let title: string;
    let eyebrow = "";
    let body = "";
    if (slot === HOME_SOCIAL_PROOF_TYPE) {
      const count = Number(value(formData, "count"));
      const rating = Number(value(formData, "rating"));
      if (!Number.isInteger(count) || count < 100 || count > 10_000_000 || !Number.isFinite(rating) || rating < 0.1 || rating > 5 || Math.round(rating * 10) !== rating * 10) {
        throw new ShopifyAdminError("Enter a whole customer count of at least 100 and a rating from 0.1 to 5.0 in tenths.", 400);
      }
      title = String(count);
      eyebrow = rating.toFixed(1);
    } else {
      const messages = value(formData, "messages").split(/\r?\n/).map((message) => message.trim()).filter(Boolean);
      if (!messages.length || messages.length > 12 || messages.some((message) => message.length > 120)) {
        throw new ShopifyAdminError("Enter 1–12 messages, each up to 120 characters.", 400);
      }
      title = slot === HOME_TOP_TICKER_TYPE ? "Top announcement ticker" : "Below-hero ticker";
      body = messages.join("\n");
    }
    await saveAdminContentSection({
      id: existing?.id,
      handle: existing?.handle ?? `home-${slot}`,
      page: "home",
      sectionType: slot,
      title,
      eyebrow,
      body,
      altText: "",
      ctaLabel: "",
      ctaUrl: "",
      sortOrder: 0,
      visible: formData.get("visible") === "on",
      actor: session.email,
    });
    updateTag("dawn-content");
    revalidatePath("/", "layout");
    revalidatePath("/admin/home-highlights");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/home-highlights", "error", error)
    : destination("/admin/home-highlights", "saved", "Home highlight saved."));
}

export async function bootstrapContentModelsAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData, "owner");
    await ensureDawnContentModels();
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/settings", "error", error)
    : destination("/admin/settings", "saved", "Shopify content models are ready (8/8 verified)."));
}

export async function saveContentSectionAction(formData: FormData) {
  let error = "";
  try {
    const session = await requireAdminAction(formData);
    const id = value(formData, "id");
    const template = value(formData, "template");
    const [templatePage = "", templateSectionType = ""] = template.split("|");
    const page = value(formData, "page") || templatePage;
    const sectionType = value(formData, "sectionType") || templateSectionType;
    if (!isEditorialSectionForPage(page, sectionType)) {
      throw new ShopifyAdminError("Choose an approved section for this page.", 400);
    }
    if (!id && !isRepeatableEditorialSection(page, sectionType)) {
      const sections = await getAdminContentSections();
      if (sections.some((section) => section.page === page && section.sectionType === sectionType)) {
        throw new ShopifyAdminError("This fixed page section already exists. Edit its existing card below.", 400);
      }
    }
    const altText = value(formData, "altText");
    const desktopFile = formData.get("image");
    const mobileFile = formData.get("mobileImage");
    let imageId = value(formData, "imageId") || null;
    let mobileImageId = value(formData, "mobileImageId") || null;
    if (desktopFile instanceof File && desktopFile.size > 0) {
      imageId = (await uploadAdminImage(desktopFile, altText)).id;
    }
    if (mobileFile instanceof File && mobileFile.size > 0) {
      mobileImageId = (await uploadAdminImage(mobileFile, altText)).id;
    }
    const title = value(formData, "title");
    const isShowcase = page === "home" && sectionType === HOME_SHOWCASE_TYPE;
    const sortOrder = isShowcase
      ? encodeHomeShowcaseSortOrder(
        value(formData, "showcasePlacement"),
        Number(value(formData, "showcaseOrder")),
      )
      : Number(value(formData, "sortOrder"));
    const generatedHandle = isShowcase
      ? `${page}-${sectionType}-${normalizeHandle(title)}-${Date.now().toString(36)}`
      : normalizeHandle(`${page}-${sectionType}-${title}`);
    await saveAdminContentSection({
      id: id || undefined,
      handle: value(formData, "handle") || generatedHandle,
      page,
      sectionType,
      title,
      eyebrow: value(formData, "eyebrow"),
      body: value(formData, "body"),
      altText,
      ctaLabel: value(formData, "ctaLabel"),
      ctaUrl: value(formData, "ctaUrl"),
      sortOrder,
      visible: formData.get("visible") === "on",
      imageId,
      mobileImageId,
      actor: session.email,
    });
    revalidatePath("/", "layout");
    revalidatePath("/studio");
    revalidatePath("/collections/afterlight");
    revalidatePath("/story");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/content", "error", error)
    : destination("/admin/content", "saved", "Content saved."));
}

export async function archiveContentSectionAction(formData: FormData) {
  let error = "";
  try {
    const session = await requireAdminAction(formData);
    await archiveAdminContentSection(value(formData, "id"), session.email);
    revalidatePath("/", "layout");
    revalidatePath("/studio");
    revalidatePath("/collections/afterlight");
    revalidatePath("/story");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/content", "error", error)
    : destination("/admin/content", "saved", "Section hidden; its previous version was retained."));
}

export async function deleteContentSectionAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData, "owner");
    await deleteAdminContentSection(value(formData, "id"), value(formData, "page"));
    revalidatePath("/", "layout");
    revalidatePath("/studio");
    revalidatePath("/collections/afterlight");
    revalidatePath("/story");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/content", "error", error)
    : destination("/admin/content", "saved", "Section and its rollback history permanently deleted."));
}

export async function duplicateContentSectionAction(formData: FormData) {
  let error = "";
  try {
    const session = await requireAdminAction(formData);
    await duplicateAdminContentSection(value(formData, "id"), session.email);
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/content", "error", error)
    : destination("/admin/content", "saved", "Draft copy created."));
}

export async function restoreContentRevisionAction(formData: FormData) {
  let error = "";
  try {
    const session = await requireAdminAction(formData);
    await restoreAdminContentRevision(value(formData, "revisionId"), session.email);
    revalidatePath("/", "layout");
    revalidatePath("/studio");
    revalidatePath("/collections/afterlight");
    revalidatePath("/story");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/content", "error", error)
    : destination("/admin/content", "saved", "Previous content version restored."));
}

export async function setProductCardImageAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData);
    await setAdminProductCardPresentation(
      value(formData, "productId"),
      value(formData, "mediaId"),
      value(formData, "badge"),
    );
    revalidatePath("/", "layout");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/product-cards", "error", error)
    : destination("/admin/product-cards", "saved", "Product card presentation updated."));
}

export async function saveShopPageAction(formData: FormData) {
  let error = "";
  let collectionHandle = "";
  try {
    const session = await requireAdminAction(formData);
    const requestedHandle = value(formData, "collectionHandle").trim();
    collectionHandle = normalizeHandle(requestedHandle);
    if (!collectionHandle || collectionHandle !== requestedHandle) {
      throw new ShopifyAdminError("Choose a valid Shopify collection.", 400);
    }
    if (isHiddenShopifyCollectionHandle(collectionHandle)) {
      throw new ShopifyAdminError("Use the Main Shop presentation for the storefront home collection.", 400);
    }
    const layout = value(formData, "layout");
    if (!isShopPageLayout(layout)) {
      throw new ShopifyAdminError("Choose an approved shop-page layout.", 400);
    }

    const [collections, sections] = await Promise.all([
      getAdminCollections(),
      getAdminContentSections(),
    ]);
    const collection = collections.find((item) => item.handle === collectionHandle);
    const fixedPage = getFixedShopPage(collectionHandle);
    if (!collection && !fixedPage) {
      throw new ShopifyAdminError("The Shopify collection or DAWN category was not found.", 404);
    }
    const page = `shop/${collectionHandle}` as const;
    const existing = sections.find(
      (section) => section.page === page && isShopPageLayout(section.sectionType),
    );
    const altText = value(formData, "altText");
    const desktopFile = formData.get("image");
    const mobileFile = formData.get("mobileImage");
    let imageId = existing?.image?.id ?? null;
    let mobileImageId = existing?.mobileImage?.id ?? null;
    if (desktopFile instanceof File && desktopFile.size > 0) {
      imageId = (await uploadAdminImage(desktopFile, altText)).id;
    }
    if (mobileFile instanceof File && mobileFile.size > 0) {
      mobileImageId = (await uploadAdminImage(mobileFile, altText)).id;
    }

    await saveAdminContentSection({
      id: existing?.id,
      handle: existing?.handle || `shop-${collectionHandle}`,
      page,
      sectionType: layout,
      title: value(formData, "title") || collection?.title || fixedPage?.title || "Shop",
      eyebrow: value(formData, "eyebrow"),
      body: value(formData, "body"),
      altText,
      ctaLabel: "",
      ctaUrl: "",
      sortOrder: 0,
      visible: formData.get("visible") === "on",
      imageId,
      mobileImageId,
      actor: session.email,
    });
    revalidatePath(shopPagePublicPath(collectionHandle));
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/shop-pages", "error", error)
    : destination("/admin/shop-pages", "saved", `${collectionHandle || "Shop"} page presentation saved.`));
}

export async function deleteShopPagePresentationAction(formData: FormData) {
  let error = "";
  let collectionHandle = "";
  try {
    await requireAdminAction(formData, "owner");
    collectionHandle = normalizeHandle(value(formData, "collectionHandle"));
    if (!collectionHandle) {
      throw new ShopifyAdminError("Choose a valid shop page.", 400);
    }
    await deleteAdminShopPagePresentation(
      value(formData, "id"),
      `shop/${collectionHandle}`,
    );
    revalidatePath(shopPagePublicPath(collectionHandle));
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/shop-pages", "error", error)
    : destination("/admin/shop-pages", "saved", `${collectionHandle || "Shop"} custom presentation removed. Shopify collection and products were not changed.`));
}

export async function saveShopCollectionGroupAction(formData: FormData) {
  let error = "";
  let pageHandle = "";
  try {
    const session = await requireAdminAction(formData);
    const requestedPageHandle = value(formData, "pageHandle").trim();
    const requestedCollectionHandle = value(formData, "collectionHandle").trim();
    pageHandle = normalizeHandle(requestedPageHandle);
    const collectionHandle = normalizeHandle(requestedCollectionHandle);
    if (!pageHandle || pageHandle !== requestedPageHandle) {
      throw new ShopifyAdminError("Choose a valid shop page.", 400);
    }
    if (!collectionHandle || collectionHandle !== requestedCollectionHandle) {
      throw new ShopifyAdminError("Choose a valid Shopify collection group.", 400);
    }

    const [collections, sections] = await Promise.all([
      getAdminCollections(),
      getAdminContentSections(),
    ]);
    const collection = collections.find((item) => item.handle === collectionHandle);
    const pageExists = Boolean(
      getFixedShopPage(pageHandle) ||
      collections.some((item) => item.handle === pageHandle),
    );
    if (!pageExists || !collection) {
      throw new ShopifyAdminError("The shop page or collection group was not found.", 404);
    }

    const page = `shop/${pageHandle}` as const;
    const id = value(formData, "id");
    const existing = sections.find(
      (section) =>
        (id && section.id === id) ||
        (!id &&
          section.page === page &&
          section.sectionType === SHOP_COLLECTION_GROUP_TYPE &&
          section.ctaUrl === `/shop/${collectionHandle}`),
    );
    if (
      existing &&
      (existing.page !== page ||
        existing.sectionType !== SHOP_COLLECTION_GROUP_TYPE)
    ) {
      throw new ShopifyAdminError("This collection group belongs to another shop page.", 400);
    }

    const altText = value(formData, "altText");
    const desktopFile = formData.get("image");
    const mobileFile = formData.get("mobileImage");
    let imageId = existing?.image?.id ?? null;
    let mobileImageId = existing?.mobileImage?.id ?? null;
    if (desktopFile instanceof File && desktopFile.size > 0) {
      imageId = (await uploadAdminImage(desktopFile, altText)).id;
    }
    if (mobileFile instanceof File && mobileFile.size > 0) {
      mobileImageId = (await uploadAdminImage(mobileFile, altText)).id;
    }

    await saveAdminContentSection({
      id: existing?.id,
      handle:
        existing?.handle ||
        `group-${pageHandle}-${collectionHandle}-${Date.now().toString(36)}`,
      page,
      sectionType: SHOP_COLLECTION_GROUP_TYPE,
      title: value(formData, "title") || collection.title,
      eyebrow: value(formData, "eyebrow"),
      body: value(formData, "body"),
      altText,
      ctaLabel: collection.title,
      ctaUrl: `/shop/${collectionHandle}`,
      sortOrder: Number(value(formData, "sortOrder")),
      visible: formData.get("visible") === "on",
      imageId,
      mobileImageId,
      actor: session.email,
    });
    revalidatePath(shopPagePublicPath(pageHandle));
    revalidatePath("/", "layout");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/shop-pages", "error", error)
    : destination("/admin/shop-pages", "saved", `${pageHandle || "Shop"} collection group saved.`));
}

export async function deleteShopCollectionGroupAction(formData: FormData) {
  let error = "";
  let pageHandle = "";
  try {
    await requireAdminAction(formData, "owner");
    pageHandle = normalizeHandle(value(formData, "pageHandle"));
    if (!pageHandle) throw new ShopifyAdminError("Choose a valid shop page.", 400);
    await deleteAdminShopPagePresentation(
      value(formData, "id"),
      `shop/${pageHandle}`,
      SHOP_COLLECTION_GROUP_TYPE,
    );
    revalidatePath(shopPagePublicPath(pageHandle));
    revalidatePath("/", "layout");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/shop-pages", "error", error)
    : destination("/admin/shop-pages", "saved", `${pageHandle || "Shop"} collection group removed. Shopify products and collections were not changed.`));
}

export async function restoreShopPageRevisionAction(formData: FormData) {
  let error = "";
  let collectionHandle = "";
  try {
    const session = await requireAdminAction(formData);
    collectionHandle = normalizeHandle(value(formData, "collectionHandle"));
    if (!collectionHandle) throw new ShopifyAdminError("Choose a valid Shopify collection.", 400);
    await restoreAdminContentRevision(
      value(formData, "revisionId"),
      session.email,
      `shop/${collectionHandle}`,
    );
    revalidatePath(shopPagePublicPath(collectionHandle));
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/shop-pages", "error", error)
    : destination("/admin/shop-pages", "saved", `${collectionHandle || "Shop"} page presentation restored.`));
}

export async function savePageAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData);
    const handle = value(formData, "handle");
    await saveAdminPage({
      id: value(formData, "id") || undefined,
      title: value(formData, "title"),
      handle,
      body: value(formData, "body"),
      seoTitle: value(formData, "seoTitle"),
      seoDescription: value(formData, "seoDescription"),
      isPublished: formData.get("isPublished") === "on",
    });
    if (handle) revalidatePath(`/pages/${handle}`);
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/pages", "error", error)
    : destination("/admin/pages", "saved", "Page saved."));
}

export async function deletePageAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData, "owner");
    await deleteAdminPage(value(formData, "id"));
    const handle = value(formData, "handle");
    if (handle) revalidatePath(`/pages/${handle}`);
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/pages", "error", error)
    : destination("/admin/pages", "saved", "Page permanently deleted."));
}

export async function saveNavigationAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData);
    const items = value(formData, "items")
      .split(/\r?\n/)
      .map((line) => {
        const [title, ...urlParts] = line.split("|");
        return { title: title?.trim() ?? "", url: urlParts.join("|").trim() };
      })
      .filter((item) => item.title && item.url);
    await saveAdminNavigation(items);
    revalidatePath("/", "layout");
  } catch (cause) {
    error = publicError(cause);
  }
  redirect(error
    ? destination("/admin/navigation", "error", error)
    : destination("/admin/navigation", "saved", "Navigation saved."));
}
