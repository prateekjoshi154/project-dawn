"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { productColorSwatch } from "../lib/product-color";
import { useCart } from "./cart-context";
import OfferCards from "./OfferCards";
import SizeGuideModal from "./SizeGuideModal";

export default function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : (product.sizes[0] ?? ""));
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [activeImage, setActiveImage] = useState(0);
  const [urlCopied, setUrlCopied] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [buyDock, setBuyDock] = useState(false);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const photoScrollerRef = useRef<HTMLDivElement | null>(null);
  const displayGallery = product.colorGalleries[color] ?? product.gallery;
  const galleryItem = displayGallery[activeImage] ?? displayGallery[0];
  const baseSelectedVariant = product.shopify?.variants.find(
    (variant) =>
      (!size || (variant.size ?? "").toUpperCase() === size.toUpperCase()) &&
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

  useEffect(() => {
    if (!urlCopied) return;
    const timer = window.setTimeout(() => setUrlCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [urlCopied]);

  async function copyProductUrl() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setUrlCopied(true);
  }

  useEffect(() => {
    const button = addButtonRef.current;
    if (!button || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setBuyDock(!entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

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
        <p className="eyebrow dark">{product.subtitle}</p>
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
                    style={{ "--swatch-color": productColorSwatch(option.name, option.swatch) } as CSSProperties}
                    aria-hidden="true"
                  />
                  <span>{option.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {product.sizes.length ? (
          <div className="product-choice size-choice">
            <div className="choice-label"><span>SELECT SIZE</span><SizeGuideModal /></div>
            <div className="size-options">{product.sizes.map((productSize) => <button type="button" className={size === productSize ? "is-selected" : ""} aria-pressed={size === productSize} onClick={() => setSize(productSize)} key={productSize}>{productSize}</button>)}</div>
          </div>
        ) : null}

        <button
          ref={addButtonRef}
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
        <button
          type="button"
          className={`product-share-button${urlCopied ? " is-copied" : ""}`}
          aria-label={urlCopied ? "Product link copied" : "Copy product link"}
          onClick={() => void copyProductUrl()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L11 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M14 11a5 5 0 0 0-7.07 0L4.81 13.12a5 5 0 0 0 7.07 7.07L13 19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span>{urlCopied ? "LINK COPIED" : "COPY PRODUCT LINK"}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {urlCopied ? "Product URL copied to clipboard." : ""}
        </span>
        <OfferCards
          offers={cart.offers}
          mode="product"
          appliedCodes={cart.cart?.appliedCodes ?? []}
          appliedDiscounts={cart.cart?.discounts ?? []}
        />
        <div className="product-accordions">
          <details open>
            <summary>PRODUCT DETAILS <span aria-hidden="true">+</span></summary>
            <ul className="product-spec-list">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </details>
          <details>
            <summary>MATERIAL &amp; FIT <span aria-hidden="true">+</span></summary>
            <div className="product-spec-blocks">
              <div>
                <p className="product-spec-label">FABRIC</p>
                <p>{product.material}</p>
              </div>
              <div>
                <p className="product-spec-label">FIT</p>
                <p>{product.fit}</p>
              </div>
            </div>
          </details>
          <details>
            <summary>CARE <span aria-hidden="true">+</span></summary>
            <ul className="product-spec-list">
              {product.care
                .split(/(?<=\.)\s+/)
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </details>
        </div>
      </div>
      <div className={`product-buy-dock ${buyDock ? "is-on" : ""}`}>
        <div>
          <strong>{product.name}</strong>
          <span>{formatInr(displayPricePaise)}</span>
        </div>
        <button
          type="button"
          disabled={!canAddToCart}
          onClick={() => {
            if (selectedVariant) void cart.addItem(selectedVariant.id, 1);
          }}
        >
          {canAddToCart ? "ADD TO BAG" : "UNAVAILABLE"}
        </button>
      </div>
    </section>
  );
}
