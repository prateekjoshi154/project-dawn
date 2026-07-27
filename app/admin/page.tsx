import Link from "next/link";

export default function AdminOverviewPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">OVERVIEW</p>
          <h1>Good morning.</h1>
          <p>
            The essentials are here. More controls will appear only as each
            Shopify content capability is safely connected.
          </p>
        </div>
        <span className="admin-status">
          <i aria-hidden="true" />
          Local preview
        </span>
      </div>

      <section className="admin-stat-grid" aria-label="Store summary">
        <AdminStat
          label="Content areas"
          value={3}
          note="Sections, pages and menus"
        />
        <AdminStat
          label="Commerce"
          value="Shopify"
          note="Products, orders and inventory"
        />
        <AdminStat
          label="Content source"
          value="Shopify"
          note="Metaobjects, pages and menus"
        />
        <AdminStat
          label="Publishing"
          value="Draft"
          note="Connection comes next"
        />
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-kicker">START HERE</p>
              <h2>Store setup</h2>
            </div>
            <span>
              Setup required
            </span>
          </div>
          <ol className="admin-task-list">
            <SetupTask
              complete={false}
              title="Connect the Shopify Headless channel"
              description="Use Shopify as the single source for commerce and editable content."
            />
            <SetupTask
              complete={false}
              title="Import the first product catalogue"
              description="Move approved product details and imagery into Shopify."
            />
            <SetupTask
              complete={false}
              title="Define editable marketing content"
              description="Model sections and landing pages with Shopify metaobjects."
            />
            <SetupTask
              complete={false}
              title="Enable safe publishing"
              description="Preview page and navigation changes before they go live."
            />
          </ol>
        </section>

        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-kicker">QUICK ACCESS</p>
              <h2>Manage the store</h2>
            </div>
          </div>
          <div className="admin-quick-links">
            <Link href="/admin/pages">
              <span>Pages</span>
              <small>Prepare future sections</small>
              <b aria-hidden="true">→</b>
            </Link>
            <Link href="/admin/navigation">
              <span>Navigation</span>
              <small>Plan storefront links</small>
              <b aria-hidden="true">→</b>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

function AdminStat({
  label,
  value,
  note,
}: {
  label: string;
  value: number | string;
  note: string;
}) {
  return (
    <article className="admin-stat">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

function SetupTask({
  complete,
  title,
  description,
}: {
  complete: boolean;
  title: string;
  description: string;
}) {
  return (
    <li className={complete ? "is-complete" : undefined}>
      <span aria-hidden="true">{complete ? "✓" : ""}</span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </li>
  );
}
