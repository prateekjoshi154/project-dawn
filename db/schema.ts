import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const createdAt = () =>
  text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`);
const updatedAt = () =>
  text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`);

export const adminUsers = sqliteTable(
  "admin_users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    displayName: text("display_name").notNull(),
    role: text("role").notNull().default("editor"),
    status: text("status").notNull().default("active"),
    lastLoginAt: text("last_login_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("admin_users_email_unique").on(table.email),
    index("admin_users_status_idx").on(table.status),
    check(
      "admin_users_role_check",
      sql`${table.role} in ('owner', 'editor', 'fulfilment', 'support')`,
    ),
    check(
      "admin_users_status_check",
      sql`${table.status} in ('active', 'suspended')`,
    ),
  ],
);

export const products = sqliteTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    description: text("description").notNull().default(""),
    material: text("material").notNull().default(""),
    fit: text("fit").notNull().default(""),
    care: text("care").notNull().default(""),
    badge: text("badge").notNull().default(""),
    detailsJson: text("details_json", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'`),
    status: text("status").notNull().default("draft"),
    basePricePaise: integer("base_price_paise").notNull(),
    compareAtPricePaise: integer("compare_at_price_paise"),
    currency: text("currency").notNull().default("INR"),
    hsnCode: text("hsn_code"),
    gstRateBps: integer("gst_rate_bps").notNull().default(0),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: text("published_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("products_slug_unique").on(table.slug),
    index("products_category_status_idx").on(table.category, table.status),
    check(
      "products_status_check",
      sql`${table.status} in ('draft', 'active', 'archived')`,
    ),
    check(
      "products_price_check",
      sql`${table.basePricePaise} >= 0 and (${table.compareAtPricePaise} is null or ${table.compareAtPricePaise} >= ${table.basePricePaise})`,
    ),
    check("products_currency_check", sql`length(${table.currency}) = 3`),
    check(
      "products_gst_rate_check",
      sql`${table.gstRateBps} >= 0 and ${table.gstRateBps} <= 10000`,
    ),
  ],
);

export const productVariants = sqliteTable(
  "product_variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull(),
    size: text("size").notNull(),
    color: text("color").notNull(),
    barcode: text("barcode"),
    priceOverridePaise: integer("price_override_paise"),
    weightGrams: integer("weight_grams").notNull().default(0),
    status: text("status").notNull().default("active"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("product_variants_sku_unique").on(table.sku),
    uniqueIndex("product_variants_option_unique").on(
      table.productId,
      table.size,
      table.color,
    ),
    index("product_variants_product_idx").on(table.productId, table.sortOrder),
    check(
      "product_variants_status_check",
      sql`${table.status} in ('active', 'inactive')`,
    ),
    check(
      "product_variants_price_check",
      sql`${table.priceOverridePaise} is null or ${table.priceOverridePaise} >= 0`,
    ),
    check(
      "product_variants_weight_check",
      sql`${table.weightGrams} >= 0`,
    ),
  ],
);

export const inventory = sqliteTable(
  "inventory",
  {
    variantId: text("variant_id")
      .primaryKey()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    availableQuantity: integer("available_quantity").notNull().default(0),
    reservedQuantity: integer("reserved_quantity").notNull().default(0),
    reorderLevel: integer("reorder_level").notNull().default(0),
    updatedAt: updatedAt(),
  },
  (table) => [
    check(
      "inventory_quantities_check",
      sql`${table.availableQuantity} >= 0 and ${table.reservedQuantity} >= 0 and ${table.reorderLevel} >= 0 and ${table.reservedQuantity} <= ${table.availableQuantity}`,
    ),
  ],
);

export const mediaAssets = sqliteTable(
  "media_assets",
  {
    id: text("id").primaryKey(),
    imagekitFileId: text("imagekit_file_id").notNull(),
    filePath: text("file_path").notNull(),
    url: text("url").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    mimeType: text("mime_type").notNull(),
    width: integer("width"),
    height: integer("height"),
    sizeBytes: integer("size_bytes"),
    altText: text("alt_text").notNull().default(""),
    status: text("status").notNull().default("active"),
    uploadedByAdminId: text("uploaded_by_admin_id").references(
      () => adminUsers.id,
      { onDelete: "set null" },
    ),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("media_assets_imagekit_file_id_unique").on(
      table.imagekitFileId,
    ),
    uniqueIndex("media_assets_file_path_unique").on(table.filePath),
    index("media_assets_status_idx").on(table.status),
    check(
      "media_assets_status_check",
      sql`${table.status} in ('active', 'archived')`,
    ),
    check(
      "media_assets_dimensions_check",
      sql`(${table.width} is null or ${table.width} > 0) and (${table.height} is null or ${table.height} > 0) and (${table.sizeBytes} is null or ${table.sizeBytes} >= 0)`,
    ),
  ],
);

