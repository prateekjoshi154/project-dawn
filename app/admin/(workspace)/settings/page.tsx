import { getAdminAuthConfigurationStatus, requireAdminSession } from "@/lib/admin/auth.server";
import {
  getDawnContentModelStatus,
  type DawnContentModelStatus,
} from "@/lib/shopify/admin-content.server";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { bootstrapContentModelsAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const auth = getAdminAuthConfigurationStatus();
  const shopify = getShopifyAdminConfigurationStatus();
  let models: DawnContentModelStatus | null = null;
  let modelStatusError = "";
  if (shopify.credentialsConfigured) {
    try {
      models = await getDawnContentModelStatus();
    } catch (cause) {
      modelStatusError = shopifyAdminErrorMessage(cause, "Shopify content-model status could not be verified.");
    }
  }
  return (
    <>
      <AdminPageHeading eyebrow="SERVER-ONLY CONFIGURATION" title="Settings.">
        Connection status is visible here; secret values are never returned to the browser or stored in Shopify content.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || modelStatusError || undefined} />
      <section className="admin-panel admin-settings-list">
        <Status label="Shopify store domain" ready={shopify.domainConfigured} />
        <Status label={`Shopify Admin API credentials (${shopify.apiVersion})`} ready={shopify.credentialsConfigured} />
        <Status label="Signed-session secret" ready={auth.sessionSecretConfigured} />
        <Status label="Admin password secret" ready={auth.passwordConfigured} />
        <Status label={`Allowed admin emails (${auth.allowedEmailCount})`} ready={auth.allowedEmailCount > 0} />
        <Status label={`Owner emails (${auth.ownerEmailCount})`} ready={auth.ownerEmailCount > 0} />
      </section>
      <section className="admin-panel admin-editor-panel">
        <div className="admin-panel-heading"><div><p className="admin-kicker">ONE-TIME SHOPIFY SETUP</p><h2>Content models</h2></div><span>Owner only</span></div>
        <div className="admin-settings-list">
          <ModelStatus label="DAWN content section" ready={models?.section} />
          <ModelStatus label="DAWN rollback revision" ready={models?.revision} />
          <ModelStatus label="DAWN product card image" ready={models?.cardImage} />
          <ModelStatus label="DAWN product card badge" ready={models?.badge} />
          <ModelStatus label="Product material" ready={models?.material} />
          <ModelStatus label="Product fit" ready={models?.fit} />
          <ModelStatus label="Product care" ready={models?.care} />
          <ModelStatus label="Product detail lines" ready={models?.detailLines} />
        </div>
        <p className="admin-help">Creates only missing definitions, then verifies all eight. Repeated checks do not duplicate models. Product content values remain editable in Shopify; this does not create products or change inventory.</p>
        <form action={bootstrapContentModelsAction}><CsrfField token={session.csrf} /><AdminSubmitButton disabled={session.role !== "owner" || !shopify.credentialsConfigured} label="Create or verify models" pendingLabel="Verifying…" /></form>
      </section>
    </>
  );
}

function Status({ label, ready }: { label: string; ready: boolean }) {
  return <div><span>{label}</span><strong className={ready ? "is-ready" : "is-closed"}>{ready ? "Configured" : "Closed"}</strong></div>;
}

function ModelStatus({ label, ready }: { label: string; ready?: boolean }) {
  const text = ready === undefined ? "Not checked" : ready ? "Ready" : "Missing";
  return <div><span>{label}</span><strong className={ready ? "is-ready" : "is-closed"}>{text}</strong></div>;
}
