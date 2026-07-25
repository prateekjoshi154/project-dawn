import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getAdminProducts } from "../../../lib/admin-product-service";

type SectionDefinition = {
  title: string;
  eyebrow: string;
  description: string;
  nextStep: string;
};

const sections: Record<string, SectionDefinition> = {
  products: {
    title: "Products",
    eyebrow: "CATALOGUE",
    description:
      "Create, organise and publish every DAWN piece from one clear workspace.",
    nextStep:
      "Private product drafts are ready. Editing, media and safe publishing come next.",
  },
  inventory: {
    title: "Inventory",
    eyebrow: "STOCK",
    description:
      "See available quantities, low-stock alerts and every adjustment by SKU.",
    nextStep:
      "Inventory controls will activate after the first products and variants are imported.",
  },
  orders: {
    title: "Orders",
    eyebrow: "FULFILMENT",
    description:
      "Find orders quickly, follow payment and shipping status, and handle exceptions.",
    nextStep:
      "Order controls will activate with the secure checkout and payment milestones.",
  },
  customers: {
    title: "Customers",
    eyebrow: "SERVICE",
    description:
      "View profiles, order history, addresses and consent without exposing sensitive data.",
    nextStep:
      "Customer management will activate after customer authentication is connected.",
  },
  content: {
    title: "Content",
    eyebrow: "STOREFRONT",
    description:
      "Update campaign copy, homepage sections and announcements without changing code.",
    nextStep:
      "Reusable content blocks will be added after ImageKit and safe publishing are connected.",
  },
  pages: {
    title: "Pages",
    eyebrow: "PAGE BUILDER",
    description:
      "Create categories, collections and editorial pages from approved DAWN layouts.",
    nextStep:
      "The page builder will support previews, drafts, scheduling and rollback.",
  },
  navigation: {
    title: "Navigation",
    eyebrow: "MENUS",
    description:
      "Add, rename, reorder and hide storefront links and dropdown items.",
    nextStep:
      "Navigation changes will use draft and preview checks before publishing.",
  },
  media: {
    title: "Media",
    eyebrow: "IMAGEKIT",
    description:
      "Upload web-ready imagery, add alt text and assign images to products and pages.",
    nextStep:
      "Signed ImageKit uploads will keep private credentials out of the browser.",
  },
  staff: {
    title: "Staff",
    eyebrow: "ACCESS",
    description:
      "Give each team member only the permissions required for their role.",
    nextStep:
      "Staff controls will include owner, editor, fulfilment and support roles with audit history.",
  },
  settings: {
    title: "Settings",
    eyebrow: "STORE",
    description:
      "Manage non-secret store details, regional rules and provider status in one place.",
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

  if (section === "products") {
    return <ProductsSection definition={definition} />;
  }

  return (
    <>
      <AdminSectionHeading definition={definition} />
      <section className="admin-empty-state">
        <span aria-hidden="true">+</span>
        <h2>{definition.title} workspace</h2>
        <p>{definition.nextStep}</p>
        <small>Planned / not active yet</small>
      </section>
    </>
  );
}

async function ProductsSection({
  definition,
}: {
  definition: SectionDefinition;
}) {
  const catalog = await getAdminProducts();

  return (
    <>
      <AdminSectionHeading
        definition={definition}
        action={
          <Link className="admin-primary-action" href="/admin/products/new">
            Add product
          </Link>
        }
      />
      <div className="admin-table-note">
        <span>{catalog.products.length} products</span>
        <span>Source: {catalog.source}</span>
      </div>
      <div className="admin-product-list" role="table" aria-label="Products">
        <div className="admin-product-row admin-product-header" role="row">
          <span role="columnheader">Product</span>
          <span role="columnheader">Category</span>
          <span role="columnheader">Variants / stock</span>
          <span role="columnheader">Price</span>
          <span role="columnheader">Status</span>
        </div>
        {catalog.products.map((product) => (
          <div className="admin-product-row" role="row" key={product.id}>
            <span className="admin-product-identity" role="cell">
              {product.image ? (
                // Prototype and future ImageKit URLs are already optimized at
                // their source; the admin thumbnail does not need Next/Image.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image} alt="" width="48" height="58" />
              ) : (
                <i className="admin-product-placeholder" aria-hidden="true">
                  D
                </i>
              )}
              <span>
                <strong>{product.name}</strong>
                <small>{product.slug}</small>
              </span>
            </span>
            <span role="cell">{product.category}</span>
            <span role="cell">
              {product.variants} variants / {product.availableStock} units
            </span>
            <span role="cell">
              {new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0,
              }).format(product.pricePaise / 100)}
            </span>
            <span role="cell">
              <i
                className={`admin-table-status is-${product.status}`}
              >
                {statusLabel(product.status)}
              </i>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function AdminSectionHeading({
  definition,
  action,
}: {
  definition: SectionDefinition;
  action?: ReactNode;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-kicker">{definition.eyebrow}</p>
        <h1>{definition.title}</h1>
        <p>{definition.description}</p>
      </div>
      {action}
    </div>
  );
}

function statusLabel(status: string): string {
  switch (status) {
    case "draft":
      return "Private draft";
    case "active":
      return "Published";
    case "archived":
      return "Archived";
    default:
      return "Prototype";
  }
}
