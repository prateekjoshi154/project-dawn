import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getContentForStorefrontRequest } from "@/lib/admin/preview.server";
import { renderDisplayText } from "@/lib/admin/manual-breaks";

export const metadata: Metadata = {
  title: "Afterlight / Collection 002",
  description: "The kinetic world of DAWN Afterlight, the second collection.",
  alternates: { canonical: "/collections/afterlight" },
};

const movements = [
  { letter: "D", index: "01", title: "DEPARTURE", note: "The city before it fully wakes.", image: "/images/editorial/hero-dawn.webp", position: "center" },
  { letter: "A", index: "02", title: "AMPLITUDE", note: "A signal carried in one continuous line.", image: "/images/editorial/studio-signal.webp", position: "center 28%" },
  { letter: "W", index: "03", title: "WAVELENGTH", note: "Cobalt, ember and an orbit in motion.", image: "/images/editorial/studio-orbit.webp", position: "center 25%" },
  { letter: "N", index: "04", title: "NEW FORM", note: "Geometry reduced until only the rhythm remains.", image: "/images/editorial/studio-form.webp", position: "center 25%" },
];

export default async function AfterlightPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const sections = await getContentForStorefrontRequest("afterlight", query["dawn-preview"] === "1");
  const hero = sections.find((section) => section.sectionType === "hero");
  const editableMovements = sections.filter((section) => section.sectionType === "movement");
  const manifesto = sections.find((section) => section.sectionType === "manifesto");
  const resolvedMovements = movements.map((fallback, index) => {
    const section = editableMovements[index];
    return {
      ...fallback,
      title: section?.title || fallback.title,
      note: section?.body || fallback.note,
      image: section?.image?.url || section?.mobileImage?.url || fallback.image,
      mobileImage: section?.mobileImage?.url,
    };
  });
  return (
    <main className="afterlight-page page-shell">
      <header className="afterlight-hero">
        {hero?.image || hero?.mobileImage ? (
          <picture className="afterlight-hero-media">
            {hero.mobileImage ? <source media="(max-width: 720px)" srcSet={hero.mobileImage.url} /> : null}
            <img src={(hero.image ?? hero.mobileImage)!.url} alt="" fetchPriority="high" />
          </picture>
        ) : null}
        {hero?.image || hero?.mobileImage ? <span className="afterlight-hero-shade" aria-hidden="true" /> : null}
        <div className="afterlight-status"><span>COLLECTION 002</span><span>AFTER DARK / 2026</span></div>
        <div className="afterlight-title" aria-label="DAWN">
          {"DAWN".split("").map((letter, index) => <span style={{ "--letter-index": index } as CSSProperties} key={letter}>{letter}</span>)}
        </div>
        <div className="afterlight-hero-copy"><p>{renderDisplayText(hero?.title || "AFTERLIGHT")}</p><span>{hero?.body || "Four movements for the hours between the last train and the first signal home."}</span></div>
      </header>

      <section className="kinetic-sequence" aria-label="Afterlight collection movements">
        {resolvedMovements.map((movement) => (
          <article className="kinetic-step" key={movement.letter}>
            <div className="kinetic-frame">
              <picture>
                {movement.mobileImage ? <source media="(max-width: 720px)" srcSet={movement.mobileImage} /> : null}
                <img src={movement.image} alt="" style={{ objectPosition: movement.position }} loading="lazy" decoding="async" />
              </picture>
              <span className="kinetic-letter" aria-hidden="true">{movement.letter}</span>
              <div className="kinetic-meta"><span>{movement.index} / 04</span><h2>{renderDisplayText(movement.title)}</h2><p>{movement.note}</p></div>
            </div>
          </article>
        ))}
      </section>

      <section className="afterlight-manifesto" data-reveal>
        <p className="eyebrow">{manifesto?.eyebrow || "COLLECTION NOTE"}</p>
        <h2>{manifesto?.title ? renderDisplayText(manifesto.title) : <>THE LIGHT CHANGES.<br />THE POINT OF VIEW DOESN&apos;T.</>}</h2>
        <div><p>{manifesto?.body || "Afterlight is a DAWN collection built around deep colour, single-line graphics and the visual energy of Indian cities after dark."}</p><p>Expressive evening pieces bring the collection&apos;s line work, colour and rhythm into focus.</p></div>
      </section>

      <section className="afterlight-end">
        <span className="afterlight-end-word" aria-hidden="true">DAWN</span>
        <div data-reveal><p className="eyebrow">RETURN TO THE CURRENT DROP</p><h2>FIRST LIGHT IS AVAILABLE NOW.</h2><Link className="button button-light" href="/shop">SHOP DROP 001</Link></div>
      </section>
    </main>
  );
}
