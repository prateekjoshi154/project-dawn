import { asc, eq, inArray, sum } from "drizzle-orm";
import {
  inventory,
  products as productRecords,
  productVariants,
} from "../db/schema";
import type { AdminSession } from "./admin-auth";
import { products as prototypeProducts } from "./catalog";
import type { ProductDraftInput } from "./product-draft-input";

export type AdminProductStatus = "draft" | "active" | "archived" | "prototype";

export type AdminProductListItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  pricePaise: number;
  status: AdminProductStatus;
  image: string | null;
  variants: number;
  availableStock: number;
};

export type AdminProductList = {
  products: AdminProductListItem[];
  source: "database" | "prototype" | "database + prototype";
};

export type CreatedProductDraft = {
  id: string;
  slug: string;
  name: string;
  status: "draft";
  variantCount: number;
  created: boolean;
};

export async function getAdminProducts(): Promise<AdminProductList> {
  try {
    const { getDb } = await import("../db");
    const db = getDb();
    const rows = await db
      .select({
        id: productRecords.id,
        slug: productRecords.slug,
        name: productRecords.name,
        category: productRecords.category,
        pricePaise: productRecords.basePricePaise,
        status: productRecords.status,
      })
      .from(productRecords)
      .orderBy(asc(productRecords.createdAt));

    const productIds = rows.map((row) => row.id);
    const [variantRows, stockRows] =
      productIds.length > 0
        ? await Promise.all([
            db
              .select({
                productId: productVariants.productId,
                id: productVariants.id,
              })
              .from(productVariants)
              .where(inArray(productVariants.productId, productIds)),
            db
              .select({
                productId: productVariants.productId,
                availableStock: sum(inventory.availableQuantity),
              })
              .from(productVariants)
              .innerJoin(
                inventory,
                eq(inventory.variantId, productVariants.id),
              )
              .where(inArray(productVariants.productId, productIds))
              .groupBy(productVariants.productId),
          ])
        : [[], []];

    const databaseProducts: AdminProductListItem[] = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      pricePaise: row.pricePaise,
      status: isProductStatus(row.status) ? row.status : "draft",
      image: null,
      variants: variantRows.filter((variant) => variant.productId === row.id)
        .length,
      availableStock:
        Number(
          stockRows.find((stock) => stock.productId === row.id)
            ?.availableStock,
        ) || 0,
    }));

    const knownSlugs = new Set(databaseProducts.map((product) => product.slug));
    const previews = prototypeAdminProducts().filter(
      (product) => !knownSlugs.has(product.slug),
    );

    return {
      products: [...databaseProducts, ...previews],
      source:
        databaseProducts.length > 0
          ? previews.length > 0
            ? "database + prototype"
            : "database"
          : "prototype",
    };
  } catch {
    return { products: prototypeAdminProducts(), source: "prototype" };
  }
}

