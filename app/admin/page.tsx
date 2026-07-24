import Link from "next/link";
import { getAdminOverview } from "../../lib/admin-dashboard-service";

export default async function AdminOverviewPage() {
  const overview = await getAdminOverview();
  const catalogLabel =
    overview.catalogSource === "database" ? "Live catalogue" : "Prototype";

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">OVERVIEW</p>
          <h1>Good morning.</h1>
          <p>
            The essentials are here. More controls will appear only as each
            store capability is safely connected.
          </p>
        </div>
        <span className="admin-status">
          <i aria-hidden="true" />
          Foundation phase
        </span>
      </div>

      <section className="admin-stat-grid" aria-label="Store summary">
        <AdminStat
          label="Storefront products"
          value={overview.catalogProducts}
          note={catalogLabel}
        />
        <AdminStat
          label="Orders"
          value={overview.orders}
          note={overview.databaseConnected ? "Database records" : "Not live yet"}
        />
        <AdminStat
          label="Inventory records"
          value={overview.inventoryRecords}
          note={overview.databaseConnected ? "Connected" : "Pending import"}
        />
        <AdminStat
          label="Editable sections"
          value={overview.contentBlocks}
          note={overview.databaseConnected ? "Database records" : "Coming next"}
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
              {overview.databaseConnected ? "Database ready" : "Setup required"}
            </span>
          </div>
          <ol className="admin-task-list">
            <SetupTask
              complete={overview.databaseConnected}
              title="Connect the owner-controlled database"
              description="Keep products, stock, customers and orders under DAWN ownership."
            />
            <SetupTask
              complete={overview.databaseProducts > 0}
              title="Import the first product catalogue"
              description="Move approved product details from prototype files into D1."
            />
            <SetupTask
              complete={false}
              title="Connect the media library"
              description="Upload customer-facing product and campaign images through ImageKit."
            />
            <SetupTask
              complete={false}
              title="Enable safe publishing"
              description="Preview product, page and navigation changes before they go live."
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
            <Link href="/admin/products">
              <span>Products</span>
              <small>Review the current catalogue</small>
              <b aria-hidden="true">→</b>
            </Link>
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
  value: number;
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
