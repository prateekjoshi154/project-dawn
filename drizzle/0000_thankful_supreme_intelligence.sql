CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`display_name` text NOT NULL,
	`role` text DEFAULT 'editor' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`last_login_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "admin_users_role_check" CHECK("admin_users"."role" in ('owner', 'editor', 'fulfilment', 'support')),
	CONSTRAINT "admin_users_status_check" CHECK("admin_users"."status" in ('active', 'suspended'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);--> statement-breakpoint
CREATE INDEX `admin_users_status_idx` ON `admin_users` (`status`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_admin_id` text,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`metadata_json` text DEFAULT '{}' NOT NULL,
	`ip_hash` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`actor_admin_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `audit_logs_entity_idx` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_actor_created_idx` ON `audit_logs` (`actor_admin_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `cart_items` (
	`id` text PRIMARY KEY NOT NULL,
	`cart_id` text NOT NULL,
	`variant_id` text NOT NULL,
	`quantity` integer NOT NULL,
	`unit_price_paise` integer NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`cart_id`) REFERENCES `carts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "cart_items_values_check" CHECK("cart_items"."quantity" between 1 and 5 and "cart_items"."unit_price_paise" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cart_items_cart_variant_unique` ON `cart_items` (`cart_id`,`variant_id`);--> statement-breakpoint
CREATE INDEX `cart_items_cart_idx` ON `cart_items` (`cart_id`);--> statement-breakpoint
CREATE TABLE `carts` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text,
	`session_token_hash` text,
	`status` text DEFAULT 'active' NOT NULL,
	`currency` text DEFAULT 'INR' NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "carts_status_check" CHECK("carts"."status" in ('active', 'converted', 'expired', 'abandoned'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `carts_session_token_hash_unique` ON `carts` (`session_token_hash`);--> statement-breakpoint
CREATE INDEX `carts_customer_status_idx` ON `carts` (`customer_id`,`status`);--> statement-breakpoint
CREATE INDEX `carts_expiry_idx` ON `carts` (`status`,`expires_at`);--> statement-breakpoint
CREATE TABLE `content_blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`eyebrow` text DEFAULT '' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`primary_cta_label` text,
	`primary_cta_href` text,
	`secondary_cta_label` text,
	`secondary_cta_href` text,
	`media_asset_id` text,
	`mobile_media_asset_id` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`updated_by_admin_id` text,
	`published_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`media_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`mobile_media_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`updated_by_admin_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "content_blocks_status_check" CHECK("content_blocks"."status" in ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `content_blocks_key_unique` ON `content_blocks` (`key`);--> statement-breakpoint
CREATE INDEX `content_blocks_status_order_idx` ON `content_blocks` (`status`,`sort_order`);--> statement-breakpoint
CREATE TABLE `customer_addresses` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text NOT NULL,
	`label` text DEFAULT 'Home' NOT NULL,
	`recipient_name` text NOT NULL,
	`phone` text NOT NULL,
	`line1` text NOT NULL,
	`line2` text,
	`landmark` text,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`postal_code` text NOT NULL,
	`country_code` text DEFAULT 'IN' NOT NULL,
	`is_default` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "customer_addresses_country_check" CHECK(length("customer_addresses"."country_code") = 2)
);
--> statement-breakpoint
CREATE INDEX `customer_addresses_customer_idx` ON `customer_addresses` (`customer_id`);--> statement-breakpoint
CREATE INDEX `customer_addresses_postal_code_idx` ON `customer_addresses` (`postal_code`);--> statement-breakpoint
CREATE TABLE `customers` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`first_name` text DEFAULT '' NOT NULL,
	`last_name` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`marketing_consent_at` text,
	`marketing_consent_source` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "customers_status_check" CHECK("customers"."status" in ('active', 'blocked', 'deleted'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customers_email_unique` ON `customers` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `customers_phone_unique` ON `customers` (`phone`);--> statement-breakpoint
CREATE INDEX `customers_status_idx` ON `customers` (`status`);--> statement-breakpoint
CREATE TABLE `inventory` (
	`variant_id` text PRIMARY KEY NOT NULL,
	`available_quantity` integer DEFAULT 0 NOT NULL,
	`reserved_quantity` integer DEFAULT 0 NOT NULL,
	`reorder_level` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "inventory_quantities_check" CHECK("inventory"."available_quantity" >= 0 and "inventory"."reserved_quantity" >= 0 and "inventory"."reorder_level" >= 0 and "inventory"."reserved_quantity" <= "inventory"."available_quantity")
);
--> statement-breakpoint
CREATE TABLE `inventory_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`order_id` text,
	`actor_admin_id` text,
	`type` text NOT NULL,
	`quantity_delta` integer NOT NULL,
	`reason` text NOT NULL,
	`idempotency_key` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`actor_admin_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "inventory_movements_type_check" CHECK("inventory_movements"."type" in ('receive', 'reserve', 'release', 'sale', 'return', 'adjustment')),
	CONSTRAINT "inventory_movements_delta_check" CHECK("inventory_movements"."quantity_delta" <> 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `inventory_movements_idempotency_unique` ON `inventory_movements` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `inventory_movements_variant_created_idx` ON `inventory_movements` (`variant_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `media_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`imagekit_file_id` text NOT NULL,
	`file_path` text NOT NULL,
	`url` text NOT NULL,
	`thumbnail_url` text,
	`mime_type` text NOT NULL,
	`width` integer,
	`height` integer,
	`size_bytes` integer,
	`alt_text` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`uploaded_by_admin_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`uploaded_by_admin_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "media_assets_status_check" CHECK("media_assets"."status" in ('active', 'archived')),
	CONSTRAINT "media_assets_dimensions_check" CHECK(("media_assets"."width" is null or "media_assets"."width" > 0) and ("media_assets"."height" is null or "media_assets"."height" > 0) and ("media_assets"."size_bytes" is null or "media_assets"."size_bytes" >= 0))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_assets_imagekit_file_id_unique` ON `media_assets` (`imagekit_file_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `media_assets_file_path_unique` ON `media_assets` (`file_path`);--> statement-breakpoint
CREATE INDEX `media_assets_status_idx` ON `media_assets` (`status`);--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text,
	`variant_id` text,
	`product_name` text NOT NULL,
	`variant_name` text NOT NULL,
	`sku` text NOT NULL,
	`quantity` integer NOT NULL,
	`unit_price_paise` integer NOT NULL,
	`tax_paise` integer DEFAULT 0 NOT NULL,
	`line_total_paise` integer NOT NULL,
	`metadata_json` text DEFAULT '{}' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "order_items_values_check" CHECK("order_items"."quantity" > 0 and "order_items"."unit_price_paise" >= 0 and "order_items"."tax_paise" >= 0 and "order_items"."line_total_paise" >= 0)
);
--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` text NOT NULL,
	`customer_id` text,
	`customer_email` text NOT NULL,
	`customer_phone` text NOT NULL,
	`shipping_address_json` text NOT NULL,
	`billing_address_json` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`payment_status` text DEFAULT 'pending' NOT NULL,
	`fulfilment_status` text DEFAULT 'unfulfilled' NOT NULL,
	`currency` text DEFAULT 'INR' NOT NULL,
	`subtotal_paise` integer NOT NULL,
	`discount_paise` integer DEFAULT 0 NOT NULL,
	`shipping_paise` integer DEFAULT 0 NOT NULL,
	`tax_paise` integer DEFAULT 0 NOT NULL,
	`total_paise` integer NOT NULL,
	`checkout_idempotency_key` text NOT NULL,
	`internal_note` text,
	`placed_at` text,
	`cancelled_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "orders_status_check" CHECK("orders"."status" in ('pending', 'confirmed', 'cancelled', 'completed', 'refunded')),
	CONSTRAINT "orders_payment_status_check" CHECK("orders"."payment_status" in ('pending', 'authorised', 'paid', 'failed', 'refunded', 'partially_refunded')),
	CONSTRAINT "orders_fulfilment_status_check" CHECK("orders"."fulfilment_status" in ('unfulfilled', 'processing', 'shipped', 'delivered', 'returned')),
	CONSTRAINT "orders_totals_check" CHECK("orders"."subtotal_paise" >= 0 and "orders"."discount_paise" >= 0 and "orders"."shipping_paise" >= 0 and "orders"."tax_paise" >= 0 and "orders"."total_paise" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `orders_checkout_idempotency_unique` ON `orders` (`checkout_idempotency_key`);--> statement-breakpoint
CREATE INDEX `orders_customer_created_idx` ON `orders` (`customer_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_status_created_idx` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `payment_events` (
	`id` text PRIMARY KEY NOT NULL,
	`payment_id` text,
	`provider` text NOT NULL,
	`provider_event_id` text NOT NULL,
	`event_type` text NOT NULL,
	`signature_verified` integer DEFAULT false NOT NULL,
	`payload_hash` text NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`error_message` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`processed_at` text,
	FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "payment_events_status_check" CHECK("payment_events"."status" in ('received', 'processed', 'ignored', 'failed'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `payment_events_provider_event_unique` ON `payment_events` (`provider`,`provider_event_id`);--> statement-breakpoint
CREATE INDEX `payment_events_status_received_idx` ON `payment_events` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`provider` text NOT NULL,
	`provider_order_id` text NOT NULL,
	`provider_payment_id` text,
	`status` text DEFAULT 'created' NOT NULL,
	`amount_paise` integer NOT NULL,
	`currency` text DEFAULT 'INR' NOT NULL,
	`payment_method` text,
	`failure_code` text,
	`verified_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "payments_status_check" CHECK("payments"."status" in ('created', 'authorised', 'captured', 'failed', 'refunded', 'partially_refunded')),
	CONSTRAINT "payments_amount_check" CHECK("payments"."amount_paise" >= 0 and length("payments"."currency") = 3)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `payments_provider_order_unique` ON `payments` (`provider`,`provider_order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `payments_provider_payment_unique` ON `payments` (`provider`,`provider_payment_id`);--> statement-breakpoint
CREATE INDEX `payments_order_idx` ON `payments` (`order_id`);--> statement-breakpoint
CREATE INDEX `payments_status_idx` ON `payments` (`status`);--> statement-breakpoint
CREATE TABLE `product_media` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`media_asset_id` text NOT NULL,
	`role` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`focal_x` integer DEFAULT 5000 NOT NULL,
	`focal_y` integer DEFAULT 5000 NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`media_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "product_media_role_check" CHECK("product_media"."role" in ('card', 'front', 'back', 'studio', 'artwork', 'detail', 'guide')),
	CONSTRAINT "product_media_focal_point_check" CHECK("product_media"."focal_x" between 0 and 10000 and "product_media"."focal_y" between 0 and 10000)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `product_media_product_asset_role_unique` ON `product_media` (`product_id`,`media_asset_id`,`role`);--> statement-breakpoint
CREATE INDEX `product_media_product_order_idx` ON `product_media` (`product_id`,`sort_order`);--> statement-breakpoint
CREATE TABLE `product_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`sku` text NOT NULL,
	`size` text NOT NULL,
	`color` text NOT NULL,
	`barcode` text,
	`price_override_paise` integer,
	`weight_grams` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "product_variants_status_check" CHECK("product_variants"."status" in ('active', 'inactive')),
	CONSTRAINT "product_variants_price_check" CHECK("product_variants"."price_override_paise" is null or "product_variants"."price_override_paise" >= 0),
	CONSTRAINT "product_variants_weight_check" CHECK("product_variants"."weight_grams" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `product_variants_sku_unique` ON `product_variants` (`sku`);--> statement-breakpoint
CREATE UNIQUE INDEX `product_variants_option_unique` ON `product_variants` (`product_id`,`size`,`color`);--> statement-breakpoint
CREATE INDEX `product_variants_product_idx` ON `product_variants` (`product_id`,`sort_order`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`name` text NOT NULL,
	`subtitle` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`material` text DEFAULT '' NOT NULL,
	`fit` text DEFAULT '' NOT NULL,
	`care` text DEFAULT '' NOT NULL,
	`badge` text DEFAULT '' NOT NULL,
	`details_json` text DEFAULT '[]' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`base_price_paise` integer NOT NULL,
	`compare_at_price_paise` integer,
	`currency` text DEFAULT 'INR' NOT NULL,
	`hsn_code` text,
	`gst_rate_bps` integer DEFAULT 0 NOT NULL,
	`seo_title` text,
	`seo_description` text,
	`published_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "products_status_check" CHECK("products"."status" in ('draft', 'active', 'archived')),
	CONSTRAINT "products_price_check" CHECK("products"."base_price_paise" >= 0 and ("products"."compare_at_price_paise" is null or "products"."compare_at_price_paise" >= "products"."base_price_paise")),
	CONSTRAINT "products_currency_check" CHECK(length("products"."currency") = 3),
	CONSTRAINT "products_gst_rate_check" CHECK("products"."gst_rate_bps" >= 0 and "products"."gst_rate_bps" <= 10000)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug_unique` ON `products` (`slug`);--> statement-breakpoint
CREATE INDEX `products_category_status_idx` ON `products` (`category`,`status`);--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`provider` text NOT NULL,
	`provider_shipment_id` text,
	`awb` text,
	`courier_name` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`tracking_url` text,
	`shipped_at` text,
	`delivered_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "shipments_status_check" CHECK("shipments"."status" in ('pending', 'ready', 'shipped', 'in_transit', 'delivered', 'failed', 'returned'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shipments_provider_shipment_unique` ON `shipments` (`provider`,`provider_shipment_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `shipments_awb_unique` ON `shipments` (`awb`);--> statement-breakpoint
CREATE INDEX `shipments_order_idx` ON `shipments` (`order_id`);--> statement-breakpoint
CREATE INDEX `shipments_status_idx` ON `shipments` (`status`);--> statement-breakpoint
CREATE TABLE `stock_reservations` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`cart_id` text,
	`order_id` text,
	`quantity` integer NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`cart_id`) REFERENCES `carts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "stock_reservations_owner_check" CHECK(("stock_reservations"."cart_id" is not null and "stock_reservations"."order_id" is null) or ("stock_reservations"."cart_id" is null and "stock_reservations"."order_id" is not null)),
	CONSTRAINT "stock_reservations_status_check" CHECK("stock_reservations"."status" in ('active', 'converted', 'released', 'expired')),
	CONSTRAINT "stock_reservations_quantity_check" CHECK("stock_reservations"."quantity" > 0)
);
--> statement-breakpoint
CREATE INDEX `stock_reservations_variant_status_idx` ON `stock_reservations` (`variant_id`,`status`,`expires_at`);--> statement-breakpoint
CREATE INDEX `stock_reservations_cart_idx` ON `stock_reservations` (`cart_id`);--> statement-breakpoint
CREATE INDEX `stock_reservations_order_idx` ON `stock_reservations` (`order_id`);