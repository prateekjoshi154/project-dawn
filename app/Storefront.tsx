"use client";

import Link from "next/link";
import type { Product } from "../lib/catalog";
import {
  decodeHomeShowcaseSortOrder,
  HOME_SHOWCASE_TYPE,
  type DawnContentSection,
  type HomeShowcasePlacement,
} from "../lib/admin/content-model";
import ProductCard from "./ProductCard";

const defaultWorlds = [
  { eyebrow: "01 / PREMIUM COLLECTION", title: "THE DAWN STUDIO", body: "ENTER STUDIO ↗", image: "/images/editorial/studio-form.webp", alt: "Model wearing the cream DAWN Form Study oversized T-shirt", url: "/studio" },
  { eyebrow: "02 / LINE STUDY", title: "SIGNAL LINE", body: "VIEW THE STUDY ↗", image: "/images/editorial/studio-signal.webp", alt: "Model wearing the charcoal DAWN Signal Line oversized T-shirt", url: "/studio#signal-line" },
  { eyebrow: "03 / COLLECTION 002", title: "AFTERLIGHT", body: "ENTER THE WORLD ↗", image: "/images/editorial/studio-orbit.webp", alt: "Model wearing the cobalt DAWN Orbit oversized T-shirt", url: "/collections/afterlight" },
];

