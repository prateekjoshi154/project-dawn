"use client";

import Link from "next/link";
import { useEffect } from "react";
import { teeLineNav, type TeeLineId } from "../lib/shop-merchandising";

const BROWSE_ID = "shop-browse";

export function scrollToShopBrowse() {
  const node = document.getElementById(BROWSE_ID);
  if (!node) return;
  node.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Keeps filter clicks on the product rail instead of jumping to the page top. */
export function ShopBrowsePin({
  department,
  teeLine,
}: {
  department?: string;
  teeLine?: string;
}) {
  useEffect(() => {
    if (!department) return;
    const frame = window.requestAnimationFrame(() => {
      const node = document.getElementById(BROWSE_ID);
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      // Only nudge when the rail is clearly off-screen (new page landed at top).
      if (top > 120 || top < -20) {
        node.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [department, teeLine]);

  return null;
}

export function shopBrowseHref(href: string) {
  const [path] = href.split("#");
  return `${path}#${BROWSE_ID}`;
}

export default function LineBar({
  active = "all",
}: {
  active?: TeeLineId | "all";
}) {
  return (
    <nav className={`line-bar is-${active}`} aria-label="T-shirt lines">
      {teeLineNav(active).map((tab) => (
        <Link
          className={[tab.active ? "is-active" : "", "upcoming" in tab && tab.upcoming ? "is-upcoming" : "", `is-${tab.id}`].filter(Boolean).join(" ")}
          href={shopBrowseHref(tab.href)}
          key={tab.id}
          scroll={false}
          onClick={() => {
            if (tab.active) scrollToShopBrowse();
          }}
        >
          <strong>{tab.label}</strong>
          {"mark" in tab && tab.mark ? <span className="line-bar-mark">{tab.mark}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
