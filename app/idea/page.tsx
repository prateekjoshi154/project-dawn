import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { tShirtDepartment } from "@/lib/brand-structure";

export const metadata: Metadata = {
  title: "Idea behind DAWN",
  description:
    "A quiet system for loud ideas. Why DAWN exists and how Original, Afterlight and Studio sit inside one oversized T-shirt.",
  alternates: { canonical: "/idea" },
};

const creativeFrequencies = [
  {
    id: "01",
    title: "Raw Indian streetwear",
    body: "Underground, graphic and direct.",
  },
  {
    id: "02",
    title: "Modern Indian minimalism",
    body: "Architectural, refined and quietly premium.",
  },
  {
    id: "03",
    title: "Youth culture / pop",
    body: "Energetic, playful and internet-aware.",
  },
] as const;

export default function IdeaPage() {
  const tees = tShirtDepartment();
  return (
    <main className="idea-page">
      <header className="idea-hero">
        <picture className="idea-hero-media">
          <img src="/images/editorial/hero-dawn.webp" alt="First light over an Indian city" fetchPriority="high" />
        </picture>
        <span className="idea-hero-shade" aria-hidden="true" />
        <span className="idea-hero-grain" aria-hidden="true" />
        <svg className="idea-hero-sun" viewBox="0 0 360 95" aria-hidden="true">
          <path d="M125 61a55 55 0 0 1 110 0" fill="#FA1A10" />
          <path d="M15 78c53-10 108-15 165-15s112 5 165 15" fill="none" stroke="#FA1A10" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="idea-devanagari" aria-hidden="true">सवेरा</p>
        <div className="idea-hero-copy">
          <p className="eyebrow idea-hero-eyebrow">IDEA BEHIND DAWN</p>
          <p className="idea-wordmark">DAWN</p>
          <h1>A quiet system for loud ideas.</h1>
          <p className="idea-hero-lead">
            India-first clothing studio. Original design, honest product information,
            and an experience that respects attention — from pehli roshni to late night.
          </p>
          <Link className="button button-light" href="/shop/t-shirts">SHOP T-SHIRTS</Link>
        </div>
      </header>

      <section className="idea-why" data-reveal>
        <span>01 / POSITION</span>
        <h2>Not another logo on a blank T-shirt.</h2>
        <p>
          The ambition is to make clothes with recognisable authorship: graphics, cuts,
          materials and campaign worlds that belong together. India already has a morning —
          DAWN puts that hour on a garment you keep, not imported blank-cotton thinking.
        </p>
      </section>

      <section className="idea-move" data-reveal aria-label="How DAWN moves">
        <div className="idea-move-intro">
          <p className="eyebrow">HOW DAWN MOVES</p>
          <h2>Three creative frequencies.</h2>
          <p>
            The name and core system stay fixed. Each collection can move through a
            different creative frequency without losing the DAWN point of view.
          </p>
        </div>
        <div className="idea-move-grid">
          {creativeFrequencies.map((move, index) => (
            <article key={move.id} style={{ "--delay": `${index * 90}ms` } as CSSProperties}>
              <span>{move.id}</span>
              <h3>{move.title}</h3>
              <p>{move.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="idea-frequencies" aria-label="T-shirt lines">
        <div className="idea-frequencies-intro" data-reveal>
          <p className="eyebrow">WHERE IT LANDS</p>
          <h2>Original. Afterlight. Studio.</h2>
          <p>Three lines inside one oversized T-shirt — the frequencies become product.</p>
        </div>
        {tees.lines.map((line, index) => (
          <article
            className={`idea-frequency is-${line.id}${index % 2 === 1 ? " is-flip" : ""}`}
            data-reveal
            key={line.id}
          >
            <div className="idea-frequency-media">
              <img src={line.shop?.image} alt={line.shop?.alt || line.name} />
            </div>
            <span className="idea-frequency-shade" aria-hidden="true" />
            {line.mark ? (
              <p className="idea-frequency-mark" aria-hidden="true">{line.mark}</p>
            ) : null}
            <div className="idea-frequency-copy">
              <p className="eyebrow">{line.shop?.eyebrow || line.name}</p>
              <h2>{line.shop?.title || line.name}</h2>
              <p>{line.summary}</p>
              {line.href ? (
                <Link className="button button-light" href={line.href}>
                  SHOP {line.name.toUpperCase()}
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      <section className="idea-cta" data-reveal>
        <p className="eyebrow">EXPLORE THE WORKING DROP</p>
        <h2>The idea becomes real in the product.</h2>
        <div className="idea-cta-actions">
          <Link className="button button-light" href="/shop/t-shirts">SHOP T-SHIRTS</Link>
          <Link className="button button-ghost-light" href="/shop/hoodies">SEE HOODIES</Link>
        </div>
      </section>
    </main>
  );
}
