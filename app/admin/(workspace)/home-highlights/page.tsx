import Link from "next/link";
import { HOME_HERO_TICKER_TYPE, HOME_SOCIAL_PROOF_TYPE, HOME_TOP_TICKER_TYPE, type DawnContentSection } from "@/lib/admin/content-model";
import { requireAdminSession } from "@/lib/admin/auth.server";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { getAdminContentSections } from "@/lib/shopify/admin-content.server";
import { saveHomeHighlightAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";

const defaultTopMessages = [
  "Oversized fits for everyday streetwear",
  "240 GSM heavyweight cotton",
  "Free shipping on every order",
  "Cash On Delivery Available",
  "Drop 001 available now",
];
const defaultHeroMessages = ["Heavyweight", "Original", "India-first", "Drop 001"];

export default async function AdminHomeHighlightsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let sections: DawnContentSection[] = [];
  let loadError = "";
  if (configured) {
    try {
      sections = (await getAdminContentSections()).filter((section) => section.page === "home");
    } catch (cause) {
      loadError = shopifyAdminErrorMessage(cause, "Home highlights could not be loaded.");
    }
  }
  const canEdit = session.role !== "viewer" && configured && !loadError;
  const top = sections.find((section) => section.sectionType === HOME_TOP_TICKER_TYPE);
  const hero = sections.find((section) => section.sectionType === HOME_HERO_TICKER_TYPE);
  const proof = sections.find((section) => section.sectionType === HOME_SOCIAL_PROOF_TYPE);

  return (
    <>
      <AdminPageHeading eyebrow="HOME PAGE" title="Highlights.">
        Edit both sliding banners and the customer count section from one place.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <p className="admin-help">Write one ticker message per line. Saving a published card updates the live storefront. Keep customer count and rating aligned with verified figures.</p>
      <nav className="admin-preview-links" aria-label="Home preview"><Link href="/" prefetch={false} target="_blank">View Home ↗</Link></nav>
      <TickerForm slot={HOME_TOP_TICKER_TYPE} heading="Top sliding banner" help="Shown above the navigation on every public page." section={top} defaults={defaultTopMessages} csrf={session.csrf} canEdit={canEdit} />
      <TickerForm slot={HOME_HERO_TICKER_TYPE} heading="Below-hero sliding banner" help="Shown directly below the homepage hero image." section={hero} defaults={defaultHeroMessages} csrf={session.csrf} canEdit={canEdit} />
      <section className="admin-panel admin-editor-panel">
        <div className="admin-panel-heading"><div><p className="admin-kicker">HOME PAGE / CUSTOMER PROOF</p><h2>Customer count and rating</h2></div><span>{proof?.visible && proof.status === "ACTIVE" ? "Live" : "Hidden"}</span></div>
        <p className="admin-help">The slim strip appears before “Three Ways Into the Light.” It shows 240 GSM on the left, your count in the centre and your rating on the right.</p>
        <form action={saveHomeHighlightAction} className="admin-form-grid">
          <CsrfField token={session.csrf} /><input type="hidden" name="slot" value={HOME_SOCIAL_PROOF_TYPE} />
          <label>Customer count<input name="count" type="number" min="100" max="10000000" step="1" defaultValue={proof?.title ?? ""} placeholder="Verified count" required /></label>
          <label>Rating out of 5<input name="rating" type="number" min="0.1" max="5" step="0.1" defaultValue={proof?.eyebrow ?? ""} placeholder="Verified rating" required /></label>
          <label className="admin-checkbox"><input type="checkbox" name="visible" defaultChecked={Boolean(proof?.visible && proof.status === "ACTIVE")} /> Published and visible</label>
          <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label="Save customer proof" pendingLabel="Saving…" /></div>
        </form>
      </section>
    </>
  );
}

function TickerForm({ slot, heading, help, section, defaults, csrf, canEdit }: {
  slot: typeof HOME_TOP_TICKER_TYPE | typeof HOME_HERO_TICKER_TYPE;
  heading: string;
  help: string;
  section?: DawnContentSection;
  defaults: string[];
  csrf: string;
  canEdit: boolean;
}) {
  return (
    <section className="admin-panel admin-editor-panel">
      <div className="admin-panel-heading"><div><p className="admin-kicker">HOME PAGE / SLIDING BANNER</p><h2>{heading}</h2></div><span>{section?.visible && section.status === "ACTIVE" ? "Live" : "Using current default"}</span></div>
      <p className="admin-help">{help}</p>
      <form action={saveHomeHighlightAction} className="admin-form-grid">
        <CsrfField token={csrf} /><input type="hidden" name="slot" value={slot} />
        <label className="admin-field-wide">Messages, one per line<textarea name="messages" rows={6} maxLength={1500} defaultValue={section?.body || defaults.join("\n")} required /></label>
        <label className="admin-checkbox"><input type="checkbox" name="visible" defaultChecked={Boolean(section?.visible && section.status === "ACTIVE")} /> Published and visible</label>
        <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label={`Save ${heading.toLowerCase()}`} pendingLabel="Saving…" /></div>
      </form>
    </section>
  );
}
