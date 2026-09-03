import type { Metadata } from "next";
import Link from "next/link";
import { tShirtDepartment } from "@/lib/brand-structure";

export const metadata: Metadata = {
  title: "Idea behind DAWN",
  description: "Pehli roshni. Why DAWN exists and how Original, Afterlight and Studio sit inside one oversized T-shirt.",
  alternates: { canonical: "/idea" },
};

export default function IdeaPage() {
  const tees = tShirtDepartment();
  return (
    <main className="idea-page">
      <header className="idea-hero">
        <picture className="idea-hero-media">
          <img src="/images/editorial/hero-dawn.webp" alt="First light over an Indian city" fetchPriority="high" />
        </picture>
        <span className="idea-hero-shade" aria-hidden="true" />
        <svg className="idea-hero-sun" viewBox="0 0 360 95" aria-hidden="true">
          <path d="M125 61a55 55 0 0 1 110 0" fill="#FA1A10" />
          <path d="M15 78c53-10 108-15 165-15s112 5 165 15" fill="none" stroke="#FA1A10" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="idea-devanagari" aria-hidden="true">सवेरा</p>
        <p className="idea-wordmark">DAWN</p>
        <h1>Pehli roshni.</h1>
        <p>Asli graphic. 240 GSM oversized. Savera se raat tak.</p>
        <Link className="button button-light" href="/shop/t-shirts">SHOP T-SHIRTS</Link>
      </header>

      <section className="idea-why" data-reveal data-revealed="true">
        <p className="eyebrow">KYUN / WHY</p>
        <h2>Blank tee is imported thinking.</h2>
        <p>
          India already has a morning. DAWN puts that hour on a garment you keep. One house cut. Pictures that are ours — original, raat, studio — not a logo parked on white cotton.
        </p>
      </section>

      <section className="idea-frequencies" aria-label="T-shirt lines">
        {tees.lines.map((line) => (
          <article className={`idea-frequency is-${line.id}`} key={line.id}>
            <img src={line.shop?.image} alt={line.shop?.alt || line.name} />
            <span className="idea-frequency-shade" aria-hidden="true" />
            <p className="idea-frequency-mark" aria-hidden="true">{line.mark}</p>
            <div className="idea-frequency-copy">
              <p className="eyebrow">{line.shop?.eyebrow || line.name}</p>
              <h2>{line.shop?.title || line.name}</h2>
              <p>{line.summary}</p>
              {line.href ? <Link className="button button-light" href={line.href}>SHOP {line.name.toUpperCase()}</Link> : null}
            </div>
          </article>
        ))}
      </section>

      <section className="idea-next" data-reveal data-revealed="true">
        <p className="eyebrow">AGLA LAYER</p>
        <h2>Hoodies upcoming.</h2>
        <p>Same oversized attitude. Zyada warmth. Jab aayega, uske apne lines honge.</p>
        <Link className="button button-light" href="/shop/hoodies">SEE HOODIES</Link>
      </section>
    </main>
  );
}
