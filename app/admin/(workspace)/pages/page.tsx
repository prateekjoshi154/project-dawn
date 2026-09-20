import { requireAdminSession } from "@/lib/admin/auth.server";
import type { DawnPageRecord } from "@/lib/admin/content-model";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { getAdminPages } from "@/lib/shopify/admin-content.server";
import { savePageAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";
import { PageDeleteForm } from "./PageDeleteForm";

export default async function PagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let pages: DawnPageRecord[] = [];
  let loadError = "";
  if (configured) {
    try { pages = await getAdminPages(); }
    catch (cause) { loadError = shopifyAdminErrorMessage(cause, "Shopify pages could not be loaded."); }
  }
  const canEdit = session.role !== "viewer";

  return (
    <>
      <AdminPageHeading eyebrow="EDITORIAL PAGES" title="Pages.">
        Create or edit lightweight editorial pages. The Published checkbox controls storefront visibility; drafts stay hidden.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <section className="admin-panel admin-editor-panel">
        <div className="admin-panel-heading"><div><p className="admin-kicker">NEW PAGE</p><h2>Create a page</h2></div></div>
        <PageForm csrf={session.csrf} canEdit={canEdit} />
      </section>
      <div className="admin-editor-list">
        {pages.map((page) => (
          <section className="admin-panel admin-editor-panel" key={page.id}>
            <div className="admin-panel-heading"><div><p className="admin-kicker">EDIT /pages/{page.handle}</p><h2>{page.title}</h2></div><span>{page.isPublished ? "Published" : "Draft"}</span></div>
            <PageForm page={page} csrf={session.csrf} canEdit={canEdit} />
            {session.role === "owner" ? <PageDeleteForm csrf={session.csrf} id={page.id} title={page.title} handle={page.handle} /> : null}
          </section>
        ))}
      </div>
    </>
  );
}

function PageForm({ page, csrf, canEdit }: { page?: DawnPageRecord; csrf: string; canEdit: boolean }) {
  const plainBody = page?.body
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'") ?? "";
  return (
    <form action={savePageAction} className="admin-form-grid">
      <CsrfField token={csrf} /><input type="hidden" name="id" value={page?.id ?? ""} />
      <label>Title<input name="title" defaultValue={page?.title ?? ""} required /></label>
      <label>Handle<input name="handle" defaultValue={page?.handle ?? ""} placeholder="journal" required /></label>
      <label className="admin-field-wide">Page copy<textarea name="body" defaultValue={plainBody} rows={8} /></label>
      <label>SEO title<input name="seoTitle" defaultValue={page?.seoTitle ?? ""} maxLength={70} /></label>
      <label>SEO description<input name="seoDescription" defaultValue={page?.seoDescription ?? ""} maxLength={320} /></label>
      <label className="admin-checkbox"><input name="isPublished" type="checkbox" defaultChecked={page?.isPublished ?? false} /> Published</label>
      <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label={page ? "Save page changes" : "Create page"} pendingLabel={page ? "Saving…" : "Creating…"} /></div>
    </form>
  );
}
