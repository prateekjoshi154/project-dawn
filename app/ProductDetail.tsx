"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { useCart } from "./CommerceShell";

export default function ProductDetail({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : product.sizes[0]);
  const { addToCart } = useCart();

  return (
    <section className="product-detail" aria-labelledby="product-title">
      <div className="product-gallery">
        <div className="product-hero-image"><img src={product.image} alt={`${product.name} in ${product.color}`} fetchPriority="high" /><span className="product-badge">{product.badge}</span></div>
        <div className="product-detail-crop" data-reveal><img src={product.image} alt={`Artwork detail on ${product.name}`} loading="lazy" /></div>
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

        <button className="product-add-button" type="button" onClick={() => addToCart(product, size)}><span>ADD TO BAG</span><span>{formatInr(product.pricePaise)}</span></button>
        <p className="delivery-note">Free shipping above &#8377;1,499 / COD eligibility checked by PIN code at checkout.</p>

        <div className="product-accordions">
          <details open><summary>PRODUCT DETAILS <span>+</span></summary><ul>{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details>
          <details><summary>MATERIAL &amp; FIT <span>+</span></summary><p>{product.material}. {product.fit}.</p></details>
          <details><summary>CARE <span>+</span></summary><p>{product.care}</p></details>
          <details><summary>DELIVERY &amp; RETURNS <span>+</span></summary><p>Prototype policy: trackable Pan-India delivery and a clear seven-day return window. Final timings will depend on the fulfilment partner and serviceable PIN code.</p></details>
        </div>
      </div>
    </section>
  );
}
