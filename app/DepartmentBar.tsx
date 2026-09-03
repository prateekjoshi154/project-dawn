"use client";

import Link from "next/link";
import { departmentNav, type DepartmentId } from "../lib/shop-merchandising";
import { scrollToShopBrowse, shopBrowseHref } from "./LineBar";

export default function DepartmentBar({
  active,
  sticky = true,
}: {
  active: DepartmentId;
  sticky?: boolean;
}) {
  return (
    <nav
      className={`department-bar ${sticky ? "is-sticky" : ""}`}
      aria-label="T-shirt and hoodie"
    >
      {departmentNav(active).map((tab) => (
        <Link
          className={[tab.active ? "is-active" : "", tab.upcoming ? "is-upcoming" : ""].filter(Boolean).join(" ")}
          href={shopBrowseHref(tab.href)}
          key={tab.href}
          scroll={false}
          onClick={() => {
            if (tab.active) scrollToShopBrowse();
          }}
        >
          <strong>{tab.label}</strong>
          {tab.mark ? <span className="department-bar-mark" aria-hidden="true">{tab.mark}</span> : null}
          {tab.upcoming ? <span>UPCOMING</span> : tab.note ? <span>{tab.note}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