export async function createProductDraft(
  input: ProductDraftInput,
  admin: AdminSession,
): Promise<CreatedProductDraft> {
  if (!admin.id) {
    throw new ProductDraftError(
      "ADMIN_NOT_PERSISTED",
      "The owner account must be connected to D1 before products can be saved.",
    );
  }

  const { getD1 } = await import("../db");
  const d1 = getD1();
  const compactRequestId = input.requestId.replaceAll("-", "");
  const productId = `product_${compactRequestId}`;
  const existing = await d1
    .prepare(
      "select id, slug, name, status from products where id = ?1 limit 1",
    )
    .bind(productId)
    .first<{ id: string; slug: string; name: string; status: string }>();

  if (existing) {
    const count = await d1
      .prepare(
        "select count(*) as value from product_variants where product_id = ?1",
      )
      .bind(productId)
      .first<{ value: number }>();

    return {
      id: existing.id,
      slug: existing.slug,
      name: existing.name,
      status: "draft",
      variantCount: Number(count?.value) || 0,
      created: false,
    };
  }

  const slug = await uniqueSlug(d1, slugify(input.name), input.requestId);
  const productToken = compactRequestId.slice(0, 6).toUpperCase();
  const variants = input.colors.flatMap((color, colorIndex) =>
    input.sizes.map((size, sizeIndex) => {
      const order = colorIndex * input.sizes.length + sizeIndex;
      return {
        id: `variant_${compactRequestId}_${order}`,
        color,
        size,
        order,
        sku: `${input.skuPrefix}-${productToken}-${colorCode(color, colorIndex)}-${size}`,
      };
    }),
  );

  const statements: D1PreparedStatement[] = [
    d1
      .prepare(
        `insert into products (
          id, slug, category, name, subtitle, description, material, fit, care,
          badge, details_json, status, base_price_paise, currency, hsn_code,
          gst_rate_bps, published_at
        ) values (
          ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9,
          ?10, ?11, 'draft', ?12, 'INR', ?13, ?14, null
        )`,
      )
      .bind(
        productId,
        slug,
        input.category,
        input.name,
        input.subtitle,
        input.description,
        input.material,
        input.fit,
        input.care,
        input.badge,
        JSON.stringify(productDetails(input)),
        input.basePricePaise,
        input.hsnCode || null,
        input.gstRateBps,
      ),
  ];

  for (const variant of variants) {
    statements.push(
      d1
        .prepare(
          `insert into product_variants (
            id, product_id, sku, size, color, weight_grams, status, sort_order
          ) values (?1, ?2, ?3, ?4, ?5, ?6, 'active', ?7)`,
        )
        .bind(
          variant.id,
          productId,
          variant.sku,
          variant.size,
          variant.color,
          input.weightGrams,
          variant.order,
        ),
      d1
        .prepare(
          `insert into inventory (
            variant_id, available_quantity, reserved_quantity, reorder_level
          ) values (?1, ?2, 0, ?3)`,
        )
        .bind(variant.id, input.initialStock, input.reorderLevel),
    );

    if (input.initialStock > 0) {
      statements.push(
        d1
          .prepare(
            `insert into inventory_movements (
              id, variant_id, actor_admin_id, type, quantity_delta, reason,
              idempotency_key
            ) values (?1, ?2, ?3, 'receive', ?4, ?5, ?6)`,
          )
          .bind(
            `movement_${compactRequestId}_${variant.order}`,
            variant.id,
            admin.id,
            input.initialStock,
            "Initial stock entered while creating product draft",
            `product-draft:${input.requestId}:${variant.order}`,
          ),
      );
    }
  }

  statements.push(
    d1
      .prepare(
        `insert into audit_logs (
          id, actor_admin_id, action, entity_type, entity_id, metadata_json
        ) values (?1, ?2, 'product.create_draft', 'product', ?3, ?4)`,
      )
      .bind(
        `audit_${compactRequestId}`,
        admin.id,
        productId,
        JSON.stringify({
          source: "admin",
          variantCount: variants.length,
          initialStockPerVariant: input.initialStock,
        }),
      ),
  );

  try {
    await d1.batch(statements);
  } catch {
    throw new ProductDraftError(
      "DATABASE_WRITE_FAILED",
      "The draft could not be saved. No partial product was created.",
    );
  }

  return {
    id: productId,
    slug,
    name: input.name,
    status: "draft",
    variantCount: variants.length,
    created: true,
  };
}

export class ProductDraftError extends Error {
  constructor(
    public readonly code: "ADMIN_NOT_PERSISTED" | "DATABASE_WRITE_FAILED",
    message: string,
  ) {
    super(message);
    this.name = "ProductDraftError";
  }
}

function prototypeAdminProducts(): AdminProductListItem[] {
  return prototypeProducts.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    pricePaise: product.pricePaise,
    status: "prototype",
    image: product.image,
    variants: product.sizes.length,
    availableStock: 0,
  }));
}

async function uniqueSlug(
  d1: D1Database,
  baseSlug: string,
  requestId: string,
): Promise<string> {
  const safeBase = baseSlug || "untitled-product";
  const found = await d1
    .prepare("select id from products where slug = ?1 limit 1")
    .bind(safeBase)
    .first<{ id: string }>();

  return found
    ? `${safeBase}-${requestId.replaceAll("-", "").slice(0, 6)}`
    : safeBase;
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function colorCode(value: string, index: number): string {
  const code = value.replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase();
  return code || `C${index + 1}`;
}

function productDetails(input: ProductDraftInput): string[] {
  return [input.material, input.fit].filter(Boolean);
}

function isProductStatus(value: string): value is Exclude<
  AdminProductStatus,
  "prototype"
> {
  return ["draft", "active", "archived"].includes(value);
}
