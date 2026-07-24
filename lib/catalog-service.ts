import { cache } from "react";
import { and, asc, eq, inArray } from "drizzle-orm";
import {
  mediaAssets,
  productMedia,
  products as productRecords,
  productVariants,
} from "../db/schema";
import {
  products as prototypeProducts,
  type Product,
  type ProductGalleryItem,
} from "./catalog";

export type CatalogSource = "database" | "prototype";

export type StorefrontCatalog = {
  products: Product[];
  source: CatalogSource;
};

type MediaRecord = {
  productId: string;
  role: string;
  sortOrder: number;
  isPrimary: boolean;
  url: string;
  altText: string;
};

const allowedCategories = new Set<Product["category"]>([
  "t-shirts",
  "hoodies",
]);

const galleryRoles = new Set([
  "front",
  "back",
  "studio",
  "artwork",
  "detail",
  "guide",
]);

export const getStorefrontCatalog = cache(
  async (): Promise<StorefrontCatalog> => {
    try {
      const { getDb } = await import("../db");
      const db = getDb();
      const productRows = await db
        .select()
        .from(productRecords)
        .where(eq(productRecords.status, "active"))
        .orderBy(asc(productRecords.publishedAt), asc(productRecords.createdAt));

      if (productRows.length === 0) return prototypeCatalog();

      const productIds = productRows.map((product) => product.id);
      const [variantRows, mediaRows] = await Promise.all([
        db
          .select({
            productId: productVariants.productId,
            size: productVariants.size,
            color: productVariants.color,
            sortOrder: productVariants.sortOrder,
          })
          .from(productVariants)
          .where(
            and(
              inArray(productVariants.productId, productIds),
              eq(productVariants.status, "active"),
            ),
          )
          .orderBy(
            asc(productVariants.productId),
            asc(productVariants.sortOrder),
          ),
        db
          .select({
            productId: productMedia.productId,
            role: productMedia.role,
            sortOrder: productMedia.sortOrder,
            isPrimary: productMedia.isPrimary,
            url: mediaAssets.url,
            altText: mediaAssets.altText,
          })
          .from(productMedia)
          .innerJoin(
            mediaAssets,
            eq(productMedia.mediaAssetId, mediaAssets.id),
          )
          .where(
            and(
              inArray(productMedia.productId, productIds),
              eq(mediaAssets.status, "active"),
            ),
          )
          .orderBy(asc(productMedia.productId), asc(productMedia.sortOrder)),
      ]);

      const storefrontProducts = productRows.flatMap<Product>((product) => {
        if (!isProductCategory(product.category)) return [];

        const variants = variantRows.filter(
          (variant) => variant.productId === product.id,
        );
        const media = mediaRows
          .filter((item) => item.productId === product.id)
          .map((item) => ({ ...item, url: safeImageUrl(item.url) }))
          .filter(
            (item): item is MediaRecord =>
              item.url !== null,
          );

        const sizes = unique(variants.map((variant) => variant.size));
        const colors = unique(variants.map((variant) => variant.color));
        const cardMedia = chooseCardMedia(media);
        const gallery = media
          .filter((item) => galleryRoles.has(item.role))
          .map((item) => toGalleryItem(item, product.name));

        if (!cardMedia || sizes.length === 0 || gallery.length === 0) return [];

        return [
          {
            id: product.id,
            slug: product.slug,
            category: product.category,
            name: product.name,
            subtitle: product.subtitle,
            pricePaise: product.basePricePaise,
            image: cardMedia.url,
            cardImageMode: isModelRole(cardMedia.role) ? "model" : undefined,
            gallery,
            color: colors.join(" / ") || "See product details",
            badge: product.badge,
            sizes,
            description: product.description,
            material: product.material,
            fit: product.fit,
            care: product.care,
            details: safeDetails(product.detailsJson),
          },
        ];
      });

      return storefrontProducts.length > 0
        ? { products: storefrontProducts, source: "database" }
        : prototypeCatalog();
    } catch (error) {
      console.error(
        "DAWN catalogue database unavailable; serving the safe prototype catalogue.",
        error instanceof Error ? error.message : "Unknown catalogue error",
      );
      return prototypeCatalog();
    }
  },
);

export async function getStorefrontProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  const catalog = await getStorefrontCatalog();
  return catalog.products.find((product) => product.slug === slug);
}

function prototypeCatalog(): StorefrontCatalog {
  return { products: prototypeProducts, source: "prototype" };
}

function isProductCategory(value: string): value is Product["category"] {
  return allowedCategories.has(value as Product["category"]);
}

function safeImageUrl(value: string): string | null {
  if (value.startsWith("/")) return value;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function chooseCardMedia(media: MediaRecord[]): MediaRecord | undefined {
  return (
    media.find((item) => item.role === "card") ??
    media.find((item) => item.isPrimary) ??
    media.find((item) => item.role === "back") ??
    media.find((item) => item.role === "front") ??
    media[0]
  );
}

function toGalleryItem(
  media: MediaRecord,
  productName: string,
): ProductGalleryItem {
  const label = galleryLabel(media.role);
  return {
    label,
    src: media.url,
    alt: media.altText || `${productName} ${label.toLowerCase()} view`,
    mode: galleryMode(media.role),
  };
}

function galleryLabel(role: string): string {
  switch (role) {
    case "front":
      return "Front";
    case "back":
      return "Back";
    case "studio":
      return "Studio";
    case "artwork":
      return "Artwork";
    case "guide":
      return "240 GSM / Size";
    default:
      return "Detail";
  }
}

function galleryMode(role: string): ProductGalleryItem["mode"] {
  switch (role) {
    case "front":
    case "back":
      return "model";
    case "studio":
      return "full";
    case "artwork":
      return "art";
    case "guide":
      return "guide";
    default:
      return "detail";
  }
}

function isModelRole(role: string): boolean {
  return role === "card" || role === "front" || role === "back";
}

function safeDetails(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}
