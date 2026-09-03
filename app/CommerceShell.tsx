"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "../lib/catalog";
import type { StorefrontNavigationItem } from "../lib/storefront-navigation.server";
import type { PublicOffer } from "../lib/offers";
import { CartProvider, useCart } from "./cart-context";
import OfferCards from "./OfferCards";

const storeBenefits = [
  "Oversized fits for everyday streetwear",
  "240 GSM heavyweight cotton",
  "Free shipping on every order",
  "Hoodies upcoming",
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/dawnclothingin/", icon: <InstagramIcon /> },
  { label: "Facebook", href: "https://www.facebook.com/dawnclothingin/", icon: <FacebookIcon /> },
];

function headerNavigation(items: StorefrontNavigationItem[]) {
  const hiddenTitles = new Set(["T-SHIRTS", "T-SHIRT", "HOODIES", "HOODIE", "SIZE GUIDE"]);
  const filtered = items.filter((item) => {
    const title = item.title.toUpperCase();
    const url = item.url.toLowerCase();
    if (hiddenTitles.has(title)) return false;
    if (url.includes("/shop/t-shirts") || url.includes("/shop/hoodies")) return false;
    return true;
  });
  const next = filtered.length ? [...filtered] : [{ title: "SHOP", url: "/shop" }];
  if (!next.some((item) => item.url.replace(/\/$/, "") === "/idea")) {
    const shopIndex = next.findIndex((item) => {
      const title = item.title.toUpperCase();
      return item.url === "/shop" || title === "SHOP";
    });
    next.splice(shopIndex + 1, 0, { title: "IDEA BEHIND DAWN", url: "/idea" });
  }
  return next;
}

export default function CommerceShell({
  children,
  products,
  navigation,
  offers,
}: {
  products: Product[];
  navigation: StorefrontNavigationItem[];
  offers: PublicOffer[];
  children: ReactNode;
}) {
  return (
    <CartProvider products={products} offers={offers}>
      <CommerceShellContent products={products} navigation={navigation}>{children}</CommerceShellContent>
    </CartProvider>
  );
}

