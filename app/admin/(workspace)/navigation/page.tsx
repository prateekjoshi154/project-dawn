import { requireAdminSession } from "@/lib/admin/auth.server";
import type { AdminCollectionOption } from "@/lib/shopify/admin-content.server";
import { getAdminCollections, getAdminNavigation } from "@/lib/shopify/admin-content.server";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { saveNavigationAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";

const fallbackItems = [
  "NEW DROP | /shop",
  "T-SHIRTS | /shop/t-shirts",
  "HOODIES | /shop/hoodies",
  "STUDIO | /studio",
  "AFTERLIGHT | /collections/afterlight",
  "STORY | /story",
  "SIZE GUIDE | /help/size-guide",
];

export default async function NavigationAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let lines = fallbackItems;
  let collections: AdminCollectionOption[] = [];
  let loadError = "";
  if (configured) {
    try {
      const [navigation, collectionOptions] = await Promise.all([getAdminNavigation(), getAdminCollections()]);
      collections = collectionOptions;
      if (navigation.items.length) lines = navigation.items.map((item) => `${item.title} | ${item.url}`);
    } catch (cause) { loadError = shopifyAdminErrorMessage(cause, "Shopify navigation could not be loaded."); }
  }
  return (
    <>
      <AdminPageHeading eyebrow="MENUS AND COLLECTIONS" title="Navigation.">
        One link per line as LABEL | /path. Clothing collections use /shop/collection-handle; products remain assigned in Shopify.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <section className="admin-panel admin-editor-panel">
        <form action={saveNavigationAction} className="admin-form-stack">
          <CsrfField token={session.csrf} />
          <label>Menu items<textarea name="items" defaultValue={lines.join("\n")} rows={12} spellCheck={false} /></label>
          <p className="admin-help">Reorder the lines to reorder the menu. Internal paths must begin with /; external links must use HTTPS.</p>
          <AdminSubmitButton disabled={session.role === "viewer"} label="Save navigation" />
        </form>
      </section>
      <section className="admin-panel admin-collection-reference">
        <div className="admin-panel-heading"><div><p className="admin-kicker">SHOPIFY COLLECTIONS</p><h2>Available destinations</h2></div><span>Managed in Shopify</span></div>
        {collections.length ? <ul>{collections.map((collection) => <li key={collection.id}><strong>{collection.title}</strong><code>/shop/{collection.handle}</code></li>)}</ul> : <p>No collections returned yet. Create and assign products in Shopify, then link them here.</p>}
      </section>
    </>
  );
}
