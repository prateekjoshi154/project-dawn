"use client";

import Link from "next/link";
import type { Product } from "../lib/catalog";
import ProductCard from "./ProductCard";

export default function Storefront({ products }: { products: Product[] }) {
  return (
    <main className="home-page">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <img src="/images/editorial/hero-dawn.webp" alt="Two models wearing original oversized streetwear in a concrete setting" className="hero-image" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">DROP 001 / FIRST LIGHT</p>
          <h1 id="hero-title">ORIGINALS FOR<br />EVERYDAY INDIA.</h1>
          <p className="hero-intro">A real point of view. Heavyweight essentials and original graphics built for the first metro and the last auto home.</p>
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
          <div className="section-side"><p className="section-note">Original first-drop concepts built to test graphics, fit, material weight and the complete DAWN shopping experience.</p><Link className="inline-link" href="/shop">VIEW THE FULL SHOP <span>&#8599;</span></Link></div>
        </div>
        <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
      </section>

      <section className="collection-worlds" aria-labelledby="worlds-title">
        <div className="collection-worlds-heading" data-reveal>
          <div><p className="eyebrow dark">DISCOVER / DAWN WORLDS</p><h2 id="worlds-title">THREE WAYS<br />INTO THE LIGHT.</h2></div>
          <p>Campaign stories, premium studio studies and the next collection—built as complete visual worlds, not isolated products.</p>
        </div>
        <div className="world-grid">
          <Link className="world-card world-card-large" href="/studio" data-reveal>
            <span className="world-image"><img src="/images/editorial/studio-form.webp" alt="Model wearing the cream DAWN Form Study oversized T-shirt" loading="lazy" decoding="async" /></span>
            <span className="world-copy"><span>01 / PREMIUM COLLECTION</span><strong>THE DAWN STUDIO</strong><span>ENTER STUDIO &#8599;</span></span>
          </Link>
          <Link className="world-card" href="/studio#signal-line" data-reveal>
            <span className="world-image"><img src="/images/editorial/studio-signal.webp" alt="Model wearing the charcoal DAWN Signal Line oversized T-shirt" loading="lazy" decoding="async" /></span>
            <span className="world-copy"><span>02 / LINE STUDY</span><strong>SIGNAL LINE</strong><span>VIEW THE STUDY &#8599;</span></span>
          </Link>
          <Link className="world-card" href="/collections/afterlight" data-reveal>
            <span className="world-image"><img src="/images/editorial/studio-orbit.webp" alt="Model wearing the cobalt DAWN Orbit oversized T-shirt" loading="lazy" decoding="async" /></span>
            <span className="world-copy"><span>03 / COLLECTION 002</span><strong>AFTERLIGHT</strong><span>ENTER THE WORLD &#8599;</span></span>
          </Link>
        </div>
      </section>

      <section className="home-takeover" aria-label="The DAWN design process">
        <div className="takeover-visual" aria-hidden="true">
          <img src="/images/editorial/hero-dawn.webp" alt="" loading="lazy" decoding="async" />
          <span className="takeover-shade" />
          <span className="takeover-word">DAWN</span>
        </div>
        <div className="takeover-chapters">
          <article data-reveal>
            <p>01 / THE GARMENT</p>
            <h2>WEIGHT YOU CAN FEEL.</h2>
            <span>240 GSM compact cotton, dropped shoulders and an oversized shape designed to hold its line through everyday wear.</span>
          </article>
          <article data-reveal>
            <p>02 / THE IMAGE</p>
            <h2>GRAPHICS WITH A POINT OF VIEW.</h2>
            <span>Photography, line work and visual systems developed as original DAWN studies—not borrowed moods or anonymous decoration.</span>
          </article>
          <article data-reveal>
            <p>03 / THE NEXT CHAPTER</p>
            <h2>ONE SYSTEM.<br />NEW ATMOSPHERES.</h2>
            <span>Each collection can change colour, pace and attitude while the experience remains unmistakably DAWN.</span>
            <div className="takeover-links"><Link className="button button-light" href="/studio">ENTER STUDIO</Link><Link className="button button-ghost-light" href="/collections/afterlight">VIEW AFTERLIGHT</Link></div>
          </article>
        </div>
      </section>

      <section className="afterlight-teaser" aria-labelledby="afterlight-teaser-title">
        <div className="afterlight-teaser-letters" aria-hidden="true"><span>D</span><span>A</span><span>W</span><span>N</span></div>
        <div className="afterlight-teaser-copy" data-reveal>
          <p className="eyebrow">COLLECTION 002 / DIGITAL PREVIEW</p>
          <h2 id="afterlight-teaser-title">AFTERLIGHT</h2>
          <p>Four letters. Four visual movements. A new DAWN collection told as a full-screen kinetic sequence.</p>
          <Link className="button button-ghost-light" href="/collections/afterlight">EXPERIENCE THE COLLECTION</Link>
        </div>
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
