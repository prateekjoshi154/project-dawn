import {
  products as fallbackProducts,
  type Product,
  type ProductColorOption,
  type ProductGalleryItem,
} from "./catalog.ts";
import {
  getShopifyCatalogPage,
  getShopifyCollection,
  getShopifyProductDetail,
  type ShopifyCatalogProduct,
  type ShopifyImage,
} from "./shopify/catalog.server.ts";
import {
  shopCollectionHandleFromUrl,
  SHOP_COLLECTION_GROUP_TYPE,
  type ContentImage,
  type DawnContentSection,
} from "./admin/content-model.ts";

const FALLBACK_PRODUCT_TYPE = "DAWN Original";

function normalize(value: string) {
  return value.trim().toLocaleLowerCase("en-IN");
}

function moneyToPaise(amount: string) {
  const rupees = Number(amount);
  return Number.isFinite(rupees) ? Math.round(rupees * 100) : null;
}

function optionNameMatches(optionName: string, expected: string) {
  const actual = normalize(optionName);
  const target = normalize(expected);
  if (actual === target) return true;
  return (
    (target === "color" || target === "colour") &&
    (actual === "color" || actual === "colour")
  );
}

function variantOptionValues(
  product: ShopifyCatalogProduct,
  optionName: string,
) {
  const values = product.variants.nodes.flatMap((variant) => {
    const value = variant.selectedOptions.find((option) =>
      optionNameMatches(option.name, optionName),
    )?.value.trim();
    return value ? [value] : [];
  });
  const seen = new Set<string>();

  return values.filter((value) => {
    const normalizedValue = normalize(value);
    if (seen.has(normalizedValue)) return false;
    seen.add(normalizedValue);
    return true;
  });
}

function colorOptions(product: ShopifyCatalogProduct): ProductColorOption[] {
  const option = product.options.find((candidate) =>
    optionNameMatches(candidate.name, "color"),
  );

  const fromOptions =
    option?.optionValues.flatMap((value) => {
      const name = value.name.trim();
      return name ? [{ name, swatch: value.swatch?.color ?? null }] : [];
    }) ?? [];
  if (fromOptions.length) return fromOptions;

  return variantOptionValues(product, "color").map((name) => ({
    name,
    swatch: null,
  }));
}

function metafieldText(field: { value: string } | null) {
  const value = field?.value.trim();
  return value || null;
}

function metafieldList(field: { value: string } | null) {
  if (!field) return null;
  try {
    const value: unknown = JSON.parse(field.value);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim())
      : null;
  } catch {
    return field.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }
}

function validCompareAtPrice(pricePaise: number, compareAtPricePaise: number | null) {
  return compareAtPricePaise !== null && compareAtPricePaise > pricePaise
    ? compareAtPricePaise
    : null;
}

function firstDescriptionParagraph(description: string) {
  return description
    .split(/\r?\n|•/)
    .map((line) => line.trim())
    .find((line) => line && !/^[•*-]\s/.test(line));
}

function imageColorTags(altText: string | null) {
  return Array.from(altText?.matchAll(/\[(?:colou?r):([^\]]+)\]/gi) ?? [])
    .map((match) => match[1]?.trim())
    .filter((value): value is string => Boolean(value));
}

function imageGalleryOrder(altText: string | null) {
  const value = altText?.match(/\[order:\s*(\d+)\]/i)?.[1];
  if (!value) return null;
  const order = Number(value);
  return Number.isSafeInteger(order) ? order : null;
}

function cleanImageAltText(altText: string | null) {
  return altText
    ?.replace(/\s*\[(?:colou?r):[^\]]+\]\s*/gi, " ")
    .replace(/\s*\[order:\s*\d+\]\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim() || null;
}

function galleryItemFromShopifyImage(
  image: ShopifyImage,
  index: number,
  fallback?: ProductGalleryItem,
): ProductGalleryItem {
  const hasGalleryMetadata =
    imageColorTags(image.altText).length > 0 ||
    imageGalleryOrder(image.altText) !== null;
  const configuredLabel = hasGalleryMetadata
    ? cleanImageAltText(image.altText)
    : null;
  return {
    label: configuredLabel ?? fallback?.label ?? `View ${index + 1}`,
    src: image.url,
    alt:
      cleanImageAltText(image.altText) ||
      fallback?.alt ||
      `Product image ${index + 1}`,
    mode: fallback?.mode ?? (index < 2 ? "model" : "full"),
  };
}

function uniqueGalleryItems(items: ProductGalleryItem[]) {
  return Array.from(new Map(items.map((item) => [item.src, item])).values());
}

