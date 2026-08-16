import type { Metadata } from "next";
import Link from "next/link";
import { getContentForStorefrontRequest } from "@/lib/admin/preview.server";

export const metadata: Metadata = {
  title: "DAWN Studio",
  description: "Premium DAWN clothing studies exploring form, line, colour and heavyweight material.",
  alternates: { canonical: "/studio" },
};

const studioLooks = [
  {
    id: "form-study",
    index: "01",
    title: "FORM STUDY",
    note: "Cream / compact cotton / architectural graphic",
    image: "/images/editorial/studio-form.webp",
    alt: "Model wearing the cream DAWN Form Study oversized T-shirt",
  },
  {
    id: "orbit-study",
    index: "02",
    title: "ORBIT STUDY",
    note: "Cobalt / compact cotton / two-colour signal print",
    image: "/images/editorial/studio-orbit.webp",
    alt: "Model wearing the cobalt DAWN Orbit Study oversized T-shirt",
  },
  {
    id: "signal-line",
    index: "03",
    title: "SIGNAL LINE",
    note: "Washed charcoal / compact cotton / continuous line",
    image: "/images/editorial/studio-signal.webp",
    alt: "Model wearing the charcoal DAWN Signal Line oversized T-shirt",
  },
];

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ "dawn-preview"?: string }>;
}) {
  const query = await searchParams;
  const sections = await getContentForStorefrontRequest("studio", query["dawn-preview"] === "1");
  const hero = sections.find((section) => section.sectionType === "hero");
  const heroImages = sections.filter((section) => section.sectionType === "hero_image");
  const editableLooks = sections.filter((section) => section.sectionType === "look");
  const material = sections.find((section) => section.sectionType === "material");
  const looks = studioLooks.map((fallback, index) => {
    const section = editableLooks[index];
    return section ? {
      ...fallback,
      id: section.handle || fallback.id,
      title: section.title || fallback.title,
      note: section.body || fallback.note,
      image: section.image?.url || fallback.image,
      alt: section.altText || section.image?.altText || fallback.alt,
    } : fallback;
  });
  return (
    <main className="studio-page page-shell">
      <header className="studio-hero">
        <div className="studio-hero-images" aria-hidden="true">
          <span><picture>{hero?.mobileImage ? <source media="(max-width: 720px)" srcSet={hero.mobileImage.url} /> : null}<img src={heroImages[0]?.image?.url || hero?.image?.url || "/images/editorial/studio-form.webp"} alt="" fetchPriority="high" /></picture></span>
          <span><img src={heroImages[1]?.image?.url || hero?.mobileImage?.url || "/images/editorial/studio-signal.webp"} alt="" fetchPriority="high" /></span>
        </div>
        <div className="studio-hero-copy">
          <p className="eyebrow">{hero?.eyebrow || "DAWN STUDIO / STUDY 001"}</p>
          <h1>{hero?.title || "STUDIO"}</h1>
          <p>{hero?.body || "A premium line for quieter graphics, sharper form and material-first detail. Three concept pieces, currently moving from screen to sample."}</p>
          <a className="button button-light" href={hero?.ctaUrl || "#collection"}>{hero?.ctaLabel || "VIEW THE STUDIES"}</a>
        </div>
      </header>

      <section className="studio-intro" data-reveal>
        <span>01 / INTENT</span>
        <h2>LESS NOISE.<br />MORE PRESENCE.</h2>
        <p>DAWN Studio explores the refined side of the brand: controlled colour, heavyweight jersey and artwork built from line, proportion and negative space. It is premium because every decision is visible—not because the logo is larger.</p>
      </section>

      <section className="studio-lookbook" id="collection" aria-label="DAWN Studio concept collection">
        {looks.map((look, index) => (
          <article className={index === 0 ? "studio-look studio-look-featured" : "studio-look"} id={look.id} data-reveal key={look.id}>
            <div className="studio-look-image"><img src={look.image} alt={look.alt} loading={index === 0 ? "eager" : "lazy"} decoding="async" /></div>
            <div className="studio-look-meta"><span>{look.index} / CONCEPT PIECE</span><h2>{look.title}</h2><p>{look.note}</p></div>
          </article>
        ))}
      </section>

      <section className="studio-material" data-reveal>
        <div className="studio-material-image"><img src={material?.image?.url || "/images/product-guides/tee-230-gsm-size-guide.webp"} alt={material?.altText || material?.image?.altText || "DAWN 230 GSM cotton material and prototype size guide"} loading="lazy" decoding="async" /></div>
        <div className="studio-material-copy">
          <p className="eyebrow dark">{material?.eyebrow || "02 / MATERIAL STANDARD"}</p>
          <h2>{material?.title || "PREMIUM STARTS WITH THE CLOTH."}</h2>
          <p>{material?.body || "The working baseline is 230 GSM compact cotton: substantial enough to hold an oversized silhouette, breathable enough for daily wear, and prepared for wash testing before final production."}</p>
          <ul><li>Pre-shrunk compact cotton jersey</li><li>Reinforced rib neckline</li><li>Print and wash testing before release</li><li>Final measurements published after sampling</li></ul>
        </div>
      </section>

      <section className="studio-end">
        <p className="eyebrow">STUDIO PIECES / SAMPLING NEXT</p>
        <h2>THE COLLECTION IS A STUDY UNTIL THE PRODUCT EARNS ITS PLACE.</h2>
        <div><Link className="button button-light" href="/shop">SHOP DROP 001</Link><Link className="button button-ghost-light" href="/collections/afterlight">ENTER AFTERLIGHT</Link></div>
      </section>
    </main>
  );
}
