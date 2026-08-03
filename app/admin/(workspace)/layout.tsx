import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import AdminShell from "../AdminShell";
import {
  clearAdminSession,
  requireAdminSession,
} from "@/lib/admin/auth.server";

export default async function AdminWorkspaceLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminSession();

  async function logoutAction() {
    "use server";
    await clearAdminSession();
    redirect("/admin/login");
  }

  return (
    <AdminShell
      admin={{ displayName: session.email, role: session.role }}
      logoutAction={logoutAction}
    >
      {children}
    </AdminShell>
  );
}