function orderGalleryItems(
  items: ProductGalleryItem[],
  images: ShopifyImage[],
) {
  const orderByUrl = new Map(
    images.flatMap((image) => {
      const order = imageGalleryOrder(image.altText);
      return order === null ? [] : [[image.url, order] as const];
    }),
  );
  if (!items.some((item) => orderByUrl.has(item.src))) return items;

  return items
    .map((item, sourceIndex) => ({
      item,
      sourceIndex,
      order: orderByUrl.get(item.src) ?? Number.POSITIVE_INFINITY,
    }))
    .sort((left, right) =>
      left.order - right.order || left.sourceIndex - right.sourceIndex,
    )
    .map(({ item }) => item);
}

function buildColorGalleries(
  product: ShopifyCatalogProduct,
  gallery: ProductGalleryItem[],
  colors: ProductColorOption[],
) {
  if (colors.length <= 1) return {};
  const colorNames = new Set(colors.map((color) => normalize(color.name)));
  const hasTaggedColorMedia = product.images.nodes.some((image) =>
    imageColorTags(image.altText).some((tag) => colorNames.has(normalize(tag))),
  );
  const variantPrimaryImages = colors.flatMap((color) => {
    const variant = product.variants.nodes.find((candidate) =>
      candidate.selectedOptions.some(
        (option) => optionNameMatches(option.name, "color") && normalize(option.value) === normalize(color.name),
      ) && Boolean(candidate.image),
    );
    return variant?.image?.url ? [variant.image.url] : [];
  });
  if (!hasTaggedColorMedia && new Set(variantPrimaryImages).size !== colors.length) {
    return {};
  }
  const galleryByUrl = new Map(gallery.map((item) => [item.src, item]));
  const sharedItems = [
    ...product.images.nodes.flatMap((image) => {
      const shared = imageColorTags(image.altText).some((tag) =>
        ["all", "shared"].includes(normalize(tag)),
      );
      const item = galleryByUrl.get(image.url);
      return shared && item ? [item] : [];
    }),
    ...gallery.filter((item) => item.mode === "guide"),
  ];

  return Object.fromEntries(colors.flatMap((color) => {
    const taggedItems = product.images.nodes.flatMap((image) => {
      const matchesColor = imageColorTags(image.altText).some(
        (tag) => normalize(tag) === normalize(color.name),
      );
      const item = galleryByUrl.get(image.url);
      return matchesColor && item ? [item] : [];
    });
    const variantItems = product.variants.nodes.flatMap((variant) => {
      const matchesColor = variant.selectedOptions.some(
        (option) => optionNameMatches(option.name, "color") && normalize(option.value) === normalize(color.name),
      );
      if (!matchesColor || !variant.image) return [];
      return [
        galleryByUrl.get(variant.image.url) ??
          galleryItemFromShopifyImage(variant.image, 0),
      ];
    });
    const specificItems = taggedItems.length ? taggedItems : variantItems;
    return specificItems.length
      ? [[
          color.name,
          orderGalleryItems(
            uniqueGalleryItems([...specificItems, ...sharedItems]),
            product.images.nodes,
          ),
        ]]
      : [];
  }));
}

function mergeGallery(
  product: ShopifyCatalogProduct,
  fallback?: Product,
): ProductGalleryItem[] {
  const remoteImages = product.images.nodes;
  const fallbackGallery = fallback?.gallery ?? [];
  const galleryLength = Math.max(remoteImages.length, fallbackGallery.length);

  if (galleryLength === 0 && product.featuredImage) {
    return [galleryItemFromShopifyImage(product.featuredImage, 0)];
  }

  const mergedGallery = Array.from({ length: galleryLength }, (_, index) => {
    const remoteImage = remoteImages[index];
    const fallbackItem = fallbackGallery[index];

    if (remoteImage) {
      return galleryItemFromShopifyImage(remoteImage, index, fallbackItem);
    }

    return fallbackItem;
  }).filter((item): item is ProductGalleryItem => Boolean(item));

  return orderGalleryItems(mergedGallery, remoteImages);
}

function categoryFromProductType(productType: string): Product["category"] {
  if (/hoodie|sweatshirt/i.test(productType)) return "hoodies";
  if (/jogger|pant|trouser/i.test(productType)) return "joggers";
  if (/polo/i.test(productType)) return "polos";
  return "t-shirts";
}