export default function Storefront({
  products,
  sections,
}: {
  products: Product[];
  sections: DawnContentSection[];
}) {
  const hero = sections.find((section) => section.sectionType === "hero");
  const manifesto = sections.find((section) => section.sectionType === "manifesto");
  const worldSections = sections.filter((section) => section.sectionType === "world_card");
  const takeover = sections.find((section) => section.sectionType === "takeover");
  const promo = sections.find((section) => section.sectionType === "promo");
  const showcaseSections = sections
    .filter((section) => section.sectionType === HOME_SHOWCASE_TYPE)
    .sort((left, right) => left.sortOrder - right.sortOrder);
  const showcasesAt = (placement: HomeShowcasePlacement) => showcaseSections.filter(
    (section) => decodeHomeShowcaseSortOrder(section.sortOrder).placement === placement,
  );
  const worlds = defaultWorlds.map((fallback, index) => {
    const section = worldSections[index];
    return section ? {
      eyebrow: section.eyebrow || fallback.eyebrow,
      title: section.title || fallback.title,
      body: section.body || section.ctaLabel || fallback.body,
      image: section.image?.url || fallback.image,
      alt: section.altText || section.image?.altText || fallback.alt,
      url: section.ctaUrl || fallback.url,
    } : fallback;
  });
  return (
    <main className="home-page">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <picture>
          {hero?.mobileImage ? <source media="(max-width: 720px)" srcSet={hero.mobileImage.url} /> : null}
          <img src={hero?.image?.url || "/images/editorial/hero-dawn.webp"} alt={hero?.altText || hero?.image?.altText || "Two models wearing original oversized streetwear in a concrete setting"} className="hero-image" fetchPriority="high" />
        </picture>
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">{hero?.eyebrow || "DROP 001 / FIRST LIGHT"}</p>
          <h1 id="hero-title">{hero?.title || <>ORIGINALS FOR<br />EVERYDAY INDIA.</>}</h1>
          <p className="hero-intro">{hero?.body || "A real point of view. Heavyweight essentials and original graphics built for the first metro and the last auto home."}</p>
          <div className="hero-actions">
            <Link className="button button-light" href={hero?.ctaUrl || "/shop"}>{hero?.ctaLabel || "SHOP THE DROP"}</Link>
            <Link className="button button-ghost-light" href="/story">EXPLORE THE IDEA</Link>
          </div>
        </div>
        <div className="scroll-orbit" aria-hidden="true"><span>SCROLL / DISCOVER / SCROLL /</span></div>
      </section>

      <HomeShowcaseCards sections={showcasesAt("after_hero")} />

      <section className="manifesto-strip" data-reveal>
        {(manifesto?.body ? manifesto.body.split(/\r?\n/).filter(Boolean) : ["NOT MERCH.", "NOT MASS PRODUCED ENERGY.", "JUST GOOD CLOTHES WITH SOMETHING TO SAY."]).map((line) => <p key={line}>{line}</p>)}
      </section>

      <div className="motion-marquee" aria-hidden="true">
        <div className="motion-marquee-track">
          <span>HEAVYWEIGHT / ORIGINAL / INDIA-FIRST / DROP 001 / </span>
          <span>HEAVYWEIGHT / ORIGINAL / INDIA-FIRST / DROP 001 / </span>
        </div>
      </div>

      <HomeShowcaseCards sections={showcasesAt("before_products")} />

      <section className="shop-section" id="shop" aria-labelledby="shop-title">
        <div className="section-heading" data-reveal>
          <div><p className="eyebrow dark">CURRENT CAPSULE / {String(products.length).padStart(2, "0")} PIECES</p><h2 id="shop-title">DROP 001 / FIRST LIGHT</h2></div>
          <div className="section-side"><p className="section-note">Original first-drop concepts built to test graphics, fit, material weight and the complete DAWN shopping experience.</p><Link className="inline-link" href="/shop">VIEW THE FULL SHOP <span>&#8599;</span></Link></div>
        </div>
        <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
      </section>

      <HomeShowcaseCards sections={showcasesAt("after_products")} />

      <section className="collection-worlds" aria-labelledby="worlds-title">
        <div className="collection-worlds-heading" data-reveal>
          <div><p className="eyebrow dark">DISCOVER / DAWN WORLDS</p><h2 id="worlds-title">THREE WAYS<br />INTO THE LIGHT.</h2></div>
          <p>Campaign stories, premium studio studies and the next collection—built as complete visual worlds, not isolated products.</p>
        </div>
        <div className="world-grid">
          {worlds.map((world, index) => (
            <Link className="world-card" href={world.url} data-reveal key={`${world.title}-${index}`}>
              <span className="world-image"><img src={world.image} alt={world.alt} loading="lazy" decoding="async" /></span>
              <span className="world-copy"><span>{world.eyebrow}</span><strong>{world.title}</strong><span>{world.body}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <HomeShowcaseCards sections={showcasesAt("after_worlds")} />

      <section className="home-takeover" aria-label="The DAWN design process">
        <div className="takeover-visual" aria-hidden="true">
          <img src={takeover?.image?.url || "/images/editorial/hero-dawn.webp"} alt="" loading="lazy" decoding="async" />
          <span className="takeover-shade" />
          <span className="takeover-word">DAWN</span>
        </div>
        <div className="takeover-chapters">
          <article data-reveal>
            <p>01 / THE GARMENT</p>
            <h2>WEIGHT YOU CAN FEEL.</h2>
            <span>230 GSM compact cotton, dropped shoulders and an oversized shape designed to hold its line through everyday wear.</span>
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
          <article className="takeover-story" id="story" data-reveal>
            <p>04 / WHY THIS EXISTS</p>
            <h2>THE SYSTEM STAYS QUIET.<br />THE DROP GETS TO SPEAK.</h2>
            <span>DAWN is an India-first clothing studio. The framework stays deliberately editorial and restrained, so every collection can bring its own colour, image language and attitude.</span>
            <div className="takeover-proof-grid">
              <div><strong>240–420</strong><span>GSM-led material clarity</span></div>
              <div><strong>6</strong><span>Inclusive launch sizes planned</span></div>
              <div><strong>100%</strong><span>Original design direction</span></div>
            </div>
            <Link className="inline-link inverse" href="/story">READ THE DAWN MANIFESTO <span>&#8599;</span></Link>
          </article>
        </div>
      </section>

      <HomeShowcaseCards sections={showcasesAt("before_afterlight")} />

      <section className={`afterlight-teaser ${promo?.image || promo?.mobileImage ? "has-admin-image" : ""}`} aria-labelledby="afterlight-teaser-title">
        {promo?.image || promo?.mobileImage ? (
          <picture className="afterlight-teaser-media">
            {promo.mobileImage ? <source media="(max-width: 720px)" srcSet={promo.mobileImage.url} /> : null}
            <img src={(promo.image ?? promo.mobileImage)!.url} alt="" loading="lazy" decoding="async" />
          </picture>
        ) : null}
        {promo?.image || promo?.mobileImage ? <span className="afterlight-teaser-shade" aria-hidden="true" /> : null}
        <div className="afterlight-teaser-letters" aria-hidden="true"><span>D</span><span>A</span><span>W</span><span>N</span></div>
        <div className="afterlight-teaser-copy" data-reveal>
          <p className="eyebrow">{promo?.eyebrow || "COLLECTION 002 / DIGITAL PREVIEW"}</p>
          <h2 id="afterlight-teaser-title">{promo?.title || "AFTERLIGHT"}</h2>
          <p>{promo?.body || "Four letters. Four visual movements. A new DAWN collection told as a full-screen kinetic sequence."}</p>
          <Link className="button button-ghost-light" href={promo?.ctaUrl || "/collections/afterlight"}>{promo?.ctaLabel || "EXPERIENCE THE COLLECTION"}</Link>
        </div>
      </section>

      <HomeShowcaseCards sections={showcasesAt("after_afterlight")} />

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

function HomeShowcaseCards({ sections }: { sections: DawnContentSection[] }) {
  if (!sections.length) return null;
  return (
    <section className="home-showcases" aria-label="Featured DAWN collections">
      {sections.map((section) => {
        const image = section.image ?? section.mobileImage;
        const content = (
          <>
            {image ? (
              <picture className="home-showcase-media">
                {section.mobileImage ? <source media="(max-width: 720px)" srcSet={section.mobileImage.url} /> : null}
                <img src={image.url} alt={section.altText || image.altText || section.title} loading="lazy" decoding="async" />
              </picture>
            ) : null}
            {image ? <span className="home-showcase-shade" aria-hidden="true" /> : null}
            <span className="home-showcase-copy" data-reveal>
              {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
              <strong>{section.title}</strong>
              {section.body ? <span>{section.body}</span> : null}
              {section.ctaLabel ? <span className="button button-ghost-light">{section.ctaLabel}</span> : null}
            </span>
          </>
        );
        return section.ctaUrl ? (
          <Link className={`home-showcase-card ${image ? "has-image" : ""}`} href={section.ctaUrl} key={section.id}>{content}</Link>
        ) : (
          <article className={`home-showcase-card ${image ? "has-image" : ""}`} key={section.id}>{content}</article>
        );
      })}
    </section>
  );
}
