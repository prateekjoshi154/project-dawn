"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { normalizeProductColor, productColorSwatch } from "../lib/product-color";
import { useCart } from "./cart-context";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const cart = useCart();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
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
  const availableColors = product.colors.filter((color) =>
    availableVariants.some(
      (variant) =>
        normalizeProductColor(variant.color) === normalizeProductColor(color.name),
    ),
  );
  const effectiveSelectedColor =
    selectedColor ?? (availableColors.length === 1 ? availableColors[0]?.name ?? null : null);
  const selectedAvailableVariants = hasMultipleColors
    ? effectiveSelectedColor
      ? availableVariants.filter(
          (variant) =>
            normalizeProductColor(variant.color) ===
            normalizeProductColor(effectiveSelectedColor),
        )
      : []
    : availableVariants;
  const selectedAddableVariants = hasMultipleColors
    ? effectiveSelectedColor
      ? addableVariants.filter(
          (variant) =>
            normalizeProductColor(variant.color) ===
            normalizeProductColor(effectiveSelectedColor),
        )
      : []
    : addableVariants;
  const quickAddVariant =
    selectedAddableVariants.find((variant) => (variant.size ?? "").toUpperCase() === "M") ??
    selectedAddableVariants[0];
  const allAvailableVariantsAtCartLimit =
    selectedAvailableVariants.length > 0 && selectedAddableVariants.length === 0;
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
  if (
    hasMultipleColors &&
    !effectiveSelectedColor &&
    cart.featureStatus === "enabled" &&
    cart.availabilityStatus === "ready"
  ) quickAddLabel = "CHOOSE COLOUR";
  if (quickAddEnabled) quickAddLabel = `QUICK ADD${quickAddVariant?.size ? ` — ${quickAddVariant.size}` : ""}`;
  if (cart.busy === "add") quickAddLabel = "ADDING...";

  const selectedVariantImage = selectedColor
    ? quickAddVariant?.imageUrl ??
      liveVariants.find(
        (variant) =>
          normalizeProductColor(variant.color) ===
            normalizeProductColor(selectedColor) && Boolean(variant.imageUrl),
      )?.imageUrl
    : null;
  const selectedColorImage = selectedColor
    ? selectedVariantImage ?? product.colorGalleries[selectedColor]?.[0]?.src
    : null;
  const cardImage = selectedColorImage ?? product.image;

  return (
    <article className={`product-card ${soldOut ? "is-sold-out" : ""}`} data-reveal data-revealed="true" style={{ "--delay": `${index * 70}ms` } as CSSProperties}>
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img className={product.cardImageMode ? `product-card-image is-${product.cardImageMode}` : "product-card-image"} src={cardImage} alt={`${product.name} in ${effectiveSelectedColor ?? product.color}`} loading="lazy" />
          <span className="product-view">VIEW PIECE <span aria-hidden="true">&#8599;</span></span>
        </Link>
        <span className="product-card-tags">
          <span className="product-badge">{product.badge}</span>
        </span>
        <button
          type="button"
          className="quick-add"
          disabled={!quickAddEnabled}
          onClick={() => {
            if (quickAddVariant?.id) {
              void cart.addItem(quickAddVariant.id, 1);
            }
          }}
        >
          {quickAddLabel}
        </button>
      </div>
      {hasMultipleColors ? (
        <div className="product-card-colours" role="radiogroup" aria-label={`Choose a colour for ${product.name}`}>
          {product.colors.map((color) => {
            const colorAvailable = availableColors.some(
              (availableColor) =>
                normalizeProductColor(availableColor.name) ===
                normalizeProductColor(color.name),
            );
            const selected =
              normalizeProductColor(effectiveSelectedColor) ===
              normalizeProductColor(color.name);
            return (
              <button
                type="button"
                className={selected ? "is-selected" : ""}
                role="radio"
                aria-checked={selected}
                aria-label={`Select ${color.name}`}
                disabled={!colorAvailable}
                onClick={() => setSelectedColor(color.name)}
                key={color.name}
              >
                <span
                  style={{ "--swatch-color": productColorSwatch(color.name, color.swatch) } as CSSProperties}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      ) : null}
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