export function mapShopifyProduct(
  product: ShopifyCatalogProduct,
  fallback?: Product,
): Product {
  const gallery = mergeGallery(product, fallback);
  const sizeValues = variantOptionValues(product, "Size");
  const shopifyColors = colorOptions(product);
  const colors = shopifyColors.length ? shopifyColors : (fallback?.colors ?? []);
  const firstVariant = product.variants.nodes.find(
    (variant) => moneyToPaise(variant.price.amount) !== null,
  );
  const firstVariantPrice = firstVariant
    ? moneyToPaise(firstVariant.price.amount)
    : null;
  const firstVariantCompareAtPrice = firstVariant?.compareAtPrice
    ? moneyToPaise(firstVariant.compareAtPrice.amount)
    : null;
  const fallbackCardImageIndex = fallback
    ? fallback.gallery.findIndex((item) => item.src === fallback.image)
    : 0;
  const cardImageIndex = fallbackCardImageIndex >= 0 ? fallbackCardImageIndex : 0;
  const cardImage =
    product.cardImage?.reference?.image ??
    product.images.nodes[cardImageIndex] ??
    product.featuredImage ??
    product.images.nodes[0];
  const description =
    firstDescriptionParagraph(product.description) ||
    fallback?.description ||
    "Product details are being finalised.";
  const productType = product.productType.trim() || FALLBACK_PRODUCT_TYPE;

  return {
    id: fallback?.id ?? product.id,
    slug: fallback?.slug ?? product.handle,
    category: fallback?.category ?? categoryFromProductType(productType),
    name: product.title.trim() || fallback?.name || "DAWN Original",
    subtitle: fallback?.subtitle ?? productType,
    pricePaise: firstVariantPrice ?? fallback?.pricePaise ?? 0,
    compareAtPricePaise: validCompareAtPrice(
      firstVariantPrice ?? fallback?.pricePaise ?? 0,
      firstVariantCompareAtPrice ?? fallback?.compareAtPricePaise ?? null,
    ),
    image: cardImage?.url ?? gallery[0]?.src ?? fallback?.image ?? "",
    cardImageMode: fallback?.cardImageMode,
    gallery,
    colorGalleries: buildColorGalleries(product, gallery, colors),
    color: colors.map((color) => color.name).join(" / ") || "Colour details coming soon",
    colors,
    badge: product.badge?.value.trim() || fallback?.badge || "New",
    collections: product.collections.nodes,
    sizes: sizeValues,
    description,
    material: metafieldText(product.material) ?? fallback?.material ?? "Material details coming soon",
    fit: metafieldText(product.fit) ?? fallback?.fit ?? "Fit details coming soon",
    care: metafieldText(product.care) ?? fallback?.care ?? "Care instructions coming soon",
    details: metafieldList(product.detailLines) ?? fallback?.details ?? [],
    tags: product.tags ?? fallback?.tags ?? [],
    seoTitle: product.seo.title?.trim() || fallback?.seoTitle,
    seoDescription:
      product.seo.description?.trim() || fallback?.seoDescription,
    shopify: {
      productId: product.id,
      handle: product.handle,
      availableForSale: product.availableForSale,
      variants: product.variants.nodes.map((variant) => ({
        id: variant.id,
        size:
          variant.selectedOptions.find(
            (option) => normalize(option.name) === "size",
          )?.value ?? null,
        color:
          variant.selectedOptions.find((option) =>
            optionNameMatches(option.name, "color"),
          )?.value ?? null,
        availableForSale: variant.availableForSale,
        quantityAvailable: variant.quantityAvailable,
        pricePaise: moneyToPaise(variant.price.amount) ?? 0,
        compareAtPricePaise: validCompareAtPrice(
          moneyToPaise(variant.price.amount) ?? 0,
          variant.compareAtPrice ? moneyToPaise(variant.compareAtPrice.amount) : null,
        ),
        imageUrl: variant.image?.url ?? null,
      })),
    },
  };
}

function findFallbackProduct(product: ShopifyCatalogProduct) {
  const normalizedTitle = normalize(product.title);
  const normalizedHandle = normalize(product.handle);

  return fallbackProducts.find(
    (candidate) =>
      normalize(candidate.name) === normalizedTitle ||
      normalize(candidate.slug) === normalizedHandle,
  );
}

export function mergeShopifyCatalog(
  shopifyProducts: ShopifyCatalogProduct[],
): Product[] {
  const mappedByFallbackId = new Map<string, Product>();
  const unmatchedShopifyProducts: ShopifyCatalogProduct[] = [];

  for (const shopifyProduct of shopifyProducts) {
    const fallback = findFallbackProduct(shopifyProduct);

    if (fallback) {
      mappedByFallbackId.set(
        fallback.id,
        mapShopifyProduct(shopifyProduct, fallback),
      );
    } else {
      unmatchedShopifyProducts.push(shopifyProduct);
    }
  }

  return [
    ...fallbackProducts.flatMap((fallback) => {
      const mapped = mappedByFallbackId.get(fallback.id);
      return mapped ? [mapped] : [];
    }),
    ...unmatchedShopifyProducts.map((product) => mapShopifyProduct(product)),
  ];
}

