import { requireAdminSession } from "@/lib/admin/auth.server";
import { getStorefrontOfferDiagnostic } from "@/lib/storefront-offers.server";
import { AdminPageHeading } from "../components";

export const dynamic = "force-dynamic";

export default async function DiscountDiagnosticPage() {
  await requireAdminSession();
  const diagnostic = await getStorefrontOfferDiagnostic();
  const accessReady = diagnostic.access.accessTokenAvailable &&
    diagnostic.access.requiredScopesGranted;

  return (
    <>
      <AdminPageHeading eyebrow="READ-ONLY DIAGNOSTIC" title="Discount display.">
        Live Shopify Admin API check for public offer cards. It does not create, edit or apply any discount.
      </AdminPageHeading>
      <section className="admin-panel admin-settings-list">
        <Status label="Admin access token" value={diagnostic.access.accessTokenAvailable ? "Ready" : "Blocked"} ready={diagnostic.access.accessTokenAvailable} />
        <Status label="Token returned scopes" value={diagnostic.access.scopesReported ? "Reported" : "Not reported"} ready={diagnostic.access.scopesReported} />
        <Status label="read_discounts" value={diagnostic.access.requiredScopesGranted ? "Granted" : "Missing"} ready={diagnostic.access.requiredScopesGranted} />
        <Status label="Active Shopify discounts" value={String(diagnostic.activeDiscountCount)} ready={accessReady} />
        <Status label="storefront-tagged discounts" value={String(diagnostic.taggedDiscounts.length)} ready={diagnostic.taggedDiscounts.length > 0} />
      </section>
      {diagnostic.error ? (
        <section className="admin-panel admin-editor-panel">
          <p className="admin-kicker">SAFE ERROR</p>
          <p>{diagnostic.error}</p>
        </section>
      ) : null}
      <section className="admin-panel admin-editor-panel">
        <div className="admin-panel-heading"><div><p className="admin-kicker">PUBLIC OFFER RESULT</p><h2>Tagged discounts</h2></div><span>Shopify only</span></div>
        {diagnostic.taggedDiscounts.length ? (
          <div className="admin-settings-list">
            {diagnostic.taggedDiscounts.map((discount) => (
              <div key={`${discount.type}-${discount.title}`}>
                <span>{discount.title}{discount.code ? ` / ${discount.code}` : ""}</span>
                <strong className="is-ready">{discount.tags.join(", ")}</strong>
              </div>
            ))}
          </div>
        ) : <p>No active discount is currently returned with the exact <code>storefront</code> tag.</p>}
      </section>
    </>
  );
}

function Status({ label, value, ready }: { label: string; value: string; ready: boolean }) {
  return <div><span>{label}</span><strong className={ready ? "is-ready" : "is-closed"}>{value}</strong></div>;
}