export const productMedia = sqliteTable(
  "product_media",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    mediaAssetId: text("media_asset_id")
      .notNull()
      .references(() => mediaAssets.id, { onDelete: "restrict" }),
    role: text("role").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    focalX: integer("focal_x").notNull().default(5000),
    focalY: integer("focal_y").notNull().default(5000),
    isPrimary: integer("is_primary", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("product_media_product_asset_role_unique").on(
      table.productId,
      table.mediaAssetId,
      table.role,
    ),
    index("product_media_product_order_idx").on(
      table.productId,
      table.sortOrder,
    ),
    check(
      "product_media_role_check",
      sql`${table.role} in ('card', 'front', 'back', 'studio', 'artwork', 'detail', 'guide')`,
    ),
    check(
      "product_media_focal_point_check",
      sql`${table.focalX} between 0 and 10000 and ${table.focalY} between 0 and 10000`,
    ),
  ],
);

export const customers = sqliteTable(
  "customers",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    phone: text("phone"),
    firstName: text("first_name").notNull().default(""),
    lastName: text("last_name").notNull().default(""),
    status: text("status").notNull().default("active"),
    marketingConsentAt: text("marketing_consent_at"),
    marketingConsentSource: text("marketing_consent_source"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("customers_email_unique").on(table.email),
    uniqueIndex("customers_phone_unique").on(table.phone),
    index("customers_status_idx").on(table.status),
    check(
      "customers_status_check",
      sql`${table.status} in ('active', 'blocked', 'deleted')`,
    ),
  ],
);

export const customerAddresses = sqliteTable(
  "customer_addresses",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    label: text("label").notNull().default("Home"),
    recipientName: text("recipient_name").notNull(),
    phone: text("phone").notNull(),
    line1: text("line1").notNull(),
    line2: text("line2"),
    landmark: text("landmark"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    countryCode: text("country_code").notNull().default("IN"),
    isDefault: integer("is_default", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("customer_addresses_customer_idx").on(table.customerId),
    index("customer_addresses_postal_code_idx").on(table.postalCode),
    check(
      "customer_addresses_country_check",
      sql`length(${table.countryCode}) = 2`,
    ),
  ],
);

export const carts = sqliteTable(
  "carts",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    sessionTokenHash: text("session_token_hash"),
    status: text("status").notNull().default("active"),
    currency: text("currency").notNull().default("INR"),
    expiresAt: text("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("carts_session_token_hash_unique").on(table.sessionTokenHash),
    index("carts_customer_status_idx").on(table.customerId, table.status),
    index("carts_expiry_idx").on(table.status, table.expiresAt),
    check(
      "carts_status_check",
      sql`${table.status} in ('active', 'converted', 'expired', 'abandoned')`,
    ),
  ],
);

export const cartItems = sqliteTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    cartId: text("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    variantId: text("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    unitPricePaise: integer("unit_price_paise").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("cart_items_cart_variant_unique").on(
      table.cartId,
      table.variantId,
    ),
    index("cart_items_cart_idx").on(table.cartId),
    check(
      "cart_items_values_check",
      sql`${table.quantity} between 1 and 5 and ${table.unitPricePaise} >= 0`,
    ),
  ],
);

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    customerId: text("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    shippingAddressJson: text("shipping_address_json", { mode: "json" })
      .$type<Record<string, string | null>>()
      .notNull(),
    billingAddressJson: text("billing_address_json", { mode: "json" })
      .$type<Record<string, string | null>>()
      .notNull(),
    status: text("status").notNull().default("pending"),
    paymentStatus: text("payment_status").notNull().default("pending"),
    fulfilmentStatus: text("fulfilment_status")
      .notNull()
      .default("unfulfilled"),
    currency: text("currency").notNull().default("INR"),
    subtotalPaise: integer("subtotal_paise").notNull(),
    discountPaise: integer("discount_paise").notNull().default(0),
    shippingPaise: integer("shipping_paise").notNull().default(0),
    taxPaise: integer("tax_paise").notNull().default(0),
    totalPaise: integer("total_paise").notNull(),
    checkoutIdempotencyKey: text("checkout_idempotency_key").notNull(),
    internalNote: text("internal_note"),
    placedAt: text("placed_at"),
    cancelledAt: text("cancelled_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("orders_order_number_unique").on(table.orderNumber),
    uniqueIndex("orders_checkout_idempotency_unique").on(
      table.checkoutIdempotencyKey,
    ),
    index("orders_customer_created_idx").on(table.customerId, table.createdAt),
    index("orders_status_created_idx").on(table.status, table.createdAt),
    check(
      "orders_status_check",
      sql`${table.status} in ('pending', 'confirmed', 'cancelled', 'completed', 'refunded')`,
    ),
    check(
      "orders_payment_status_check",
      sql`${table.paymentStatus} in ('pending', 'authorised', 'paid', 'failed', 'refunded', 'partially_refunded')`,
    ),
    check(
      "orders_fulfilment_status_check",
      sql`${table.fulfilmentStatus} in ('unfulfilled', 'processing', 'shipped', 'delivered', 'returned')`,
    ),
    check(
      "orders_totals_check",
      sql`${table.subtotalPaise} >= 0 and ${table.discountPaise} >= 0 and ${table.shippingPaise} >= 0 and ${table.taxPaise} >= 0 and ${table.totalPaise} >= 0`,
    ),
  ],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    variantId: text("variant_id").references(() => productVariants.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    variantName: text("variant_name").notNull(),
    sku: text("sku").notNull(),
    quantity: integer("quantity").notNull(),
    unitPricePaise: integer("unit_price_paise").notNull(),
    taxPaise: integer("tax_paise").notNull().default(0),
    lineTotalPaise: integer("line_total_paise").notNull(),
    metadataJson: text("metadata_json", { mode: "json" })
      .$type<Record<string, string>>()
      .notNull()
      .default(sql`'{}'`),
    createdAt: createdAt(),
  },
  (table) => [
    index("order_items_order_idx").on(table.orderId),
    check(
      "order_items_values_check",
      sql`${table.quantity} > 0 and ${table.unitPricePaise} >= 0 and ${table.taxPaise} >= 0 and ${table.lineTotalPaise} >= 0`,
    ),
  ],
);