function CommerceShellContent({
  children,
  navigation,
}: {
  products: Product[];
  children: ReactNode;
  navigation: StorefrontNavigationItem[];
}) {
  const pathname = usePathname();
  const {
    cart,
    offers,
    cartOpen,
    error: cartError,
    featureStatus,
    busy: cartBusy,
    discountNotice,
    openCart,
    closeCart,
    updateLine,
    removeLine,
    applyDiscountCode,
    removeDiscountCode,
    reportError,
    startCheckout,
  } = useCart();
  const menuItems = headerNavigation(navigation);
  const isCartBusy = Boolean(cartBusy);
  // Shipping discounts remain Shopify checkout-only. Product/code savings still
  // appear in the BAG price breakdown.
  const visibleCartDiscounts =
    cart?.discounts.filter((discount) => discount.targetType !== "SHIPPING_LINE") ?? [];
  const cartCanCheckout = Boolean(
    cart &&
      cart.totalQuantity > 0 &&
      cart.lines.length > 0 &&
      cart.lines.every(
        (line) =>
          line.quantity > 0 &&
          line.availableForSale &&
          (line.quantityAvailable === null ||
            line.quantity <= line.quantityAvailable),
      ),
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [headerCompact, setHeaderCompact] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const cartTriggerRef = useRef<HTMLButtonElement>(null);
  const cartDrawerRef = useRef<HTMLElement>(null);
  const menuDrawerRef = useRef<HTMLElement>(null);
  const activeOverlayRef = useRef<"cart" | "menu" | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("bag") !== "open") return;

    url.searchParams.delete("bag");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    openCart();
  }, [openCart, pathname]);

  useEffect(() => {
    let frame = 0;
    const updateHeader = () => {
      setHeaderCompact(window.scrollY > 24);
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle(
      "no-scroll",
      cartOpen || menuOpen,
    );
    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [cartOpen, menuOpen]);

  useEffect(() => {
    const activeOverlay = cartOpen ? "cart" : menuOpen ? "menu" : null;
    const previousOverlay = activeOverlayRef.current;

    if (activeOverlay && activeOverlay !== previousOverlay) {
      if (!previousOverlay) {
        returnFocusRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : activeOverlay === "cart"
              ? cartTriggerRef.current
              : menuTriggerRef.current;
      }
      const drawer = activeOverlay === "cart" ? cartDrawerRef.current : menuDrawerRef.current;
      window.requestAnimationFrame(() => {
        drawer?.querySelector<HTMLElement>("button, a[href], [tabindex]:not([tabindex='-1'])")?.focus();
      });
    } else if (!activeOverlay && previousOverlay) {
      const returnTarget = returnFocusRef.current;
      window.requestAnimationFrame(() => {
        if (returnTarget?.isConnected) returnTarget.focus();
      });
      returnFocusRef.current = null;
    }

    activeOverlayRef.current = activeOverlay;
  }, [cartOpen, menuOpen]);

  useEffect(() => {
    const drawer = cartOpen ? cartDrawerRef.current : menuOpen ? menuDrawerRef.current : null;
    if (!drawer) return;

    const handleOverlayKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (cartOpen) closeCart();
        else setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ),
      );
      if (!focusable.length) {
        event.preventDefault();
        drawer.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || !drawer.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (activeElement === last || !drawer.contains(activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleOverlayKeyDown);
    return () => window.removeEventListener("keydown", handleOverlayKeyDown);
  }, [cartOpen, closeCart, menuOpen]);

  useEffect(() => {
    const closeMenuFrame = window.requestAnimationFrame(() =>
      setMenuOpen(false),
    );
    const revealItems = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const reveal = (item: HTMLElement) => {
      item.dataset.revealed = "true";
    };
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach(reveal);
      return () => window.cancelAnimationFrame(closeMenuFrame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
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

  const [homeIntro, setHomeIntro] = useState(pathname === "/");

  useLayoutEffect(() => {
    if (pathname !== "/") {
      setHomeIntro(false);
      document.body.classList.remove("home-intro");
      return;
    }
    if (document.documentElement.classList.contains("intro-passed")) {
      setHomeIntro(false);
      document.body.classList.remove("home-intro");
      return;
    }
    setHomeIntro(true);
    document.body.classList.add("home-intro");
    const syncIntro = () => {
      if (!document.documentElement.classList.contains("intro-passed")) return;
      setHomeIntro(false);
      document.body.classList.remove("home-intro");
      window.removeEventListener("scroll", syncIntro);
    };
    window.addEventListener("scroll", syncIntro, { passive: true });
    syncIntro();
    return () => {
      window.removeEventListener("scroll", syncIntro);
      document.body.classList.remove("home-intro");
    };
  }, [pathname]);
  useEffect(() => {
    document.body.classList.toggle("home-intro", homeIntro);
  }, [homeIntro]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="announcement" aria-label={storeBenefits.join(". ")}>
        <div className="announcement-track" aria-hidden="true">
          {[0, 1].map((set) => (
            <div className="announcement-set" key={set}>
              {storeBenefits.map((benefit) => (
                <span key={`${set}-${benefit}`}>
                  {benefit}
                  <i aria-hidden="true">✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header
        className={`site-header ${headerCompact ? "is-compact" : ""}`}
      >
        <button
          ref={menuTriggerRef}
          className="menu-trigger mobile-only"
          type="button"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          MENU
        </button>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {menuItems.map((item) => <Link href={item.url} key={`${item.title}-${item.url}`}>{item.title}</Link>)}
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
          <button
            ref={cartTriggerRef}
            type="button"
            className="cart-trigger"
            aria-label={
              featureStatus === "enabled"
                ? `Open bag with ${cart?.totalQuantity ?? 0} items`
                : "Ordering opens soon"
            }
            aria-expanded={cartOpen}
            onClick={openCart}
          >
            BAG{" "}
            <span>
              {featureStatus === "enabled"
                ? `(${cart?.totalQuantity ?? 0})`
                : featureStatus === "checking"
                  ? "(...)"
                  : "(SOON)"}
            </span>
          </button>
        </div>
      </header>

      <div className="route-stage" id="main-content" tabIndex={-1} key={pathname}>
        {children}
      </div>

      <footer className="site-footer">
        <span className="footer-wash" aria-hidden="true" />
        <div className="footer-top">
          <div className="footer-brand">
            <svg className="footer-sun" viewBox="0 0 360 95" aria-hidden="true">
              <path d="M125 61a55 55 0 0 1 110 0" fill="currentColor" />
              <path d="M15 78c53-10 108-15 165-15s112 5 165 15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <p className="footer-wordmark">DAWN</p>
            <p className="footer-tagline">Pehli roshni.</p>
            <p className="footer-blurb">
              240 GSM oversized T-shirts. Hoodies upcoming. Cut for everyday India.
            </p>
          </div>
          <nav className="footer-columns" aria-label="Footer navigation">
            <div>
              <p>Shop</p>
              <Link href="/shop">All shop</Link>
              <Link href="/shop/t-shirts">T-shirts</Link>
              <Link href="/shop/hoodies">Hoodies</Link>
              <Link href="/help/size-guide">Size guide</Link>
            </div>
            <div>
              <p>Help</p>
              <Link href="/contact-us">Contact us</Link>
              <Link href="/shipping-policy">Shipping</Link>
              <Link href="/return-exchange-policy">Returns &amp; exchanges</Link>
            </div>
            <div>
              <p>Company</p>
              <Link href="/about">About us</Link>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms-and-conditions">Terms</Link>
            </div>
          </nav>
        </div>
        <div className="footer-bar">
          <div className="footer-bottom">
            <span>&copy; 2026 DAWN CLOTHING</span>
            <span>UDAIPUR</span>
          </div>
          <div className="footer-socials">
            <p>FOLLOW</p>
            <div>
              {socialLinks.map((social) => (
                <a
                  href={social.href}
                  key={social.label}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`DAWN on ${social.label}`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          <p className="footer-locale">DESIGNED FOR INDIA</p>
        </div>
      </footer>

      <div
        className={`drawer-backdrop ${
          cartOpen || menuOpen ? "is-open" : ""
        }`}
        onClick={() => {
          closeCart();
          setMenuOpen(false);
        }}
        aria-hidden="true"
      />

      <aside
        ref={cartDrawerRef}
        className={`cart-drawer ${cartOpen ? "is-open" : ""}`}
        aria-hidden={!cartOpen}
        aria-labelledby="bag-drawer-title"
        aria-modal={cartOpen ? "true" : undefined}
        role="dialog"
        inert={!cartOpen}
        tabIndex={-1}
      >
        <div className="cart-drawer-scroll">
          <div className="drawer-header">
            <div>
              <p className="eyebrow dark">BAG</p>
              <h2 id="bag-drawer-title">
                {featureStatus === "enabled"
                  ? `${cart?.totalQuantity ?? 0} ${cart?.totalQuantity === 1 ? "item" : "items"}`
                  : "Preview"}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close bag"
            >
              CLOSE
            </button>
          </div>
          {featureStatus === "enabled" ? (
          <>
            <div className="cart-lines">
              {cartError ? (
                <p className="checkout-message error" role="alert">
                  {cartError}
                </p>
              ) : null}
              {!cartError && cart && cart.lines.length > 0 && !cartCanCheckout ? (
                <p className="checkout-message error" role="alert">
                  An item in your bag is no longer available. Remove it before
                  continuing to checkout.
                </p>
              ) : null}
              {!cart || cart.lines.length === 0 ? (
                <div className="empty-cart">
                  <p className="eyebrow dark">YOUR BAG IS EMPTY</p>
                  <h3>Nothing in here yet.</h3>
                  <p>Add a 240 GSM oversized tee and it will land here.</p>
                  <Link className="button button-light" href="/shop/t-shirts" onClick={closeCart}>
                    SHOP T-SHIRTS
                  </Link>
                </div>
              ) : (
                cart.lines.map((line) => {
                  const lineUnavailable =
                    !line.availableForSale ||
                    (line.quantityAvailable !== null &&
                      line.quantity > line.quantityAvailable);
                  const atStockLimit =
                    line.quantityAvailable !== null &&
                    line.quantity >= line.quantityAvailable;

                  return (
                  <article
                    className={`cart-line ${lineUnavailable ? "is-unavailable" : ""}`}
                    key={line.id}
                  >
                    {line.image ? (
                      <img
                        src={line.image.url}
                        alt={line.image.altText ?? line.title}
                        width={line.image.width ?? 240}
                        height={line.image.height ?? 240}
                      />
                    ) : (
                      <div aria-hidden="true" />
                    )}
                    <div className="cart-line-content">
                      <div className="cart-line-head">
                        <Link href={`/products/${line.handle}`} onClick={closeCart}>
                          <h3>{line.title}</h3>
                        </Link>
                        <strong>{formatCartMoney(line.total)}</strong>
                      </div>
                      <p>{line.variantTitle}</p>
                      <p>{formatCartMoney(line.unitPrice)} each</p>
                      {lineUnavailable ? (
                        <p className="line-availability">CURRENTLY UNAVAILABLE</p>
                      ) : null}
                      <div className="cart-line-actions">
                        <div
                          className={`quantity ${lineUnavailable ? "is-disabled" : ""}`}
                          aria-label={`Quantity for ${line.title}`}
                          aria-disabled={lineUnavailable}
                        >
                          <button
                            type="button"
                            disabled={isCartBusy || lineUnavailable}
                            aria-label={`Decrease ${line.title} quantity`}
                            onClick={() =>
                              line.quantity === 1
                                ? void removeLine(line.id)
                                : void updateLine(line.id, line.quantity - 1)
                            }
                          >
                            -
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            type="button"
                            disabled={isCartBusy || lineUnavailable}
                            aria-label={`Increase ${line.title} quantity`}
                            onClick={() => {
                              if (atStockLimit) {
                                reportError(
                                  "You already have the maximum available quantity for this size.",
                                );
                                return;
                              }
                              void updateLine(line.id, line.quantity + 1);
                            }}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-delete"
                          disabled={isCartBusy}
                          aria-label={`Delete ${line.title} ${line.variantTitle} from bag`}
                          title="Delete item"
                          onClick={() => void removeLine(line.id)}
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            width="18"
                            height="18"
                          >
                            <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </article>
                  );
                })
              )}
            </div>
            {cart && cart.lines.length > 0 ? (
            <div className="drawer-footer">
              <details className="discount-code-panel">
                    <summary><span>DISCOUNT CODE</span><span aria-hidden="true">+</span></summary>
                    <form
                      className="discount-code-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const code = discountCode.trim();
                        if (!code) return;
                        void applyDiscountCode(code).then((applied) => {
                          if (applied) setDiscountCode("");
                        });
                      }}
                    >
                      <label className="sr-only" htmlFor="bag-discount-code">Discount code</label>
                      <div>
                        <input
                          id="bag-discount-code"
                          value={discountCode}
                          onChange={(event) => setDiscountCode(event.target.value.toLocaleUpperCase("en-IN"))}
                          maxLength={50}
                          autoComplete="off"
                          placeholder="Enter code"
                        />
                        <button type="submit" disabled={isCartBusy || !discountCode.trim()}>APPLY</button>
                      </div>
                    </form>
                  </details>
                  {discountNotice ? (
                    <p className={`discount-notice is-${discountNotice.kind}`} role={discountNotice.kind === "error" ? "alert" : "status"}>
                      {discountNotice.text}
                    </p>
                  ) : null}
                  <OfferCards
                    offers={offers}
                    mode="bag"
                    appliedCodes={cart.appliedCodes}
                    appliedDiscounts={cart.discounts}
                    busy={isCartBusy}
                    onApply={(code) => void applyDiscountCode(code)}
                  />
              <div className="cart-price-details" aria-label="Price details">
                <div className="subtotal">
                  <span>BAG TOTAL</span>
                  <strong>{formatCartMoney(cart.preDiscountSubtotal)}</strong>
                </div>
                {visibleCartDiscounts.length ? visibleCartDiscounts.map((discount, index) => (
                  <div className="cart-discount-line" key={`${discount.type}-${discount.code ?? discount.title}-${index}`}>
                    <span>
                      <span>COUPON DISCOUNT</span>
                      <small>{discount.type === "automatic" ? "AUTO / " : ""}{discount.code ?? discount.title}</small>
                    </span>
                    <span>
                      -{formatCartMoney(discount.amount)}
                      {discount.code ? (
                        <button
                          type="button"
                          disabled={isCartBusy}
                          aria-label={`Remove discount ${discount.code}`}
                          onClick={() => void removeDiscountCode(discount.code!)}
                        >
                          REMOVE
                        </button>
                      ) : null}
                    </span>
                  </div>
                )) : (
                  <div className="cart-discount-line">
                    <span>COUPON DISCOUNT</span>
                    <span>- ₹0</span>
                  </div>
                )}
                <div className="cart-estimated-total">
                  <span>GRAND TOTAL</span>
                  <strong>{formatCartMoney(cart.total)}</strong>
                </div>
              </div>
              <p>Free shipping within India. Taxes are calculated at checkout.</p>
              <button
                className="checkout-button"
                type="button"
                disabled={isCartBusy || !cartCanCheckout}
                onClick={() => void startCheckout()}
              >
                {isCartBusy
                  ? "UPDATING..."
                  : "CONTINUE TO SECURE CHECKOUT"}
              </button>
            </div>
            ) : null}
          </>
        ) : featureStatus === "checking" ? (
          <div className="cart-lines launch-notice">
            <p className="eyebrow dark">CHECKING CART</p>
            <h3>One moment.</h3>
          </div>
        ) : (
          <>
            <div className="cart-lines launch-notice">
              <p className="eyebrow dark">BROWSE NOW / ORDER SOON</p>
              <h3>Bag opens with the drop.</h3>
              <p>
                Cart and checkout are opening soon. No orders are accepted during this preview.
              </p>
              <Link className="button button-light" href="/shop/t-shirts" onClick={closeCart}>
                SHOP T-SHIRTS
              </Link>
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
          </>
          )}
        </div>
      </aside>

      <aside
        ref={menuDrawerRef}
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
        aria-labelledby="mobile-navigation-title"
        aria-modal={menuOpen ? "true" : undefined}
        role="dialog"
        inert={!menuOpen}
        tabIndex={-1}
      >
        <div className="drawer-header">
          <h2 className="wordmark" id="mobile-navigation-title">DAWN</h2>
          <button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}>
            CLOSE
          </button>
        </div>
        <nav>
          {menuItems.map((item, index) => (
            <Link href={item.url} key={`${item.title}-${item.url}`}>
              {item.title} <span>{String(index + 1).padStart(2, "0")}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}

function InstagramIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="social-dot" cx="17.3" cy="6.8" r="1" /></svg>;
}

function FacebookIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 21v-8h2.8l.4-3.1h-3.2V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.1H7.7V13h2.9v8h3.2Z" /></svg>;
}

function formatCartMoney(
  money: { amount: string; currencyCode: string } | null | undefined,
) {
  if (!money) return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: money.currencyCode,
    maximumFractionDigits: 0,
  }).format(Number(money.amount));
}
