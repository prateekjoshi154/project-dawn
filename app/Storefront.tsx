"use client";

import Link from "next/link";
import type { Product } from "../lib/catalog";
import ProductCard from "./ProductCard";

export default function Storefront({ products }: { products: Product[] }) {
  return (
    <main className="home-page">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <img src="/images/hero-dawn01.png" alt="Two models wearing original oversized streetwear in a concrete setting" className="hero-image" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">DROP 001 / FIRST LIGHT</p>
          <h1 id="hero-title">ORIGINALS FOR<br />EVERYDAY INDIA.</h1>
          <p className="hero-intro">Temporary name. Real point of view. Heavyweight essentials and original graphics built for the first metro and the last auto home.</p>
          <div className="hero-actions">
            <Link className="button button-light" href="/shop">SHOP THE DROP</Link>
            <Link className="button button-ghost-light" href="/story">EXPLORE THE IDEA</Link>
          </div>
        </div>
        <div className="scroll-orbit" aria-hidden="true"><span>SCROLL / DISCOVER / SCROLL /</span></div>
      </section>

      <section className="manifesto-strip" data-reveal>
        <p>NOT MERCH.</p>
        <p>NOT MASS PRODUCED ENERGY.</p>
        <p>JUST GOOD CLOTHES WITH SOMETHING TO SAY.</p>
      </section>

      <div className="motion-marquee" aria-hidden="true">
        <div className="motion-marquee-track">
          <span>HEAVYWEIGHT / ORIGINAL / INDIA-FIRST / DROP 001 / </span>
          <span>HEAVYWEIGHT / ORIGINAL / INDIA-FIRST / DROP 001 / </span>
        </div>
      </div>

      <section className="shop-section" id="shop" aria-labelledby="shop-title">
        <div className="section-heading" data-reveal>
          <div><p className="eyebrow dark">CURRENT CAPSULE / {String(products.length).padStart(2, "0")} PIECES</p><h2 id="shop-title">DROP 001 / FIRST LIGHT</h2></div>
          <div className="section-side"><p className="section-note">Original placeholder concepts. Every product, print, price and name can be replaced later.</p><Link className="inline-link" href="/shop">VIEW THE FULL SHOP <span>&#8599;</span></Link></div>
        </div>
        <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
      </section>

      <section className="story-section" id="story">
        <div className="story-index" data-reveal><span>01</span><span>WHY THIS EXISTS</span></div>
        <div className="story-copy" data-reveal>
          <h2>THE SYSTEM STAYS QUIET.<br />THE DROP GETS TO SPEAK.</h2>
          <div><p>DAWN is an India-first clothing studio. The shell is deliberately editorial and monochrome, so each future collection can bring its own colour, image language and attitude.</p><Link className="inline-link inverse" href="/story">READ THE WORKING MANIFESTO <span>&#8599;</span></Link></div>
        </div>
        <div className="quality-grid" data-reveal>
          <article><span>240-420</span><p>GSM-led material clarity</p></article>
          <article><span>6</span><p>Inclusive launch sizes planned</p></article>
          <article><span>100%</span><p>Original design direction</p></article>
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-title">
        <div className="trust-title" data-reveal><p className="eyebrow dark">BUILT FOR PAN-INDIA CONFIDENCE</p><h2 id="trust-title">THE BORING DETAILS<br />SHOULD FEEL EXCELLENT.</h2></div>
        <div className="trust-list" data-reveal>
          <article><span>01</span><div><h3>Secure payments</h3><p>Gateway-hosted payment fields, verified webhooks and no card data stored by us.</p></div></article>
          <article><span>02</span><div><h3>Clear fit information</h3><p>Garment measurements, model details and fit notes before every purchase.</p></div></article>
          <article><span>03</span><div><h3>Trackable delivery</h3><p>Serviceability, delivery expectations and order events visible from checkout onward.</p></div></article>
          <article><span>04</span><div><h3>Human returns</h3><p>Simple, explicit policies with a seven-day launch baseline and support that responds.</p></div></article>
        </div>
      </section>

      <section className="signup" data-reveal>
        <p className="eyebrow">THE NEXT DROP ARRIVES QUIETLY</p><h2>GET THE SIGNAL.</h2>
        <form onSubmit={(event) => event.preventDefault()}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" placeholder="EMAIL ADDRESS" autoComplete="email" /><button type="submit">JOIN THE LIST</button></form>
        <p className="consent">Prototype only - no address is currently stored. Consent and unsubscribe controls will be added with the real email provider.</p>
      </section>
    </main>
  );
}
