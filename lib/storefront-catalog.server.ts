import {
  products as fallbackProducts,
  type Product,
  type ProductGalleryItem,
} from "./catalog.ts";
import {
  getShopifyCatalogPage,
  getShopifyCollection,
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

function optionValues(product: ShopifyCatalogProduct, optionName: string) {
  const option = product.options.find(
    (candidate) => normalize(candidate.name) === normalize(optionName),
  );

  return option?.optionValues.map((value) => value.name.trim()).filter(Boolean) ?? [];
}

function firstDescriptionParagraph(description: string) {
  return description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !/^[•*-]\s/.test(line));
}

function galleryItemFromShopifyImage(
  image: ShopifyImage,
  index: number,
  fallback?: ProductGalleryItem,
): ProductGalleryItem {
  return {
    label: fallback?.label ?? `View ${index + 1}`,
    src: image.url,
    alt:
      image.altText?.trim() ||
      fallback?.alt ||
      `Product image ${index + 1}`,
    mode: fallback?.mode ?? (index < 2 ? "model" : "full"),
  };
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

  return Array.from({ length: galleryLength }, (_, index) => {
    const remoteImage = remoteImages[index];
    const fallbackItem = fallbackGallery[index];

    if (remoteImage) {
      return galleryItemFromShopifyImage(remoteImage, index, fallbackItem);
    }

    return fallbackItem;
  }).filter((item): item is ProductGalleryItem => Boolean(item));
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
  const sizeValues = optionValues(product, "Size");
  const colorValues = optionValues(product, "Color");
  const firstVariantPrice = product.variants.nodes
    .map((variant) => moneyToPaise(variant.price.amount))
    .find((price): price is number => price !== null);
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
    image: cardImage?.url ?? gallery[0]?.src ?? fallback?.image ?? "",
    cardImageMode: fallback?.cardImageMode,
    gallery,
    color:
      fallback?.color ||
      colorValues.join(" / ") ||
      "Colour details coming soon",
    badge: product.badge?.value.trim() || fallback?.badge || "New",
    collections: product.collections.nodes,
    sizes: sizeValues.length ? sizeValues : (fallback?.sizes ?? []),
    description,
    material: fallback?.material ?? "Material details coming soon",
    fit: fallback?.fit ?? "Fit details coming soon",
    care: fallback?.care ?? "Care instructions coming soon",
    details: fallback?.details ?? [],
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
          variant.selectedOptions.find(
            (option) => normalize(option.name) === "color",
          )?.value ?? null,
        availableForSale: variant.availableForSale,
        quantityAvailable: variant.quantityAvailable,
        pricePaise: moneyToPaise(variant.price.amount) ?? 0,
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
  const products = await getStorefrontProducts();
  return products.find(
    (product) =>
      product.slug === slug ||
      product.shopify?.handle === slug,
  );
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
