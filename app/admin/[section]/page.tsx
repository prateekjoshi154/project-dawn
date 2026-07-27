import type { Metadata } from "next";
import { notFound } from "next/navigation";

type SectionDefinition = {
  title: string;
  eyebrow: string;
  description: string;
  nextStep: string;
};

const sections: Record<string, SectionDefinition> = {
  content: {
    title: "Content",
    eyebrow: "STOREFRONT",
    description:
      "Update campaign copy, homepage sections and announcements without changing code.",
    nextStep:
      "Reusable content blocks will be backed by Shopify metaobjects.",
  },
  pages: {
    title: "Pages",
    eyebrow: "PAGE BUILDER",
    description:
      "Create collections and editorial pages from approved DAWN layouts.",
    nextStep:
      "Shopify pages and metaobjects will provide the editable source.",
  },
  navigation: {
    title: "Navigation",
    eyebrow: "MENUS",
    description:
      "Add, rename, reorder and hide storefront links and dropdown items.",
    nextStep:
      "Shopify menus will become the storefront navigation source.",
  },
  settings: {
    title: "Settings",
    eyebrow: "STORE",
    description:
      "Review non-secret storefront settings and connection status.",
    nextStep:
      "Sensitive credentials will remain in secure hosting settings, never inside this page.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const definition = sections[section];

  return {
    title: definition ? `${definition.title} - Admin` : "Admin",
  };
}

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const definition = sections[section];
  if (!definition) notFound();

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">{definition.eyebrow}</p>
          <h1>{definition.title}</h1>
          <p>{definition.description}</p>
        </div>
      </div>
      <section className="admin-empty-state">
        <span aria-hidden="true">+</span>
        <h2>{definition.title} workspace</h2>
        <p>{definition.nextStep}</p>
        <small>Planned / not active yet</small>
      </section>
    </>
  );
}
