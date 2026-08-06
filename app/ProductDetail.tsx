"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { useCart } from "./cart-context";

const COLOR_SWATCH_FALLBACKS: Record<string, string> = {
  beige: "#d8c8aa",
  black: "#111111",
  blue: "#315b8f",
  brown: "#795548",
  cream: "#f3ead3",
  gray: "#777777",
  grey: "#777777",
  green: "#4f7048",
  navy: "#24344d",
  orange: "#d97932",
  pink: "#d98da5",
  purple: "#705186",
  red: "#a33a3a",
  white: "#f7f7f4",
  yellow: "#d7b62d",
};

function colorSwatch(name: string, configuredSwatch: string | null) {
  if (configuredSwatch) return configuredSwatch;
  const normalized = name.trim().toLowerCase();
  const matchedName = Object.keys(COLOR_SWATCH_FALLBACKS).find((candidate) =>
    normalized.split(/[^a-z]+/).includes(candidate),
  );
  return matchedName ? COLOR_SWATCH_FALLBACKS[matchedName] : normalized;
}

export default function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [activeImage, setActiveImage] = useState(0);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const photoScrollerRef = useRef<HTMLDivElement | null>(null);
  const displayGallery = product.colorGalleries[color] ?? product.gallery;
  const galleryItem = displayGallery[activeImage] ?? displayGallery[0];
  const baseSelectedVariant = product.shopify?.variants.find(
    (variant) =>
      (variant.size ?? "").toUpperCase() === size.toUpperCase() &&
      (!color || (variant.color ?? "").toLocaleLowerCase("en-IN") === color.toLocaleLowerCase("en-IN")),
  );
  const selectedVariant = baseSelectedVariant
    ? {
        ...baseSelectedVariant,
        ...(cart.variantAvailability[baseSelectedVariant.id] ?? {}),
      }
    : undefined;
  const selectedQuantityInBag = selectedVariant
    ? (cart.cart?.lines.find(
        (line) => line.merchandiseId === selectedVariant.id,
      )?.quantity ?? 0)
    : 0;
  const selectedVariantAtCartLimit = Boolean(
    selectedVariant?.availableForSale &&
      selectedVariant.quantityAvailable !== null &&
      selectedQuantityInBag >= selectedVariant.quantityAvailable,
  );
  const canAddToCart =
    cart.featureStatus === "enabled" &&
    cart.availabilityStatus === "ready" &&
    Boolean(selectedVariant?.id) &&
    Boolean(selectedVariant?.availableForSale) &&
    !selectedVariantAtCartLimit &&
    !cart.busy;
  const displayPricePaise = selectedVariant?.pricePaise ?? product.pricePaise;
  const displayCompareAtPricePaise =
    selectedVariant?.compareAtPricePaise ?? product.compareAtPricePaise;
  const discounted =
    displayCompareAtPricePaise !== null &&
    displayCompareAtPricePaise > displayPricePaise;

  useEffect(() => {
    const thumbnail = thumbnailRefs.current[activeImage];
    const scroller = photoScrollerRef.current;
    if (!thumbnail || !scroller) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const centeredThumbnail =
      thumbnail.offsetLeft - (scroller.clientWidth - thumbnail.clientWidth) / 2;
    scroller.scrollTo({
      left: Math.max(0, centeredThumbnail),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeImage]);

  function moveGallery(direction: number) {
    setActiveImage((current) => (current + direction + displayGallery.length) % displayGallery.length);
  }

  function handleGalleryKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveGallery(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveGallery(1);
    }
  }

  function selectColor(nextColor: string) {
    setColor(nextColor);
    const variants = product.shopify?.variants.filter(
      (variant) =>
        (variant.color ?? "").toLocaleLowerCase("en-IN") ===
        nextColor.toLocaleLowerCase("en-IN"),
    ) ?? [];
    const sizeStillExists = variants.some(
      (variant) => (variant.size ?? "").toUpperCase() === size.toUpperCase(),
    );
    if (!sizeStillExists) {
      const preferredSize =
        variants.find((variant) => (variant.size ?? "").toUpperCase() === "M")?.size ??
        variants[0]?.size;
      if (preferredSize) setSize(preferredSize);
    }
    const variantImage = variants.find((variant) => variant.imageUrl)?.imageUrl;
    const nextGallery = product.colorGalleries[nextColor] ?? product.gallery;
    const galleryIndex = variantImage
      ? nextGallery.findIndex((item) => item.src === variantImage)
      : -1;
    setActiveImage(galleryIndex >= 0 ? galleryIndex : 0);
  }

  return (
    <section className="product-detail" aria-labelledby="product-title">
      <div className={`product-gallery product-gallery-${product.category}`}>
        <div className="product-gallery-main" tabIndex={0} role="group" aria-label={`${product.name} image gallery`} onKeyDown={handleGalleryKeyDown}>
          <div id="active-product-image" className={`gallery-media mode-${galleryItem.mode}`} key={`${galleryItem.src}-${galleryItem.label}`}>
            <img src={galleryItem.src} alt={galleryItem.alt} fetchPriority={activeImage === 0 ? "high" : "auto"} />
          </div>
          <span className="product-badge">{product.badge}</span>
          <span className="gallery-count" aria-hidden="true">{String(activeImage + 1).padStart(2, "0")} / {String(displayGallery.length).padStart(2, "0")}</span>
          <div className="gallery-arrows" aria-label="Product photo navigation">
            <button type="button" onClick={() => moveGallery(-1)} aria-label="Show previous product photo" aria-controls="active-product-image">&#8592;</button>
            <button type="button" onClick={() => moveGallery(1)} aria-label="Show next product photo" aria-controls="active-product-image">&#8594;</button>
          </div>
        </div>

        <div className="gallery-toolbar">
          <div><p className="eyebrow dark">PRODUCT VIEWS</p><p className="gallery-active-label" aria-live="polite">{galleryItem.label}</p></div>
          <span className="gallery-hint">ARROW KEYS / SELECT A VIEW</span>
        </div>

        <div ref={photoScrollerRef} className="product-photo-scroller" role="tablist" aria-label={`${product.name} photos`}>
          {displayGallery.map((item, index) => (
            <button ref={(node) => { thumbnailRefs.current[index] = node; }} className={index === activeImage ? "is-active" : ""} type="button" role="tab" aria-selected={index === activeImage} aria-controls="active-product-image" aria-label={`Show ${item.label.toLowerCase()} view`} onClick={() => setActiveImage(index)} key={`${item.label}-${item.src}`}>
              <span className={`gallery-media mode-${item.mode}`}><img src={item.src} alt="" loading="lazy" /></span>
              <span>{String(index + 1).padStart(2, "0")} / {item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="product-buy-panel">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/shop">SHOP</Link><span>/</span><Link href={`/shop/${product.category}`}>{product.category.toUpperCase()}</Link></nav>
        <p className="eyebrow dark">DROP 001 / {product.badge.toUpperCase()}</p>
        <h1 id="product-title">{product.name}</h1>
        <p className={`product-price ${discounted ? "is-discounted" : ""}`}>
          <span className="current-price">{formatInr(displayPricePaise)}</span>
          {discounted ? <del>{formatInr(displayCompareAtPricePaise!)}</del> : null}
          <span className="tax-note">MRP INCLUSIVE OF TAXES</span>
        </p>
        <p className="product-description">{product.description}</p>

        {product.colors.length ? (
          <div className="product-choice">
            <div className="choice-label"><span>COLOUR</span></div>
            <div className="colour-options" role="radiogroup" aria-label="Select colour">
              {product.colors.map((option) => (
                <button
                  type="button"
                  className={color === option.name ? "is-selected" : ""}
                  role="radio"
                  aria-checked={color === option.name}
                  onClick={() => selectColor(option.name)}
                  key={option.name}
                >
                  <span
                    className="colour-swatch"
                    style={{ "--swatch-color": colorSwatch(option.name, option.swatch) } as CSSProperties}
                    aria-hidden="true"
                  />
                  <span>{option.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="product-choice size-choice">
          <div className="choice-label"><span>SELECT SIZE</span><Link href="/help/size-guide">SIZE GUIDE</Link></div>
          <div className="size-options">{product.sizes.map((productSize) => <button type="button" className={size === productSize ? "is-selected" : ""} aria-pressed={size === productSize} onClick={() => setSize(productSize)} key={productSize}>{productSize}</button>)}</div>
        </div>

        <button
          className="product-add-button"
          type="button"
          disabled={!canAddToCart}
          onClick={() => {
            if (selectedVariant) void cart.addItem(selectedVariant.id, 1);
          }}
        >
          <span>
            {cart.featureStatus === "checking" ||
            cart.availabilityStatus === "checking"
              ? "CHECKING CART"
              : cart.featureStatus === "disabled"
                ? "ORDERS OPENING SOON"
                : cart.availabilityStatus === "error"
                  ? "AVAILABILITY UNAVAILABLE"
                  : cart.busy
                    ? "ADDING..."
                    : selectedVariantAtCartLimit
                      ? "MAXIMUM IN BAG"
                      : selectedVariant?.availableForSale
                        ? "ADD TO BAG"
                        : "CURRENTLY UNAVAILABLE"}
          </span>
          <span>
            {cart.featureStatus === "enabled" &&
            cart.availabilityStatus === "ready" &&
            selectedVariant?.availableForSale
              ? formatInr(selectedVariant.pricePaise)
              : "PREVIEW ONLY"}
          </span>
        </button>
        <div className="product-accordions">
          <details open><summary>PRODUCT DETAILS <span>+</span></summary><ul>{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details>
          <details><summary>MATERIAL &amp; FIT <span>+</span></summary><p>{product.material}. {product.fit}.</p></details>
          <details><summary>CARE <span>+</span></summary><p>{product.care}</p></details>
        </div>
      </div>
    </section>
  );
}
