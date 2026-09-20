import {
  getAdminAuthConfigurationStatus,
  getAdminSession,
} from "@/lib/admin/auth.server";
import { redirect } from "next/navigation";
import { AdminNotice } from "../AdminNotice";
import { loginAction } from "./actions";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getAdminSession()) redirect("/admin");
  const { error } = await searchParams;
  const configuration = getAdminAuthConfigurationStatus();
  const ready =
    configuration.sessionSecretConfigured &&
    configuration.passwordConfigured &&
    configuration.allowedEmailCount > 0 &&
    configuration.ownerEmailCount > 0;

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <strong>DAWN</strong><span>CONTROL</span>
        </div>
        <p className="admin-kicker">PRIVATE CONTENT PLATFORM</p>
        <h1>Sign in.</h1>
        <p>Presentation controls only. Products, inventory and orders remain in Shopify.</p>
        <AdminNotice error={error} />
        {!ready ? (
          <p className="admin-alert is-error">
            Admin access is closed until the server-only session secret, password, allowlist and owner assignment are configured.
          </p>
        ) : null}
        <form action={loginAction} className="admin-form-stack">
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" minLength={12} required /></label>
          <button className="admin-primary-action" type="submit" disabled={!ready}>Sign in</button>
        </form>
      </section>
    </main>
  );
}
