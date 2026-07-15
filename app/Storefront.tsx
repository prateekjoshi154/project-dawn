"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "../lib/catalog";

type CartLine = {
  productId: string;
  quantity: number;
  size: string;
};

type StorefrontProps = {
  products: Product[];
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function Storefront({ products }: StorefrontProps) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutState, setCheckoutState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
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
      { threshold: 0.14 },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", cartOpen || menuOpen);
    return () => document.body.classList.remove("no-scroll");
  }, [cartOpen, menuOpen]);

  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotalPaise = useMemo(
    () =>
      cart.reduce((total, line) => {
        const product = products.find((candidate) => candidate.id === line.productId);
        return total + (product?.pricePaise ?? 0) * line.quantity;
      }, 0),
    [cart, products],
  );

  function addToCart(product: Product) {
    const defaultSize = product.sizes.includes("M") ? "M" : product.sizes[0];
    setCart((current) => {
      const index = current.findIndex(
        (line) => line.productId === product.id && line.size === defaultSize,
      );
      if (index === -1) {
        return [...current, { productId: product.id, quantity: 1, size: defaultSize }];
      }
      return current.map((line, lineIndex) =>
        lineIndex === index ? { ...line, quantity: Math.min(5, line.quantity + 1) } : line,
      );
    });
    setCheckoutState("idle");
    setCartOpen(true);
  }

  function changeQuantity(index: number, delta: number) {
    setCart((current) =>
      current.flatMap((line, lineIndex) => {
        if (lineIndex !== index) return [line];
        const next = line.quantity + delta;
        return next < 1 ? [] : [{ ...line, quantity: Math.min(5, next) }];
      }),
    );
    setCheckoutState("idle");
  }

  async function prepareCheckout() {
    setCheckoutState("loading");
    setCheckoutMessage("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not prepare checkout");
      setCheckoutState("ready");
      setCheckoutMessage(result.message ?? "Checkout is ready.");
    } catch (error) {
      setCheckoutState("error");
      setCheckoutMessage(error instanceof Error ? error.message : "Could not prepare checkout");
    }
  }

  return (
    <main>
      <div className="announcement" aria-label="Store benefits">
        <span>FREE PAN-INDIA SHIPPING ABOVE ₹1,499</span>
        <span>COD AVAILABLE</span>
        <span>7-DAY RETURNS</span>
      </div>

      <header className="site-header">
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
          <a href="#drop">NEW DROP</a>
          <a href="#shop">SHOP</a>
          <a href="#story">STORY</a>
        </nav>
        <a className="wordmark" href="#top" aria-label="DAWN 01 home">
          DAWN<span>/01</span>
        </a>
        <div className="header-actions">
          <button type="button" className="text-action desktop-only" aria-label="Search products">
            SEARCH
          </button>
          <button
            type="button"
            className="cart-trigger"
            aria-label={`Open bag with ${itemCount} items`}
            onClick={() => setCartOpen(true)}
          >
            BAG <span>({itemCount})</span>
          </button>
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <img
          src="/images/hero-dawn01.png"
          alt="Two models wearing original oversized streetwear in a concrete setting"
          className="hero-image"
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">DROP 001 · AFTERIMAGE</p>
          <h1 id="hero-title">ORIGINALS FOR<br />EVERYDAY INDIA.</h1>
          <p className="hero-intro">
            Temporary name. Real point of view. Heavyweight essentials and original graphics built for the first metro and the last auto home.
          </p>
          <div className="hero-actions">
            <a className="button button-light" href="#shop">SHOP THE DROP</a>
            <a className="button button-ghost-light" href="#story">EXPLORE THE IDEA</a>
          </div>
        </div>
        <div className="scroll-orbit" aria-hidden="true">
          <span>SCROLL · DISCOVER · SCROLL ·</span>
        </div>
      </section>

      <section className="manifesto-strip" id="drop" data-reveal>
        <p>NOT MERCH.</p>
        <p>NOT MASS PRODUCED ENERGY.</p>
        <p>JUST GOOD CLOTHES WITH SOMETHING TO SAY.</p>
      </section>

      <section className="shop-section" id="shop" aria-labelledby="shop-title">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow dark">CURRENT CAPSULE · 04 PIECES</p>
            <h2 id="shop-title">DROP 001 / AFTERIMAGE</h2>
          </div>
          <p className="section-note">Original placeholder concepts. Every product, print, price and name can be replaced later.</p>
        </div>

        <div className="product-grid">
          {products.map((product, index) => (
            <article className="product-card" key={product.id} data-reveal style={{ "--delay": `${index * 70}ms` } as React.CSSProperties}>
              <div className="product-image-wrap">
                <img src={product.image} alt={`${product.name} in ${product.color}`} loading="lazy" />
                <span className="product-badge">{product.badge}</span>
                <button type="button" className="quick-add" onClick={() => addToCart(product)}>
                  QUICK ADD · M
                </button>
              </div>
              <div className="product-info">
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.subtitle}</p>
                  <p>{product.color}</p>
                </div>
                <p className="price">{money.format(product.pricePaise / 100)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="story-section" id="story">
        <div className="story-index" data-reveal>
          <span>01</span>
          <span>WHY THIS EXISTS</span>
        </div>
        <div className="story-copy" data-reveal>
          <h2>THE SYSTEM STAYS QUIET.<br />THE DROP GETS TO SPEAK.</h2>
          <p>
            DAWN/01 is a working label for an India-first clothing studio. The shell is deliberately editorial and monochrome, so each future collection can bring its own color, image language and attitude without redesigning the store.
          </p>
        </div>
        <div className="quality-grid" data-reveal>
          <article><span>240–420</span><p>GSM-led material clarity</p></article>
          <article><span>6</span><p>Inclusive launch sizes planned</p></article>
          <article><span>100%</span><p>Original design direction</p></article>
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-title">
        <div className="trust-title" data-reveal>
          <p className="eyebrow dark">BUILT FOR PAN-INDIA CONFIDENCE</p>
          <h2 id="trust-title">THE BORING DETAILS<br />SHOULD FEEL EXCELLENT.</h2>
        </div>
        <div className="trust-list" data-reveal>
          <article><span>01</span><div><h3>Secure payments</h3><p>Gateway-hosted payment fields, verified webhooks and no card data stored by us.</p></div></article>
          <article><span>02</span><div><h3>Clear fit information</h3><p>Garment measurements, model details and fit notes before every purchase.</p></div></article>
          <article><span>03</span><div><h3>Trackable delivery</h3><p>Serviceability, delivery expectations and order events visible from checkout onward.</p></div></article>
          <article><span>04</span><div><h3>Human returns</h3><p>Simple, explicit policies with a seven-day launch baseline and support that responds.</p></div></article>
        </div>
      </section>

      <section className="signup" data-reveal>
        <p className="eyebrow">THE NEXT DROP ARRIVES QUIETLY</p>
        <h2>GET THE SIGNAL.</h2>
        <form onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="email">Email address</label>
          <input id="email" type="email" placeholder="EMAIL ADDRESS" autoComplete="email" />
          <button type="submit">JOIN THE LIST</button>
        </form>
        <p className="consent">Prototype only—no address is currently stored. Consent and unsubscribe controls will be added with the real email provider.</p>
      </section>

      <footer>
        <div className="footer-brand">
          <a className="wordmark footer-wordmark" href="#top">DAWN<span>/01</span></a>
          <p>A temporary name for a permanent ambition.</p>
        </div>
        <div className="footer-links">
          <div><p>SHOP</p><a href="#shop">New drop</a><a href="#shop">T-shirts</a><a href="#shop">Layers</a><a href="#shop">Essentials</a></div>
          <div><p>HELP</p><a href="#trust-title">Track order</a><a href="#trust-title">Size guide</a><a href="#trust-title">Returns</a><a href="#trust-title">Contact</a></div>
          <div><p>LEGAL</p><a href="#trust-title">Privacy</a><a href="#trust-title">Terms</a><a href="#trust-title">Shipping</a><a href="#trust-title">Refunds</a></div>
        </div>
        <div className="footer-bottom"><span>© 2026 DAWN/01 · WORKING CONCEPT</span><span>DESIGNED FOR INDIA</span></div>
      </footer>

      <div className={`drawer-backdrop ${cartOpen || menuOpen ? "is-open" : ""}`} onClick={() => { setCartOpen(false); setMenuOpen(false); }} aria-hidden="true" />

      <aside className={`cart-drawer ${cartOpen ? "is-open" : ""}`} aria-hidden={!cartOpen} aria-label="Shopping bag">
        <div className="drawer-header"><h2>YOUR BAG / {itemCount}</h2><button type="button" onClick={() => setCartOpen(false)} aria-label="Close bag">CLOSE</button></div>
        <div className="cart-lines">
          {cart.length === 0 ? <p className="empty-cart">Your bag is waiting for a point of view.</p> : cart.map((line, index) => {
            const product = products.find((candidate) => candidate.id === line.productId);
            if (!product) return null;
            return <article className="cart-line" key={`${line.productId}-${line.size}`}>
              <img src={product.image} alt="" />
              <div className="cart-line-copy"><h3>{product.name}</h3><p>SIZE {line.size}</p><p>{money.format(product.pricePaise / 100)}</p><div className="quantity"><button type="button" onClick={() => changeQuantity(index, -1)} aria-label={`Remove one ${product.name}`}>−</button><span>{line.quantity}</span><button type="button" onClick={() => changeQuantity(index, 1)} aria-label={`Add one ${product.name}`}>+</button></div></div>
            </article>;
          })}
        </div>
        <div className="drawer-footer">
          <div className="subtotal"><span>SUBTOTAL</span><strong>{money.format(subtotalPaise / 100)}</strong></div>
          <p>Shipping and payment eligibility are validated on the server.</p>
          <button className="checkout-button" type="button" disabled={cart.length === 0 || checkoutState === "loading"} onClick={prepareCheckout}>
            {checkoutState === "loading" ? "VALIDATING…" : "PREPARE SECURE CHECKOUT"}
          </button>
          {checkoutMessage && <p className={`checkout-message ${checkoutState}`}>{checkoutMessage}</p>}
        </div>
      </aside>

      <aside className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} aria-label="Mobile navigation">
        <div className="drawer-header"><span className="wordmark">DAWN/01</span><button type="button" onClick={() => setMenuOpen(false)}>CLOSE</button></div>
        <nav><a href="#drop" onClick={() => setMenuOpen(false)}>NEW DROP <span>01</span></a><a href="#shop" onClick={() => setMenuOpen(false)}>SHOP <span>02</span></a><a href="#story" onClick={() => setMenuOpen(false)}>STORY <span>03</span></a><a href="#trust-title" onClick={() => setMenuOpen(false)}>HELP <span>04</span></a></nav>
      </aside>
    </main>
  );
}
