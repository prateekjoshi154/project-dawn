import type { Metadata } from "next";
import Link from "next/link";
import { getContentForStorefrontRequest } from "@/lib/admin/preview.server";
import { renderDisplayText } from "@/lib/admin/manual-breaks";

export const metadata: Metadata = { title: "Our Story", description: "The manifesto and design principles behind DAWN.", alternates: { canonical: "/story" } };

export default async function StoryPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const sections = await getContentForStorefrontRequest("story", query["dawn-preview"] === "1");
  const hero = sections.find((section) => section.sectionType === "hero");
  const heroImage = hero?.image ?? hero?.mobileImage;
  return (
    <main className="story-page page-shell">
      <header className={`editorial-hero ${heroImage ? "has-admin-image" : ""}`}>
        {heroImage ? (
          <picture className="editorial-hero-media">
            {hero?.mobileImage ? <source media="(max-width: 720px)" srcSet={hero.mobileImage.url} /> : null}
            <img src={heroImage.url} alt={hero?.altText || heroImage.altText || ""} fetchPriority="high" />
          </picture>
        ) : null}
        {heroImage ? <span className="editorial-hero-shade" aria-hidden="true" /> : null}
        <p className="eyebrow">{hero?.eyebrow || "DAWN MANIFESTO"}</p>
        <h1>{hero?.title ? renderDisplayText(hero.title) : <>A QUIET SYSTEM<br />FOR LOUD IDEAS.</>}</h1>
        <p>{hero?.body || "DAWN is an India-first clothing studio built around original design, honest product information and an experience that respects attention."}</p>
      </header>

      <section className="editorial-statement" data-reveal>
        <span>01 / POSITION</span>
        <h2>NOT ANOTHER LOGO ON A BLANK T-SHIRT.</h2>
        <p>The ambition is to make clothes with recognisable authorship: graphics, cuts, materials and campaign worlds that belong together. The storefront remains restrained so every future drop can change the atmosphere without breaking the system.</p>
      </section>

      <section className="territory-section" data-reveal>
        <div className="territory-intro"><p className="eyebrow dark">HOW DAWN MOVES</p><h2>THREE CREATIVE FREQUENCIES.</h2><p>The name and core system stay fixed. Each collection can move through a different creative frequency without losing the DAWN point of view.</p></div>
        <div className="territory-grid">
          <article><span>01</span><h3>Raw Indian streetwear</h3><p>Underground, graphic and direct.</p></article>
          <article><span>02</span><h3>Modern Indian minimalism</h3><p>Architectural, refined and quietly premium.</p></article>
          <article><span>03</span><h3>Youth culture / pop</h3><p>Energetic, playful and internet-aware.</p></article>
        </div>
      </section>

      <section className="principles-section" id="security" data-reveal>
        <div><p className="eyebrow">02 / SYSTEM</p><h2>TRUST IS PART OF THE DESIGN.</h2></div>
        <div className="principles-list">
          <article><span>01</span><h3>Server-owned truth</h3><p>Prices, inventory and order totals are checked behind the storefront, never trusted from the browser.</p></article>
          <article><span>02</span><h3>Payment isolation</h3><p>Payment secrets stay server-side; sensitive payment entry will be hosted or tokenised by the selected gateway.</p></article>
          <article id="service"><span>03</span><h3>Clear service</h3><p>Shipping, tracking, fit and returns should be visible and written in plain language.</p></article>
        </div>
      </section>

      <section className="story-cta" data-reveal><p className="eyebrow">EXPLORE THE DROP</p><h2>THE IDEA BECOMES REAL IN THE PRODUCT.</h2><Link className="button button-light" href="/shop">SHOP DROP 001</Link></section>
    </main>
  );
}
