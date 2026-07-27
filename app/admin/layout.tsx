import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import AdminShell from "./AdminShell";
import "./admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  // The retired Cloudflare Access/D1 identity layer is intentionally gone.
  // Until Shopify-backed sessions are implemented, fail closed in deployment.
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <AdminShell
      admin={{ displayName: "DAWN local preview", role: "Content editor" }}
    >
      {children}
    </AdminShell>
  );
}
