"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "../lib/catalog";
import { CartProvider, useCart } from "./cart-context";

const storeBenefits = [
  "DAWN DROP 001 / PREVIEW",
  "230 GSM OVERSIZED T-SHIRTS",
  "ORDERS OPENING SOON",
  "ORIGINAL DAWN DESIGN",
];

export default function CommerceShell({
  children,
  products,
}: {
  products: Product[];
  children: ReactNode;
}) {
  return (
    <CartProvider products={products}>
      <CommerceShellContent products={products}>{children}</CommerceShellContent>
    </CartProvider>
  );
}

function CommerceShellContent({
  children,
}: {
  products: Product[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const {
    cart,
    cartOpen,
    error: cartError,
    featureStatus,
    busy: cartBusy,
    openCart,
    closeCart,
    updateLine,
    removeLine,
    reportError,
    startCheckout,
  } = useCart();
  const isCartBusy = Boolean(cartBusy);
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
  const [headerHidden, setHeaderHidden] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const lastScrollY = useRef(0);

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
      const currentY = window.scrollY;
      const difference = currentY - lastScrollY.current;
      setHeaderCompact(currentY > 24);
      if (
        currentY < 80 ||
        difference < -5 ||
        cartOpen ||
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
  }, [cartOpen, menuOpen]);

  useEffect(() => {
    document.body.classList.toggle(
      "no-scroll",
      cartOpen || menuOpen,
    );
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [cartOpen, closeCart, menuOpen]);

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
          cartOpen || menuOpen ? "is-open" : ""
        }`}
        onClick={() => {
          closeCart();
          setMenuOpen(false);
        }}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${cartOpen ? "is-open" : ""}`}
        aria-hidden={!cartOpen}
        aria-label={featureStatus === "enabled" ? "Shopping bag" : "Ordering coming soon"}
      >
        <div className="drawer-header">
          <h2>
            {featureStatus === "enabled"
              ? `YOUR BAG / ${cart?.totalQuantity ?? 0}`
              : "DROP 001 / PREVIEW"}
          </h2>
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
                  <h3>Choose a piece from Drop 001.</h3>
                  <Link href="/shop" onClick={closeCart}>
                    SHOP THE DROP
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
                      <Link href={`/products/${line.handle}`} onClick={closeCart}>
                        <h3>{line.title}</h3>
                      </Link>
                      <p>{line.variantTitle}</p>
                      <p>{formatCartMoney(line.unitPrice)}</p>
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
            <div className="drawer-footer">
              <div className="subtotal">
                <span>SUBTOTAL</span>
                <strong>{formatCartMoney(cart?.subtotal)}</strong>
              </div>
              <p>Taxes and delivery are calculated during secure Shopify checkout.</p>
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
          </>
        )}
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