export const stockReservations = sqliteTable(
  "stock_reservations",
  {
    id: text("id").primaryKey(),
    variantId: text("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    cartId: text("cart_id").references(() => carts.id, {
      onDelete: "cascade",
    }),
    orderId: text("order_id").references(() => orders.id, {
      onDelete: "cascade",
    }),
    quantity: integer("quantity").notNull(),
    status: text("status").notNull().default("active"),
    expiresAt: text("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("stock_reservations_variant_status_idx").on(
      table.variantId,
      table.status,
      table.expiresAt,
    ),
    index("stock_reservations_cart_idx").on(table.cartId),
    index("stock_reservations_order_idx").on(table.orderId),
    check(
      "stock_reservations_owner_check",
      sql`(${table.cartId} is not null and ${table.orderId} is null) or (${table.cartId} is null and ${table.orderId} is not null)`,
    ),
    check(
      "stock_reservations_status_check",
      sql`${table.status} in ('active', 'converted', 'released', 'expired')`,
    ),
    check(
      "stock_reservations_quantity_check",
      sql`${table.quantity} > 0`,
    ),
  ],
);

export const inventoryMovements = sqliteTable(
  "inventory_movements",
  {
    id: text("id").primaryKey(),
    variantId: text("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "restrict" }),
    orderId: text("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    actorAdminId: text("actor_admin_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    type: text("type").notNull(),
    quantityDelta: integer("quantity_delta").notNull(),
    reason: text("reason").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("inventory_movements_idempotency_unique").on(
      table.idempotencyKey,
    ),
    index("inventory_movements_variant_created_idx").on(
      table.variantId,
      table.createdAt,
    ),
    check(
      "inventory_movements_type_check",
      sql`${table.type} in ('receive', 'reserve', 'release', 'sale', 'return', 'adjustment')`,
    ),
    check(
      "inventory_movements_delta_check",
      sql`${table.quantityDelta} <> 0`,
    ),
  ],
);

export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    provider: text("provider").notNull(),
    providerOrderId: text("provider_order_id").notNull(),
    providerPaymentId: text("provider_payment_id"),
    status: text("status").notNull().default("created"),
    amountPaise: integer("amount_paise").notNull(),
    currency: text("currency").notNull().default("INR"),
    paymentMethod: text("payment_method"),
    failureCode: text("failure_code"),
    verifiedAt: text("verified_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("payments_provider_order_unique").on(
      table.provider,
      table.providerOrderId,
    ),
    uniqueIndex("payments_provider_payment_unique").on(
      table.provider,
      table.providerPaymentId,
    ),
    index("payments_order_idx").on(table.orderId),
    index("payments_status_idx").on(table.status),
    check(
      "payments_status_check",
      sql`${table.status} in ('created', 'authorised', 'captured', 'failed', 'refunded', 'partially_refunded')`,
    ),
    check(
      "payments_amount_check",
      sql`${table.amountPaise} >= 0 and length(${table.currency}) = 3`,
    ),
  ],
);

