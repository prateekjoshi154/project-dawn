import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontPage, pageBodyParagraphs } from "@/lib/storefront-pages.server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  try {
    const page = await getStorefrontPage(handle);
    return page ? {
      title: page.seo.title || page.title,
      description: page.seo.description || page.bodySummary,
      alternates: { canonical: `/pages/${page.handle}` },
      openGraph: { url: `/pages/${page.handle}` },
    } : { title: "Page" };
  } catch {
    return { title: "Page" };
  }
}

export default async function EditorialPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  let page = null;
  try { page = await getStorefrontPage(handle); }
  catch { notFound(); }
  if (!page) notFound();
  const paragraphs = pageBodyParagraphs(page.body);
  return (
    <main className="story-page page-shell">
      <header className="story-hero">
        <p className="eyebrow">DAWN / EDITORIAL</p>
        <h1>{page.title}</h1>
      </header>
      <section className="story-body" data-reveal>
        {paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>)}
      </section>
    </main>
  );
}
