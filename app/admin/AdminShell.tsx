"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { AdminSession } from "../../lib/admin-auth";

const navigation = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/navigation", label: "Navigation" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminShell({
  admin,
  children,
  signOutHref,
}: {
  admin: AdminSession;
  children: ReactNode;
  signOutHref: string;
}) {
  const pathname = usePathname();

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link href="/admin" aria-label="DAWN admin overview">
            <span>DAWN</span>
            <small>CONTROL</small>
          </Link>
          <span className="admin-environment">PRIVATE</span>
        </div>

        <nav className="admin-navigation" aria-label="Admin navigation">
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === item.href
                : pathname.startsWith(item.href);

            return (
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={active ? "is-active" : undefined}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-account">
          <span className="admin-account-avatar" aria-hidden="true">
            {initials(admin.displayName)}
          </span>
          <div>
            <strong>{admin.displayName}</strong>
            <span>{admin.role}</span>
          </div>
          <a href={signOutHref}>Sign out</a>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <span>DAWN ADMIN</span>
            <strong>Store operations</strong>
          </div>
          <Link href="/" target="_blank">
            View store <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}

function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