export const paymentEvents = sqliteTable(
  "payment_events",
  {
    id: text("id").primaryKey(),
    paymentId: text("payment_id").references(() => payments.id, {
      onDelete: "set null",
    }),
    provider: text("provider").notNull(),
    providerEventId: text("provider_event_id").notNull(),
    eventType: text("event_type").notNull(),
    signatureVerified: integer("signature_verified", { mode: "boolean" })
      .notNull()
      .default(false),
    payloadHash: text("payload_hash").notNull(),
    status: text("status").notNull().default("received"),
    errorMessage: text("error_message"),
    receivedAt: createdAt(),
    processedAt: text("processed_at"),
  },
  (table) => [
    uniqueIndex("payment_events_provider_event_unique").on(
      table.provider,
      table.providerEventId,
    ),
    index("payment_events_status_received_idx").on(
      table.status,
      table.receivedAt,
    ),
    check(
      "payment_events_status_check",
      sql`${table.status} in ('received', 'processed', 'ignored', 'failed')`,
    ),
  ],
);

export const shipments = sqliteTable(
  "shipments",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    provider: text("provider").notNull(),
    providerShipmentId: text("provider_shipment_id"),
    awb: text("awb"),
    courierName: text("courier_name"),
    status: text("status").notNull().default("pending"),
    trackingUrl: text("tracking_url"),
    shippedAt: text("shipped_at"),
    deliveredAt: text("delivered_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("shipments_provider_shipment_unique").on(
      table.provider,
      table.providerShipmentId,
    ),
    uniqueIndex("shipments_awb_unique").on(table.awb),
    index("shipments_order_idx").on(table.orderId),
    index("shipments_status_idx").on(table.status),
    check(
      "shipments_status_check",
      sql`${table.status} in ('pending', 'ready', 'shipped', 'in_transit', 'delivered', 'failed', 'returned')`,
    ),
  ],
);

export const contentBlocks = sqliteTable(
  "content_blocks",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull(),
    eyebrow: text("eyebrow").notNull().default(""),
    title: text("title").notNull().default(""),
    body: text("body").notNull().default(""),
    primaryCtaLabel: text("primary_cta_label"),
    primaryCtaHref: text("primary_cta_href"),
    secondaryCtaLabel: text("secondary_cta_label"),
    secondaryCtaHref: text("secondary_cta_href"),
    mediaAssetId: text("media_asset_id").references(() => mediaAssets.id, {
      onDelete: "set null",
    }),
    mobileMediaAssetId: text("mobile_media_asset_id").references(
      () => mediaAssets.id,
      { onDelete: "set null" },
    ),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedByAdminId: text("updated_by_admin_id").references(
      () => adminUsers.id,
      { onDelete: "set null" },
    ),
    publishedAt: text("published_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("content_blocks_key_unique").on(table.key),
    index("content_blocks_status_order_idx").on(
      table.status,
      table.sortOrder,
    ),
    check(
      "content_blocks_status_check",
      sql`${table.status} in ('draft', 'published', 'archived')`,
    ),
  ],
);

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorAdminId: text("actor_admin_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    metadataJson: text("metadata_json", { mode: "json" })
      .$type<Record<string, string | number | boolean | null>>()
      .notNull()
      .default(sql`'{}'`),
    ipHash: text("ip_hash"),
    createdAt: createdAt(),
  },
  (table) => [
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
    index("audit_logs_actor_created_idx").on(
      table.actorAdminId,
      table.createdAt,
    ),
  ],
);
