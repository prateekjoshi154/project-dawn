"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "../lib/catalog";

const storeBenefits = [
  "DAWN DROP 001 / PREVIEW",
  "230 GSM OVERSIZED T-SHIRTS",
  "ORDERS OPENING SOON",
  "ORIGINAL DAWN DESIGN",
];

export default function CommerceShell({
  children,
}: {
  products: Product[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [commerceNoticeOpen, setCommerceNoticeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const updateHeader = () => {
      const currentY = window.scrollY;
      const difference = currentY - lastScrollY.current;
      setHeaderCompact(currentY > 24);
      if (
        currentY < 80 ||
        difference < -5 ||
        commerceNoticeOpen ||
        menuOpen
      ) {
        setHeaderHidden(false);
      } else if (currentY > 120 && difference > 5) {
        setHeaderHidden(true);
      }
      lastScrollY.current = currentY;
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    lastScrollY.current = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [commerceNoticeOpen, menuOpen]);

  useEffect(() => {
    document.body.classList.toggle(
      "no-scroll",
      commerceNoticeOpen || menuOpen,
    );
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCommerceNoticeOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [commerceNoticeOpen, menuOpen]);

  useEffect(() => {
    const closeMenuFrame = window.requestAnimationFrame(() =>
      setMenuOpen(false),
    );
    const revealItems = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return () => window.cancelAnimationFrame(closeMenuFrame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    revealItems.forEach((item) => observer.observe(item));
    return () => {
      window.cancelAnimationFrame(closeMenuFrame);
      observer.disconnect();
    };
  }, [pathname]);

  return (
    <>
      <div className="announcement" aria-label={storeBenefits.join(". ")}>
        <div className="announcement-track" aria-hidden="true">
          {[0, 1].map((set) => (
            <div className="announcement-set" key={set}>
              {storeBenefits.map((benefit) => (
                <span key={`${set}-${benefit}`}>
                  {benefit}
                  <i>/</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header
        className={`site-header ${headerHidden ? "is-hidden" : ""} ${
          headerCompact ? "is-compact" : ""
        }`}
      >
        <button
          className="menu-trigger mobile-only"
          type="button"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          MENU
        </button>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/shop">NEW DROP</Link>
          <Link href="/shop/t-shirts">T-SHIRTS</Link>
          <Link href="/shop/hoodies">HOODIES</Link>
          <Link href="/studio">STUDIO</Link>
          <Link href="/collections/afterlight">AFTERLIGHT</Link>
          <Link href="/story">STORY</Link>
        </nav>
        <Link className="brand-logo" href="/" aria-label="DAWN home">
          <img
            src="/images/dawn-logo-header.png"
            alt=""
            width="360"
            height="154"
          />
          <span className="sr-only">DAWN</span>
        </Link>
        <div className="header-actions">
          <Link className="text-action desktop-only" href="/shop">
            SEARCH
          </Link>
          <button
            type="button"
            className="cart-trigger"
            aria-label="Ordering opens soon"
            aria-expanded={commerceNoticeOpen}
            onClick={() => setCommerceNoticeOpen(true)}
          >
            BAG <span>(SOON)</span>
          </button>
        </div>
      </header>

      <div className="route-stage" key={pathname}>
        {children}
      </div>

      <footer>
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/">
            DAWN
          </Link>
          <p>A new beginning, built for everyday India.</p>
        </div>
        <div className="footer-links">
          <div>
            <p>SHOP</p>
            <Link href="/shop">New drop</Link>
            <Link href="/shop/t-shirts">T-shirts</Link>
            <Link href="/shop/hoodies">Hoodies</Link>
            <Link href="/studio">Studio collection</Link>
          </div>
          <div>
            <p>DISCOVER</p>
            <Link href="/story">Our story</Link>
            <Link href="/collections/afterlight">
              Afterlight / Collection 002
            </Link>
            <Link href="/help/size-guide">Size guide</Link>
          </div>
          <div>
            <p>LEGAL / PROTOTYPE</p>
            <Link href="/story#security">Privacy approach</Link>
            <Link href="/story#security">Payment security</Link>
            <Link href="/story#service">Shipping and returns</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 DAWN / WORKING CONCEPT</span>
          <span>DESIGNED FOR INDIA</span>
        </div>
      </footer>

      <div
        className={`drawer-backdrop ${
          commerceNoticeOpen || menuOpen ? "is-open" : ""
        }`}
        onClick={() => {
          setCommerceNoticeOpen(false);
          setMenuOpen(false);
        }}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${commerceNoticeOpen ? "is-open" : ""}`}
        aria-hidden={!commerceNoticeOpen}
        aria-label="Ordering coming soon"
      >
        <div className="drawer-header">
          <h2>DROP 001 / PREVIEW</h2>
          <button
            type="button"
            onClick={() => setCommerceNoticeOpen(false)}
            aria-label="Close ordering notice"
          >
            CLOSE
          </button>
        </div>
        <div className="cart-lines launch-notice">
          <p className="eyebrow dark">BROWSE NOW / ORDER SOON</p>
          <h3>The first DAWN drop is available to preview.</h3>
          <p>
            Cart, secure Shopify checkout and online payments are being
            completed. No orders are accepted during this preview.
          </p>
        </div>
        <div className="drawer-footer">
          <p>
            Final inventory, delivery, returns and payment details will be
            confirmed before ordering opens.
          </p>
          <button className="checkout-button" type="button" disabled>
            CART &amp; CHECKOUT COMING SOON
          </button>
        </div>
      </aside>

      <aside
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
        aria-label="Mobile navigation"
      >
        <div className="drawer-header">
          <span className="wordmark">DAWN</span>
          <button type="button" onClick={() => setMenuOpen(false)}>
            CLOSE
          </button>
        </div>
        <nav>
          <Link href="/shop">
            NEW DROP <span>01</span>
          </Link>
          <Link href="/shop/t-shirts">
            T-SHIRTS <span>02</span>
          </Link>
          <Link href="/shop/hoodies">
            HOODIES <span>03</span>
          </Link>
          <Link href="/studio">
            STUDIO <span>04</span>
          </Link>
          <Link href="/collections/afterlight">
            AFTERLIGHT <span>05</span>
          </Link>
          <Link href="/story">
            STORY <span>06</span>
          </Link>
          <Link href="/help/size-guide">
            SIZE GUIDE <span>07</span>
          </Link>
        </nav>
      </aside>
    </>
  );
}
