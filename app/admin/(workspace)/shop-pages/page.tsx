import Link from "next/link";
import { editorDisplayText } from "@/lib/admin/manual-breaks";
import { requireAdminSession } from "@/lib/admin/auth.server";
import {
  fixedShopPages,
  isHiddenShopifyCollectionHandle,
  isShopPageLayout,
  isShopContentPage,
  shopCollectionHandleFromUrl,
  shopPageLayouts,
  SHOP_COLLECTION_GROUP_TYPE,
  MAIN_SHOP_PAGE_HANDLE,
  shopPagePublicPath,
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
import {
  restoreShopPageRevisionAction,
  saveShopCollectionGroupAction,
  saveShopPageAction,
} from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";
import { ShopPresentationDeleteForm } from "./ShopPresentationDeleteForm";

type ShopPageOption = AdminCollectionOption & {
  source: "dawn" | "shopify";
};

export default async function ShopPagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let shopPages: ShopPageOption[] = [];
  let collections: AdminCollectionOption[] = [];
  let hasShopifyCollections = false;
  let sections: DawnContentSection[] = [];
  let revisions: DawnContentRevision[] = [];
  let loadError = "";
  if (configured) {
    try {
      const workspace = await getAdminShopPageWorkspace();
      collections = workspace.collections.filter((collection) => !isHiddenShopifyCollectionHandle(collection.handle));
      hasShopifyCollections = collections.length > 0;
      sections = workspace.sections;
      revisions = workspace.revisions;
      sections = sections.filter((section) => isShopContentPage(section.page));
      revisions = revisions.filter((revision) => isShopContentPage(revision.snapshot.page));
      shopPages = [
        ...fixedShopPages.map((page) => ({ ...page, source: "dawn" as const })),
        ...collections
          .filter((collection) => !fixedShopPages.some((page) => page.handle === collection.handle))
          .map((collection) => ({ ...collection, source: "shopify" as const })),
      ];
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
      <AdminPageHeading eyebrow="DAWN CATEGORIES + SHOPIFY COLLECTIONS" title="Shop pages.">
        Configure responsive presentation for T-Shirts, Hoodies and Shopify collection pages. Products and collection membership remain Shopify-only.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <p className="admin-help">T-Shirts and Hoodies keep their existing live category filters. For new categories, create, publish and populate the collection in Shopify first. Uploads here are stored in Shopify Files automatically. Full-width banners place the editable heading and introduction over both desktop and mobile images; split layout keeps copy beside the image.</p>
      {configured && !loadError && !hasShopifyCollections ? (
        <section className="admin-empty-state admin-empty-state-compact">
          <span>+</span>
          <h2>No Shopify collections yet.</h2>
          <p>Create future categories such as Joggers in Shopify, publish them and assign their products there. T-Shirts and Hoodies remain editable below.</p>
          <small>Shopify Admin → Products → Collections</small>
        </section>
      ) : null}
      {shopPages.length ? (
        <div className="admin-editor-list">
          {shopPages.map((collection) => {
            const page = `shop/${collection.handle}`;
            const publicPath = shopPagePublicPath(collection.handle);
            const isMainShop = collection.handle === MAIN_SHOP_PAGE_HANDLE;
            const presentation = sections.find(
              (section) =>
                section.page === page && isShopPageLayout(section.sectionType),
            );
            const collectionGroups = sections.filter(
              (section) =>
                section.page === page &&
                section.sectionType === SHOP_COLLECTION_GROUP_TYPE,
            );
            const savedVersions = revisions
              .filter(
                (revision) =>
                  revision.snapshot.page === page &&
                  isShopPageLayout(revision.snapshot.sectionType),
              )
              .slice(0, 2);
            return (
              <section className="admin-panel admin-editor-panel" key={collection.id}>
                <div className="admin-panel-heading">
                  <div><p className="admin-kicker">{publicPath}</p><h2>{isMainShop ? "Main Shop" : collection.title}</h2></div>
                  <span>{presentation ? (presentation.visible && presentation.status === "ACTIVE" ? "Custom live" : "Custom draft") : collection.source === "shopify" ? "Shopify default" : "DAWN default"}</span>
                </div>
                <nav className="admin-preview-links" aria-label={`${collection.title} preview`}>
                  <Link href={`${publicPath}?dawn-preview=1`} prefetch={false} target="_blank">Preview page</Link>
                  {collection.source === "shopify" ? <Link href={`/collections/${collection.handle}`} prefetch={false} target="_blank">View Shopify collection route</Link> : null}
                </nav>
                <form action={saveShopPageAction} className="admin-form-grid">
                  <CsrfField token={session.csrf} />
                  <input type="hidden" name="collectionHandle" value={collection.handle} />
                  <label>Layout<select name="layout" defaultValue={presentation?.sectionType ?? "shop_banner"}>{shopPageLayouts.map((layout) => <option value={layout} key={layout}>{layout === "shop_banner" ? "Full-width banner" : layout === "shop_split" ? "Split image and copy" : "Text only (hide banner)"}</option>)}</select></label>
                  <label className="admin-field-wide">Heading<textarea name="title" defaultValue={editorDisplayText(presentation?.title ?? (isMainShop ? "THE CURRENT CAPSULE." : collection.title))} rows={2} maxLength={160} required /></label>
                  <label>Eyebrow<input name="eyebrow" defaultValue={presentation?.eyebrow ?? (isMainShop ? "DROP 001 / ALL PIECES" : "SHOP COLLECTION")} maxLength={160} /></label>
                  <label className="admin-field-wide">Introduction<textarea name="body" defaultValue={presentation?.body ?? (isMainShop ? "Six sampling concepts establishing the fit, artwork and product experience for DAWN." : "")} rows={4} maxLength={5000} /></label>
                  <label className="admin-field-wide">Banner alt text<input name="altText" defaultValue={presentation?.altText ?? ""} maxLength={300} /></label>
                  <label>Desktop banner<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
                  <label>Mobile banner (optional)<input name="mobileImage" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
                  {presentation?.image || presentation?.mobileImage ? (
                    <div className="admin-banner-thumbnails admin-field-wide">
                      {presentation.image ? (
                        <figure>
                          <img className="admin-content-thumbnail" src={presentation.image.url} alt={presentation.altText || presentation.title} />
                          <figcaption>Saved desktop banner</figcaption>
                        </figure>
                      ) : null}
                      {presentation.mobileImage ? (
                        <figure>
                          <img className="admin-content-thumbnail" src={presentation.mobileImage.url} alt={presentation.altText || presentation.title} />
                          <figcaption>Saved mobile banner</figcaption>
                        </figure>
                      ) : null}
                    </div>
                  ) : null}
                  <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked={presentation?.visible ?? true} /> Published custom presentation</label>
                  <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label={presentation ? "Save shop page" : "Create shop page presentation"} pendingLabel={presentation ? "Saving…" : "Creating…"} /></div>
                </form>
                {session.role === "owner" && presentation ? (
                  <ShopPresentationDeleteForm
                    csrf={session.csrf}
                    id={presentation.id}
                    title={collection.title}
                    pageHandle={collection.handle}
                  />
                ) : null}
                {savedVersions.length ? (
                  <div className="admin-shop-revisions">
                    <p className="admin-kicker">RECENT VERSIONS</p>
                    {savedVersions.map((revision) => (
                      <form action={restoreShopPageRevisionAction} key={revision.id}>
                        <CsrfField token={session.csrf} />
                        <input type="hidden" name="revisionId" value={revision.id} />
                        <input type="hidden" name="collectionHandle" value={collection.handle} />
                        <span>{revision.createdAt ? new Date(revision.createdAt).toLocaleString("en-IN") : revision.label}</span>
                        <AdminSubmitButton className="" disabled={!canEdit} label="Restore" pendingLabel="Restoring…" />
                      </form>
                    ))}
                  </div>
                ) : null}
                {!isMainShop ? <div className="admin-shop-groups">
                  <div className="admin-shop-groups-heading">
                    <div>
                      <p className="admin-kicker">OPTIONAL PRODUCT GROUPS</p>
                      <h3>Collection sections</h3>
                    </div>
                    <span>Membership stays in Shopify</span>
                  </div>
                  <p className="admin-help">Choose Shopify collections such as DAWN Original, Polos and DAWN Street. Their products appear in this order without being copied.</p>
                  {collectionGroups.map((group) => (
                    <ShopCollectionGroupForm
                      group={group}
                      revisions={revisions.filter(
                        (revision) =>
                          revision.snapshot.page === page &&
                          revision.snapshot.handle === group.handle,
                      ).slice(0, 2)}
                      collections={collections}
                      csrf={session.csrf}
                      canEdit={canEdit}
                      owner={session.role === "owner"}
                      pageHandle={collection.handle}
                      key={group.id}
                    />
                  ))}
                  {hasShopifyCollections ? (
                    <details className="admin-shop-group-create">
                      <summary>Add a collection section</summary>
                      <ShopCollectionGroupForm
                        collections={collections}
                        csrf={session.csrf}
                        canEdit={canEdit}
                        owner={session.role === "owner"}
                        pageHandle={collection.handle}
                        nextOrder={collectionGroups.length + 1}
                      />
                    </details>
                  ) : (
                    <p className="admin-help">Create and publish the line collections in Shopify first; they will appear here automatically.</p>
                  )}
                </div> : null}
              </section>
            );
          })}
        </div>
      ) : null}
    </>
  );
}

function ShopCollectionGroupForm({
  group,
  revisions = [],
  collections,
  csrf,
  canEdit,
  owner,
  pageHandle,
  nextOrder = 1,
}: {
  group?: DawnContentSection;
  revisions?: DawnContentRevision[];
  collections: AdminCollectionOption[];
  csrf: string;
  canEdit: boolean;
  owner: boolean;
  pageHandle: string;
  nextOrder?: number;
}) {
  const selectedHandle = group
    ? shopCollectionHandleFromUrl(group.ctaUrl) ?? ""
    : collections[0]?.handle ?? "";
  const selectedExists = collections.some(
    (collection) => collection.handle === selectedHandle,
  );

  return (
    <div className="admin-shop-group-editor">
      <form action={saveShopCollectionGroupAction} className="admin-form-grid">
        <CsrfField token={csrf} />
        <input name="id" type="hidden" value={group?.id ?? ""} />
        <input name="pageHandle" type="hidden" value={pageHandle} />
        <label>Shopify collection<select name="collectionHandle" defaultValue={selectedHandle} required>
          {selectedHandle && !selectedExists ? <option value={selectedHandle}>Missing: {selectedHandle}</option> : null}
          {collections.map((collection) => <option value={collection.handle} key={collection.id}>{collection.title}</option>)}
        </select></label>
        <label>Display order<input name="sortOrder" type="number" min="1" max="50" defaultValue={group?.sortOrder || nextOrder} required /></label>
        <label className="admin-field-wide">Section heading<textarea name="title" defaultValue={editorDisplayText(group?.title ?? "")} rows={2} maxLength={160} placeholder="Uses the Shopify collection title" /></label>
        <label>Eyebrow<input name="eyebrow" defaultValue={group?.eyebrow ?? ""} maxLength={160} placeholder="COLLECTION 01" /></label>
        <label className="admin-field-wide">Introduction<textarea name="body" defaultValue={group?.body ?? ""} rows={3} maxLength={5000} /></label>
        <label className="admin-field-wide">Banner alt text<input name="altText" defaultValue={group?.altText ?? ""} maxLength={300} /></label>
        <label>Desktop banner (optional)<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
        <label>Mobile banner (optional)<input name="mobileImage" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
        {group?.image || group?.mobileImage ? (
          <div className="admin-banner-thumbnails admin-field-wide">
            {group.image ? <figure><img className="admin-content-thumbnail" src={group.image.url} alt={group.altText || group.title} /><figcaption>Saved desktop banner</figcaption></figure> : null}
            {group.mobileImage ? <figure><img className="admin-content-thumbnail" src={group.mobileImage.url} alt={group.altText || group.title} /><figcaption>Saved mobile banner</figcaption></figure> : null}
          </div>
        ) : null}
        <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked={group?.visible ?? true} /> Published and visible</label>
        <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit || collections.length === 0} label={group ? "Save collection section" : "Add collection section"} pendingLabel={group ? "Saving…" : "Adding…"} /></div>
      </form>
      {owner && group ? (
        <ShopPresentationDeleteForm
          csrf={csrf}
          id={group.id}
          title={group.title}
          pageHandle={pageHandle}
          kind="group"
        />
      ) : null}
      {revisions.length ? (
        <div className="admin-shop-revisions">
          <p className="admin-kicker">RECENT VERSIONS</p>
          {revisions.map((revision) => (
            <form action={restoreShopPageRevisionAction} key={revision.id}>
              <CsrfField token={csrf} />
              <input type="hidden" name="revisionId" value={revision.id} />
              <input type="hidden" name="collectionHandle" value={pageHandle} />
              <span>{revision.createdAt ? new Date(revision.createdAt).toLocaleString("en-IN") : revision.label}</span>
              <AdminSubmitButton className="" disabled={!canEdit} label="Restore" pendingLabel="Restoring…" />
            </form>
          ))}
        </div>
      ) : null}
    </div>
  );
}
