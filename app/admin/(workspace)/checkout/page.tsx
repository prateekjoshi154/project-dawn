import { headers } from "next/headers";
import { requireAdminSession } from "@/lib/admin/auth.server";
import { getMagicConfiguration } from "@/lib/checkout/razorpay.server";
import { getCheckoutPreference } from "@/lib/checkout/settings.server";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { saveCheckoutAction } from "./actions";

export default async function CheckoutSettingsPage({ searchParams }: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message, requestHeaders] = await Promise.all([requireAdminSession(), searchParams, headers()]);
  const host = requestHeaders.get("host") ?? "";
  const preference = await getCheckoutPreference(host);
  let ready = false;
  try { ready = Boolean(getMagicConfiguration()); } catch { /* Show setup status without exposing credentials. */ }
  return <>
    <AdminPageHeading eyebrow="CHECKOUT" title="Checkout settings.">
      Choose where customers complete their purchase after clicking checkout.
    </AdminPageHeading>
    <AdminNotice saved={message.saved} error={message.error} />
    <section className="admin-panel admin-editor-panel">
      <div className="admin-panel-heading"><h2>Checkout experience</h2><span>Owner only</span></div>
      <p className="admin-help">This setting applies only to {host}. Preview and live websites have separate settings.</p>
      {!preference.readable && <p role="status">Saved settings could not be read. Native Shopify checkout remains the fallback.</p>}
      {!ready && <p role="status">Magic checkout is awaiting setup for this environment. Native checkout is available.</p>}
      <form action={saveCheckoutAction}>
        <CsrfField token={session.csrf} />
        <fieldset disabled={session.role !== "owner"}>
          <legend>Choose checkout</legend>
          <label className="admin-checkbox"><input type="radio" name="provider" value="native" defaultChecked={preference.provider === "native"} /> Native — continue to Shopify checkout</label>
          <label className="admin-checkbox"><input type="radio" name="provider" value="razorpay" defaultChecked={preference.provider === "razorpay"} disabled={!ready} /> Magic — open Razorpay checkout as a pop-up</label>
        </fieldset>
        <p className="admin-help">Changing this setting affects new checkout attempts. Payments already started can still finish.</p>
        <AdminSubmitButton disabled={session.role !== "owner"} label="Save checkout preference" />
      </form>
    </section>
  </>;
}
