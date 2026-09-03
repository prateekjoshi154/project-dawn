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
  const [pickedSize, setPickedSize] = useState<string | null>(null);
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
    liveVariants.length === 0 ||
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
  const quickAddVariant = pickedSize
    ? selectedAddableVariants.find(
        (variant) => (variant.size ?? "").toUpperCase() === pickedSize.toUpperCase(),
      )
    : undefined;
  const allAvailableVariantsAtCartLimit =
    selectedAvailableVariants.length > 0 && selectedAddableVariants.length === 0;
  const soldOut =
    cart.availabilityStatus === "ready" &&
    liveVariants.length > 0 &&
    availableVariants.length === 0;
  const colourNeeded =
    hasMultipleColors &&
    !effectiveSelectedColor &&
    cart.featureStatus === "enabled" &&
    cart.availabilityStatus === "ready";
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
  if (colourNeeded) quickAddLabel = "CHOOSE COLOUR";
  if (!colourNeeded && !pickedSize && cart.featureStatus === "enabled" && cart.availabilityStatus === "ready") {
    quickAddLabel = "PICK SIZE";
  }
  if (quickAddEnabled) quickAddLabel = `ADD — ${quickAddVariant?.size ?? ""}`.trim();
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
  const hoverGallery = selectedColor ? product.colorGalleries[selectedColor] ?? product.gallery : product.gallery;
  const hoverImage = hoverGallery.find((item) => item.src !== cardImage && item.mode !== "guide")?.src;

  function addableForSize(size: string) {
    return selectedAddableVariants.find(
      (variant) => (variant.size ?? "").toUpperCase() === size.toUpperCase(),
    );
  }

  return (
    <article className={`product-card ${soldOut ? "is-sold-out" : ""}`} data-reveal data-revealed="true" style={{ "--delay": `${index * 70}ms` } as CSSProperties}>
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img className={product.cardImageMode ? `product-card-image is-main is-${product.cardImageMode}` : "product-card-image is-main"} src={cardImage} alt={`${product.name} in ${effectiveSelectedColor ?? product.color}`} loading="lazy" />
          {hoverImage ? <img className="product-card-image is-alt" src={hoverImage} alt="" aria-hidden="true" loading="lazy" /> : null}
          <span className="product-view">VIEW PIECE <span aria-hidden="true">&#8599;</span></span>
        </Link>
        <span className="product-card-tags">
          <span className="product-badge">{product.badge}</span>
        </span>
        {product.sizes.length ? (
          <div className="product-card-sizes" role="group" aria-label={`Pick a size for ${product.name}`}>
            {product.sizes.map((size) => {
              const sizeVariant = addableForSize(size);
              const sizeSold = cart.availabilityStatus === "ready" && !selectedAvailableVariants.some(
                (variant) => (variant.size ?? "").toUpperCase() === size.toUpperCase(),
              );
              return (
                <button
                  type="button"
                  className={pickedSize === size ? "is-selected" : ""}
                  disabled={colourNeeded || sizeSold || cart.featureStatus !== "enabled" || Boolean(cart.busy)}
                  aria-pressed={pickedSize === size}
                  aria-label={`Add ${product.name} size ${size}`}
                  onClick={() => {
                    setPickedSize(size);
                    if (sizeVariant?.id) void cart.addItem(sizeVariant.id, 1);
                  }}
                  key={size}
                >
                  {size}
                </button>
              );
            })}
          </div>
        ) : null}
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
      {product.colors.length ? (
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
                disabled={
                  cart.availabilityStatus === "ready" &&
                  liveVariants.length > 0 &&
                  !colorAvailable
                }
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
