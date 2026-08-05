import Link from "next/link";
import { requireAdminSession } from "@/lib/admin/auth.server";
import {
  isShopContentPage,
  shopPageLayouts,
  type DawnContentRevision,
  type DawnContentSection,
} from "@/lib/admin/content-model";
import {
  getShopifyAdminConfigurationStatus,
  shopifyAdminErrorMessage,
} from "@/lib/shopify/admin.server";
import {
  getAdminShopPageWorkspace,
  type AdminCollectionOption,
} from "@/lib/shopify/admin-content.server";
import { restoreShopPageRevisionAction, saveShopPageAction } from "../actions";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";

export default async function ShopPagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let collections: AdminCollectionOption[] = [];
  let sections: DawnContentSection[] = [];
  let revisions: DawnContentRevision[] = [];
  let loadError = "";
  if (configured) {
    try {
      const workspace = await getAdminShopPageWorkspace();
      collections = workspace.collections;
      sections = workspace.sections;
      revisions = workspace.revisions;
      sections = sections.filter((section) => isShopContentPage(section.page));
      revisions = revisions.filter((revision) => isShopContentPage(revision.snapshot.page));
    } catch (cause) {
      loadError = shopifyAdminErrorMessage(
        cause,
        "Shopify collections could not be loaded.",
      );
    }
  }
  const canEdit = session.role !== "viewer";

  return (
    <>
      <AdminPageHeading eyebrow="SHOPIFY COLLECTIONS" title="Shop pages.">
        Configure lightweight /shop/collection pages. Products and collection membership remain Shopify-only.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <p className="admin-help">Create, publish and populate the collection in Shopify first. Uploads here are stored in Shopify Files automatically. Saving presentation never edits products, prices or inventory.</p>
      {collections.length ? (
        <div className="admin-editor-list">
          {collections.map((collection) => {
            const page = `shop/${collection.handle}`;
            const presentation = sections.find((section) => section.page === page);
            const savedVersions = revisions.filter((revision) => revision.snapshot.page === page).slice(0, 3);
            return (
              <section className="admin-panel admin-editor-panel" key={collection.id}>
                <div className="admin-panel-heading">
                  <div><p className="admin-kicker">/shop/{collection.handle}</p><h2>{collection.title}</h2></div>
                  <span>{presentation ? (presentation.visible && presentation.status === "ACTIVE" ? "Custom live" : "Custom draft") : "Shopify default"}</span>
                </div>
                <nav className="admin-preview-links" aria-label={`${collection.title} preview`}>
                  <Link href={`/shop/${collection.handle}?dawn-preview=1`} prefetch={false} target="_blank">Preview page</Link>
                  <Link href={`/collections/${collection.handle}`} prefetch={false} target="_blank">View Shopify collection route</Link>
                </nav>
                <form action={saveShopPageAction} className="admin-form-grid">
                  <CsrfField token={session.csrf} />
                  <input type="hidden" name="collectionHandle" value={collection.handle} />
                  <label>Layout<select name="layout" defaultValue={presentation?.sectionType ?? "shop_banner"}>{shopPageLayouts.map((layout) => <option value={layout} key={layout}>{layout === "shop_banner" ? "Full-width banner" : layout === "shop_split" ? "Split image and copy" : "Text only (hide banner)"}</option>)}</select></label>
                  <label className="admin-field-wide">Heading<input name="title" defaultValue={presentation?.title ?? collection.title} maxLength={160} required /></label>
                  <label>Eyebrow<input name="eyebrow" defaultValue={presentation?.eyebrow ?? "SHOP COLLECTION"} maxLength={160} /></label>
                  <label className="admin-field-wide">Introduction<textarea name="body" defaultValue={presentation?.body ?? ""} rows={4} maxLength={5000} /></label>
                  <label className="admin-field-wide">Banner alt text<input name="altText" defaultValue={presentation?.altText ?? ""} maxLength={300} /></label>
                  <label>Desktop banner<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
                  <label>Mobile banner (optional)<input name="mobileImage" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
                  {presentation?.image ? <img className="admin-content-thumbnail" src={presentation.image.url} alt={presentation.altText || presentation.title} /> : null}
                  <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked={presentation?.visible ?? true} /> Published custom presentation</label>
                  <div className="admin-form-actions"><button className="admin-primary-action" type="submit" disabled={!canEdit}>{presentation ? "Save shop page" : "Create shop page presentation"}</button></div>
                </form>
                {savedVersions.length ? (
                  <div className="admin-shop-revisions">
                    <p className="admin-kicker">RECENT VERSIONS</p>
                    {savedVersions.map((revision) => (
                      <form action={restoreShopPageRevisionAction} key={revision.id}>
                        <CsrfField token={session.csrf} />
                        <input type="hidden" name="revisionId" value={revision.id} />
                        <input type="hidden" name="collectionHandle" value={collection.handle} />
                        <span>{revision.createdAt ? new Date(revision.createdAt).toLocaleString("en-IN") : revision.label}</span>
                        <button type="submit" disabled={!canEdit}>Restore</button>
                      </form>
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      ) : configured && !loadError ? (
        <section className="admin-empty-state">
          <span>+</span>
          <h2>No Shopify collections yet.</h2>
          <p>Yes—create the collection in Shopify, publish it to the storefront and assign its products there. It will then appear here automatically for banner and layout editing.</p>
          <small>Shopify Admin → Products → Collections</small>
        </section>
      ) : null}
    </>
  );
}
