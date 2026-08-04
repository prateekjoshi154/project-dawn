import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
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

function stablePreviewAdminUrl(hostValue: string | null) {
  const host = (hostValue ?? "").split(":", 1)[0].toLowerCase();
  const branch = (process.env.DAWN_BUILD_BRANCH ?? "").trim().toLowerCase();
  const immutablePreview = host.match(/^([a-f0-9]{8})-(.+\.workers\.dev)$/);

  if (!immutablePreview || !branch || branch === "main") return null;

  const branchAlias = branch
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!branchAlias) return null;

  return `https://${branchAlias}-${immutablePreview[2]}/admin`;
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const requestHeaders = await headers();
  const stableAdminUrl = stablePreviewAdminUrl(requestHeaders.get("host"));
  if (stableAdminUrl) redirect(stableAdminUrl);

  return children;
}
