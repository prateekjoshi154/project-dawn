import type { ReactNode } from "react";

export function AdminNotice({
  saved,
  error,
}: {
  saved?: string;
  error?: string;
}) {
  if (!saved && !error) return null;
  return (
    <p className={`admin-alert ${error ? "is-error" : "is-success"}`}>
      {error || saved}
    </p>
  );
}

export function AdminPageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-kicker">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function CsrfField({ token }: { token: string }) {
  return <input name="csrf" type="hidden" value={token} />;
}
