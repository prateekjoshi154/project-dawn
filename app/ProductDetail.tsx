"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { useCart } from "./cart-context";

export default function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : product.sizes[0]);
  const [activeImage, setActiveImage] = useState(0);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const photoScrollerRef = useRef<HTMLDivElement | null>(null);
  const galleryItem = product.gallery[activeImage];
  const baseSelectedVariant = product.shopify?.variants.find(
    (variant) => (variant.size ?? "").toUpperCase() === size.toUpperCase(),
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
    setActiveImage((current) => (current + direction + product.gallery.length) % product.gallery.length);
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

  return (
    <section className="product-detail" aria-labelledby="product-title">
      <div className={`product-gallery product-gallery-${product.category}`}>
        <div className="product-gallery-main" tabIndex={0} role="group" aria-label={`${product.name} image gallery`} onKeyDown={handleGalleryKeyDown}>
          <div id="active-product-image" className={`gallery-media mode-${galleryItem.mode}`} key={`${galleryItem.src}-${galleryItem.label}`}>
            <img src={galleryItem.src} alt={galleryItem.alt} fetchPriority={activeImage === 0 ? "high" : "auto"} />
          </div>
          <span className="product-badge">{product.badge}</span>
          <span className="gallery-count" aria-hidden="true">{String(activeImage + 1).padStart(2, "0")} / {String(product.gallery.length).padStart(2, "0")}</span>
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
          {product.gallery.map((item, index) => (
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
        <p className="product-price">{formatInr(product.pricePaise)} <span>MRP INCLUSIVE OF TAXES</span></p>
        <p className="product-description">{product.description}</p>

        <div className="product-choice">
          <div className="choice-label"><span>COLOUR</span><strong>{product.color}</strong></div>
          <div className="colour-chip" aria-label={product.color} />
        </div>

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
        <p className="delivery-note">
          {cart.featureStatus === "enabled"
            ? "Secure checkout is handled by Shopify."
            : "Browse the first drop now / Cart and secure Shopify checkout are coming soon."}
        </p>

        <div className="product-accordions">
          <details open><summary>PRODUCT DETAILS <span>+</span></summary><ul>{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details>
          <details><summary>MATERIAL &amp; FIT <span>+</span></summary><p>{product.material}. {product.fit}.</p></details>
          <details><summary>CARE <span>+</span></summary><p>{product.care}</p></details>
          <details><summary>DELIVERY &amp; RETURNS <span>+</span></summary><p>Final Pan-India delivery timings and the launch return policy will be published before ordering opens.</p></details>
        </div>
      </div>
    </section>
  );
}