export async function getStorefrontProducts() {
  try {
    const page = await getShopifyCatalogPage();
    return mergeShopifyCatalog(page.products.nodes);
  } catch {
    console.warn("Shopify catalogue unavailable; using the local fallback.");
    return fallbackProducts;
  }
}

export async function getStorefrontProductBySlug(slug: string) {
  try {
    const detail = await getShopifyProductDetail(slug);
    if (detail.product) {
      return mapShopifyProduct(
        detail.product,
        findFallbackProduct(detail.product),
      );
    }
  } catch {
    console.warn(`Shopify product detail unavailable for ${slug}; using catalogue data.`);
  }

  const products = await getStorefrontProducts();
  const product = products.find(
    (candidate) =>
      candidate.slug === slug ||
      candidate.shopify?.handle === slug,
  );
  if (!product?.shopify?.handle || product.shopify.handle === slug) return product;

  try {
    const detail = await getShopifyProductDetail(product.shopify.handle);
    return detail.product
      ? mapShopifyProduct(detail.product, findFallbackProduct(detail.product))
      : product;
  } catch {
    return product;
  }
}

export async function getStorefrontCollection(handle: string) {
  const data = await getShopifyCollection(handle);
  if (!data.collection) return null;
  return {
    ...data.collection,
    products: mergeShopifyCatalog(data.collection.products.nodes),
  };
}

export type StorefrontCollectionGroup = {
  id: string;
  handle: string;
  title: string;
  eyebrow: string;
  introduction: string;
  image: ContentImage | null;
  mobileImage: ContentImage | null;
  altText: string;
  products: Product[];
};

export function buildStorefrontCollectionGroups(
  availableProducts: Product[],
  baseProducts: Product[],
  sections: DawnContentSection[],
) {
  const assigned = new Set<string>();
  const groups = sections
    .filter(
      (section) =>
        section.sectionType === SHOP_COLLECTION_GROUP_TYPE && section.visible,
    )
    .flatMap((section): StorefrontCollectionGroup[] => {
      const handle = shopCollectionHandleFromUrl(section.ctaUrl);
      if (!handle) return [];
      const products = availableProducts.filter(
        (product) =>
          !assigned.has(product.id) &&
          product.collections?.some((collection) => collection.handle === handle),
      );
      if (!products.length) return [];
      products.forEach((product) => assigned.add(product.id));
      return [{
        id: section.id,
        handle,
        title: section.title,
        eyebrow: section.eyebrow,
        introduction: section.body,
        image: section.image ?? section.mobileImage,
        mobileImage: section.mobileImage,
        altText: section.altText,
        products,
      }];
    });
  const ungroupedProducts = baseProducts.filter(
    (product) => !assigned.has(product.id),
  );
  const displayProducts = [
    ...groups.flatMap((group) => group.products),
    ...ungroupedProducts,
  ];

  return { groups, ungroupedProducts, displayProducts };
}

export async function buildStorefrontCollectionGroupsFromShopify(
  baseProducts: Product[],
  sections: DawnContentSection[],
) {
  const visibleSections = sections.filter(
    (section) => section.sectionType === SHOP_COLLECTION_GROUP_TYPE && section.visible,
  );
  const handles = Array.from(new Set(visibleSections.flatMap((section) => {
    const handle = shopCollectionHandleFromUrl(section.ctaUrl);
    return handle ? [handle] : [];
  })));
  const collections = await Promise.all(
    handles.map(async (handle) => {
      try {
        return [handle, await getStorefrontCollection(handle)] as const;
      } catch {
        return [handle, null] as const;
      }
    }),
  );
  const productsByHandle = new Map(
    collections.map(([handle, collection]) => [handle, collection?.products ?? []]),
  );
  const assigned = new Set<string>();
  const groups = visibleSections.flatMap((section): StorefrontCollectionGroup[] => {
    const handle = shopCollectionHandleFromUrl(section.ctaUrl);
    if (!handle) return [];
    const products = (productsByHandle.get(handle) ?? []).filter(
      (product) => !assigned.has(product.id),
    );
    if (!products.length) return [];
    products.forEach((product) => assigned.add(product.id));
    return [{
      id: section.id,
      handle,
      title: section.title,
      eyebrow: section.eyebrow,
      introduction: section.body,
      image: section.image ?? section.mobileImage,
      mobileImage: section.mobileImage,
      altText: section.altText,
      products,
    }];
  });
  const ungroupedProducts = baseProducts.filter((product) => !assigned.has(product.id));
  const displayProducts = [
    ...groups.flatMap((group) => group.products),
    ...ungroupedProducts,
  ];

  return { groups, ungroupedProducts, displayProducts };
}
