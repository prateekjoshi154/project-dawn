"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { useCart } from "./cart-context";

export default function ProductCard({ product, index = 0, collectionTag }: { product: Product; index?: number; collectionTag?: string }) {
  const cart = useCart();
  const router = useRouter();
  const hasMultipleColors = product.colors.length > 1;
  const discounted =
    product.compareAtPricePaise !== null &&
    product.compareAtPricePaise > product.pricePaise;
  const liveVariants =
    product.shopify?.variants.map((variant) => ({
      ...variant,
      ...(cart.variantAvailability[variant.id] ?? {}),
    })) ?? [];
  const availableVariants = liveVariants.filter(
    (variant) => variant.availableForSale,
  );
  const addableVariants = availableVariants.filter((variant) => {
    const quantityInBag =
      cart.cart?.lines.find((line) => line.merchandiseId === variant.id)
        ?.quantity ?? 0;
    return (
      variant.quantityAvailable === null ||
      quantityInBag < variant.quantityAvailable
    );
  });
  const quickAddVariant =
    addableVariants.find((variant) => (variant.size ?? "").toUpperCase() === "M") ?? addableVariants[0];
  const allAvailableVariantsAtCartLimit =
    availableVariants.length > 0 && addableVariants.length === 0;
  const soldOut =
    cart.availabilityStatus === "ready" &&
    liveVariants.length > 0 &&
    availableVariants.length === 0;
  const quickAddEnabled =
    cart.featureStatus === "enabled" &&
    cart.availabilityStatus === "ready" &&
    Boolean(quickAddVariant?.id) &&
    !cart.busy;

  let quickAddLabel = "CURRENTLY UNAVAILABLE";
  if (allAvailableVariantsAtCartLimit) quickAddLabel = "MAXIMUM IN BAG";
  if (cart.featureStatus === "checking") quickAddLabel = "CHECKING AVAILABILITY";
  if (cart.featureStatus === "disabled") quickAddLabel = "ORDERS OPENING SOON";
  if (cart.availabilityStatus === "checking") quickAddLabel = "CHECKING AVAILABILITY";
  if (cart.availabilityStatus === "error") quickAddLabel = "AVAILABILITY UNAVAILABLE";
  if (quickAddEnabled) quickAddLabel = `QUICK ADD${quickAddVariant?.size ? ` — ${quickAddVariant.size}` : ""}`;
  if (quickAddEnabled && hasMultipleColors) quickAddLabel = "CHOOSE COLOUR";
  if (cart.busy === "add") quickAddLabel = "ADDING...";

  return (
    <article className={`product-card ${soldOut ? "is-sold-out" : ""}`} data-reveal style={{ "--delay": `${index * 70}ms` } as CSSProperties}>
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img className={product.cardImageMode ? `product-card-image is-${product.cardImageMode}` : "product-card-image"} src={product.image} alt={`${product.name} in ${product.color}`} loading="lazy" />
          <span className="product-view">VIEW PIECE <span aria-hidden="true">&#8599;</span></span>
        </Link>
        <span className="product-card-tags">
          <span className="product-badge">{product.badge}</span>
          {collectionTag ? <span className="product-collection-tag">{collectionTag}</span> : null}
        </span>
        <button
          type="button"
          className="quick-add"
          disabled={!quickAddEnabled}
          onClick={() => {
            if (hasMultipleColors) {
              router.push(`/products/${product.slug}`);
            } else if (quickAddVariant?.id) {
              void cart.addItem(quickAddVariant.id, 1);
            }
          }}
        >
          {quickAddLabel}
        </button>
      </div>
      <div className="product-info">
        <Link href={`/products/${product.slug}`}>
          <h3>{product.name}</h3>
          <p>{product.subtitle}</p>
          <p>{product.color}</p>
        </Link>
        <p className={`price ${discounted ? "is-discounted" : ""}`}>
          <span>{formatInr(product.pricePaise)}</span>
          {discounted ? <del>{formatInr(product.compareAtPricePaise!)}</del> : null}
        </p>
      </div>
    </article>
  );
}
