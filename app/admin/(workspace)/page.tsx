import Link from "next/link";
import { getAdminAuthConfigurationStatus, requireAdminSession } from "@/lib/admin/auth.server";
import { getShopifyAdminConfigurationStatus } from "@/lib/shopify/admin.server";
import { AdminNotice, AdminPageHeading } from "./components";

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const auth = getAdminAuthConfigurationStatus();
  const shopify = getShopifyAdminConfigurationStatus();
  const ready = auth.sessionSecretConfigured && auth.passwordConfigured && shopify.credentialsConfigured;

  return (
    <>
      <AdminPageHeading eyebrow="OVERVIEW" title="Content control.">
        A focused presentation layer for DAWN. Shopify remains the only place for products, inventory and orders.
      </AdminPageHeading>
      <AdminNotice {...message} />
      <section className="admin-stat-grid" aria-label="Admin summary">
        <AdminStat label="Access" value={session.role} note={session.email} />
        <AdminStat label="Content API" value={shopify.credentialsConfigured ? "Ready" : "Closed"} note={`Admin API ${shopify.apiVersion}`} />
        <AdminStat label="Media" value="Shopify" note="Files CDN" />
        <AdminStat label="Commerce" value="Shopify" note="Not editable here" />
      </section>
      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="admin-kicker">BOUNDARY</p><h2>Safe by design</h2></div><span>{ready ? "Configured" : "Setup required"}</span></div>
          <ul className="admin-boundary-list">
            <li><strong>Editable here</strong><span>Banners, editorial sections, shop-page presentation, card imagery, pages and navigation.</span></li>
            <li><strong>Shopify only</strong><span>Products, variants, sizes, inventory, pricing, orders and fulfilment.</span></li>
            <li><strong>Unchanged</strong><span>Live availability, quick-add size fallback, bag and checkout safeguards.</span></li>
          </ul>
        </section>
        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading"><div><p className="admin-kicker">QUICK ACCESS</p><h2>Manage presentation</h2></div></div>
          <div className="admin-quick-links">
            <Link href="/admin/home-highlights" prefetch={false}><span>Home highlights</span><small>Sliding banners, count and rating</small><b aria-hidden="true">→</b></Link>
            <Link href="/admin/content" prefetch={false}><span>Content</span><small>Hero, Studio and Afterlight</small><b aria-hidden="true">→</b></Link>
            <Link href="/admin/product-cards" prefetch={false}><span>Product cards</span><small>Select existing Shopify media</small><b aria-hidden="true">→</b></Link>
            <Link href="/admin/shop-pages" prefetch={false}><span>Shop pages</span><small>Present existing Shopify collections</small><b aria-hidden="true">→</b></Link>
            <Link href="/admin/navigation" prefetch={false}><span>Navigation</span><small>Link collections and pages</small><b aria-hidden="true">→</b></Link>
          </div>
        </section>
      </div>
    </>
  );
}

function AdminStat({ label, value, note }: { label: string; value: string; note: string }) {
  return <article className="admin-stat"><p>{label}</p><strong>{value}</strong><span>{note}</span></article>;
}
