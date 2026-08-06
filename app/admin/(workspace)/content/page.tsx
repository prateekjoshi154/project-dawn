import {
  editorialSectionOptions,
  isEditorialContentPage,
  type DawnContentSection,
  type DawnContentRevision,
} from "@/lib/admin/content-model";
import { requireAdminSession } from "@/lib/admin/auth.server";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { getAdminContentRevisions, getAdminContentSections } from "@/lib/shopify/admin-content.server";
import Link from "next/link";
import {
  archiveContentSectionAction,
  duplicateContentSectionAction,
  restoreContentRevisionAction,
  saveContentSectionAction,
} from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";
import { ContentDeleteForm } from "./ContentDeleteForm";

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let sections: DawnContentSection[] = [];
  let revisions: DawnContentRevision[] = [];
  let loadError = "";
  if (configured) {
    try {
      const [allSections, allRevisions] = await Promise.all([getAdminContentSections(), getAdminContentRevisions()]);
      sections = allSections.filter((section) => isEditorialContentPage(section.page));
      revisions = allRevisions.filter((revision) => isEditorialContentPage(revision.snapshot.page));
    }
    catch (cause) { loadError = shopifyAdminErrorMessage(cause, "Shopify content could not be loaded."); }
  }
  const canEdit = session.role !== "viewer";

  return (
    <>
      <AdminPageHeading eyebrow="STOREFRONT CONTENT" title="Sections.">
        Upload banners to Shopify Files and edit approved DAWN content blocks without changing code or redeploying.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <nav className="admin-preview-links" aria-label="Content previews">
        <Link href="/?dawn-preview=1" prefetch={false}>Preview Home</Link>
        <Link href="/studio?dawn-preview=1" prefetch={false}>Preview Studio</Link>
        <Link href="/collections/afterlight?dawn-preview=1" prefetch={false}>Preview Afterlight</Link>
      </nav>
      <p className="admin-help">Choose a named page section below. Preview links include signed-in drafts; “Published and visible” controls whether a block is live. Hero and promotion text overlays their responsive image; cards and split editorial sections retain their approved layout.</p>
      <section className="admin-panel admin-editor-panel">
        <div className="admin-panel-heading"><div><p className="admin-kicker">NEW BLOCK</p><h2>Add an approved section</h2></div></div>
        <ContentForm csrf={session.csrf} canEdit={canEdit} />
      </section>
      <div className="admin-editor-list">
        {sections.map((section) => (
          <section className="admin-panel admin-editor-panel" key={section.id}>
            <div className="admin-panel-heading">
              <div><p className="admin-kicker">{section.page} / {section.sectionType}</p><h2>{section.title}</h2></div>
              <span>{section.visible && section.status === "ACTIVE" ? "Live" : "Hidden"}</span>
            </div>
            <ContentForm section={section} csrf={session.csrf} canEdit={canEdit} />
            {canEdit ? (
              <div className="admin-section-secondary-actions">
                <form action={duplicateContentSectionAction}>
                  <CsrfField token={session.csrf} /><input type="hidden" name="id" value={section.id} />
                  <AdminSubmitButton className="" label="Duplicate as draft" pendingLabel="Duplicating…" />
                </form>
                <form action={archiveContentSectionAction} className="admin-inline-danger">
                  <CsrfField token={session.csrf} /><input type="hidden" name="id" value={section.id} />
                  <AdminSubmitButton className="" label="Hide section and retain rollback snapshot" pendingLabel="Hiding…" />
                </form>
                {session.role === "owner" ? <ContentDeleteForm csrf={session.csrf} id={section.id} page={section.page} title={section.title} /> : null}
              </div>
            ) : null}
          </section>
        ))}
      </div>
      {revisions.length ? (
        <section className="admin-panel admin-revisions">
          <div className="admin-panel-heading"><div><p className="admin-kicker">ROLLBACK</p><h2>Recent saved versions</h2></div><span>Private Shopify records</span></div>
          <ul>
            {revisions.map((revision) => (
              <li key={revision.id}>
                <div><strong>{revision.snapshot.title}</strong><span>{revision.createdAt ? new Date(revision.createdAt).toLocaleString("en-IN") : revision.label}{revision.actor ? ` / ${revision.actor}` : ""}</span></div>
                {canEdit ? <form action={restoreContentRevisionAction}><CsrfField token={session.csrf} /><input type="hidden" name="revisionId" value={revision.id} /><AdminSubmitButton className="" label="Restore" pendingLabel="Restoring…" /></form> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function ContentForm({
  section,
  csrf,
  canEdit,
}: {
  section?: DawnContentSection;
  csrf: string;
  canEdit: boolean;
}) {
  return (
    <form action={saveContentSectionAction} className="admin-form-grid">
      <CsrfField token={csrf} />
      <input type="hidden" name="id" value={section?.id ?? ""} />
      <input type="hidden" name="imageId" value={section?.image?.id ?? ""} />
      <input type="hidden" name="mobileImageId" value={section?.mobileImage?.id ?? ""} />
      {section ? (
        <>
          <input type="hidden" name="page" value={section.page} />
          <input type="hidden" name="sectionType" value={section.sectionType} />
          <input type="hidden" name="handle" value={section.handle} />
          <label className="admin-field-wide">Page section<input value={editorialSectionOptions.find((option) => option.page === section.page && option.sectionType === section.sectionType)?.label ?? `${section.page} — ${section.sectionType}`} readOnly /></label>
        </>
      ) : (
        <label className="admin-field-wide">Page section<select name="template" defaultValue="home|hero">{editorialSectionOptions.map((option) => <option value={`${option.page}|${option.sectionType}`} key={`${option.page}-${option.sectionType}`}>{option.label}</option>)}</select></label>
      )}
      <label>Display order<input name="sortOrder" type="number" min="0" max="99" defaultValue={section?.sortOrder ?? 0} /></label>
      <label className="admin-field-wide">Title<input name="title" defaultValue={section?.title ?? ""} maxLength={160} required /></label>
      <label className="admin-field-wide">Eyebrow<input name="eyebrow" defaultValue={section?.eyebrow ?? ""} maxLength={160} /></label>
      <label className="admin-field-wide">Body<textarea name="body" defaultValue={section?.body ?? ""} rows={4} maxLength={5000} /></label>
      <label>CTA label<input name="ctaLabel" defaultValue={section?.ctaLabel ?? ""} /></label>
      <label>CTA path<input name="ctaUrl" defaultValue={section?.ctaUrl ?? ""} placeholder="/shop" /></label>
      <label className="admin-field-wide">Image alt text<input name="altText" defaultValue={section?.altText ?? ""} maxLength={300} /></label>
      <label>Desktop image<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
      <label>Mobile image<input name="mobileImage" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" /></label>
      {section?.image || section?.mobileImage ? (
        <div className="admin-banner-thumbnails admin-field-wide">
          {section.image ? (
            <figure>
              <img className="admin-content-thumbnail" src={section.image.url} alt={section.altText || section.title} />
              <figcaption>Saved desktop image</figcaption>
            </figure>
          ) : null}
          {section.mobileImage ? (
            <figure>
              <img className="admin-content-thumbnail" src={section.mobileImage.url} alt={section.altText || section.title} />
              <figcaption>Saved mobile image</figcaption>
            </figure>
          ) : null}
        </div>
      ) : null}
      <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked={section?.visible ?? true} /> Published and visible</label>
      <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label={section ? "Save changes" : "Create section"} pendingLabel={section ? "Saving…" : "Creating…"} /></div>
    </form>
  );
}
