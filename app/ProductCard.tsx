"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import type { Product } from "../lib/catalog";
import { formatInr } from "../lib/catalog";
import { useCart } from "./CommerceShell";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart } = useCart();
  return (
    <article className="product-card" data-reveal style={{ "--delay": `${index * 70}ms` } as CSSProperties}>
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img className={product.cardImageMode ? `product-card-image is-${product.cardImageMode}` : "product-card-image"} src={product.image} alt={`${product.name} in ${product.color}`} loading="lazy" />
          <span className="product-view">VIEW PIECE <span aria-hidden="true">&#8599;</span></span>
        </Link>
        <span className="product-badge">{product.badge}</span>
        <button type="button" className="quick-add" onClick={() => addToCart(product)}>QUICK ADD / M</button>
      </div>
      <div className="product-info">
        <Link href={`/products/${product.slug}`}>
          <h3>{product.name}</h3>
          <p>{product.subtitle}</p>
          <p>{product.color}</p>
        </Link>
        <p className="price">{formatInr(product.pricePaise)}</p>
      </div>
    </article>
  );
}
