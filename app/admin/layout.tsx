import type { Metadata } from "next";
import type { ReactNode } from "react";
import { chatGPTSignOutPath } from "../chatgpt-auth";
import { requireAdmin } from "../../lib/admin-auth";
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
  const admin = await requireAdmin("/admin");

  return (
    <AdminShell
      admin={admin}
      signOutHref={chatGPTSignOutPath("/")}
    >
      {children}
    </AdminShell>
  );
}
