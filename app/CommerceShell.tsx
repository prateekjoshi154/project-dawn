"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Product } from "../lib/catalog";

type CartLine = { productId: string; quantity: number; size: string };
type CartContextValue = {
  addToCart: (product: Product, size?: string) => void;
  openCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = "dawn-prototype-cart";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const storeBenefits = [
  "FREE PAN-INDIA SHIPPING ABOVE ₹1,499",
  "SECURE ONLINE PAYMENTS",
  "7-DAY RETURNS",
  "ORIGINAL DAWN DESIGN",
];

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CommerceShell");
  return context;
}

export default function CommerceShell({ products, children }: { products: Product[]; children: ReactNode }) {
  const pathname = usePathname();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const [checkoutState, setCheckoutState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const lastScrollY = useRef(0);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartLine[];
        if (Array.isArray(saved)) {
          setCart(saved.filter((line) =>
            typeof line?.productId === "string" &&
            typeof line?.size === "string" &&
            Number.isInteger(line?.quantity) &&
            line.quantity > 0 &&
            line.quantity <= 5 &&
            products.some((product) => product.id === line.productId && product.sizes.includes(line.size)),
          ));
        }
      } catch {
        localStorage.removeItem(CART_KEY);
      } finally {
        setCartReady(true);
      }
    });
    return () => { cancelled = true; };
  }, [products]);

  useEffect(() => {
    if (cartReady) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, cartReady]);

  useEffect(() => {
    let frame = 0;
    const updateHeader = () => {
      const currentY = window.scrollY;
      const difference = currentY - lastScrollY.current;
      setHeaderCompact(currentY > 24);
      if (currentY < 80 || difference < -5 || cartOpen || menuOpen) {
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
    document.body.classList.toggle("no-scroll", cartOpen || menuOpen);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [cartOpen, menuOpen]);

  useEffect(() => {
    const closeMenuFrame = window.requestAnimationFrame(() => setMenuOpen(false));
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return () => window.cancelAnimationFrame(closeMenuFrame);
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    revealItems.forEach((item) => observer.observe(item));
    return () => {
      window.cancelAnimationFrame(closeMenuFrame);
      observer.disconnect();
    };
  }, [pathname]);

  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotalPaise = useMemo(() => cart.reduce((total, line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return total + (product?.pricePaise ?? 0) * line.quantity;
  }, 0), [cart, products]);

  function addToCart(product: Product, requestedSize?: string) {
    const size = requestedSize && product.sizes.includes(requestedSize)
      ? requestedSize
      : product.sizes.includes("M") ? "M" : product.sizes[0];
    setCart((current) => {
      const index = current.findIndex((line) => line.productId === product.id && line.size === size);
      if (index === -1) return [...current, { productId: product.id, quantity: 1, size }];
      return current.map((line, lineIndex) => lineIndex === index
        ? { ...line, quantity: Math.min(5, line.quantity + 1) }
        : line,
      );
    });
    setCheckoutState("idle");
    setCheckoutMessage("");
    setCartOpen(true);
  }

  function changeQuantity(index: number, delta: number) {
    setCart((current) => current.flatMap((line, lineIndex) => {
      if (lineIndex !== index) return [line];
      const next = line.quantity + delta;
      return next < 1 ? [] : [{ ...line, quantity: Math.min(5, next) }];
    }));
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
    <CartContext.Provider value={{ addToCart, openCart: () => setCartOpen(true) }}>
      <div className="announcement" aria-label={storeBenefits.join(". ")}>
        <div className="announcement-track" aria-hidden="true">
          {[0, 1].map((set) => (
            <div className="announcement-set" key={set}>
              {storeBenefits.map((benefit) => <span key={`${set}-${benefit}`}>{benefit}<i>/</i></span>)}
            </div>
          ))}
        </div>
      </div>

      <header className={`site-header ${headerHidden ? "is-hidden" : ""} ${headerCompact ? "is-compact" : ""}`}>
        <button className="menu-trigger mobile-only" type="button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>MENU</button>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/shop">NEW DROP</Link>
          <Link href="/shop/t-shirts">T-SHIRTS</Link>
          <Link href="/shop/hoodies">HOODIES</Link>
          <Link href="/studio">STUDIO</Link>
          <Link href="/collections/afterlight">AFTERLIGHT</Link>
          <Link href="/story">STORY</Link>
        </nav>
        <Link className="brand-logo" href="/" aria-label="DAWN home">
          <img src="/images/dawn-logo-header.png" alt="" width="360" height="154" />
          <span className="sr-only">DAWN</span>
        </Link>
        <div className="header-actions">
          <Link className="text-action desktop-only" href="/shop">SEARCH</Link>
          <button type="button" className="cart-trigger" aria-label={`Open bag with ${itemCount} items`} onClick={() => setCartOpen(true)}>BAG <span>({itemCount})</span></button>
        </div>
      </header>

      <div className="route-stage" key={pathname}>{children}</div>

      <footer>
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/">DAWN</Link>
          <p>A new beginning, built for everyday India.</p>
        </div>
        <div className="footer-links">
          <div><p>SHOP</p><Link href="/shop">New drop</Link><Link href="/shop/t-shirts">T-shirts</Link><Link href="/shop/hoodies">Hoodies</Link><Link href="/studio">Studio collection</Link></div>
          <div><p>DISCOVER</p><Link href="/story">Our story</Link><Link href="/collections/afterlight">Afterlight / Collection 002</Link><Link href="/help/size-guide">Size guide</Link></div>
          <div><p>LEGAL / PROTOTYPE</p><Link href="/story#security">Privacy approach</Link><Link href="/story#security">Payment security</Link><Link href="/story#service">Shipping and returns</Link></div>
        </div>
        <div className="footer-bottom"><span>&copy; 2026 DAWN / WORKING CONCEPT</span><span>DESIGNED FOR INDIA</span></div>
      </footer>

      <div className={`drawer-backdrop ${cartOpen || menuOpen ? "is-open" : ""}`} onClick={() => { setCartOpen(false); setMenuOpen(false); }} aria-hidden="true" />

      <aside className={`cart-drawer ${cartOpen ? "is-open" : ""}`} aria-hidden={!cartOpen} aria-label="Shopping bag">
        <div className="drawer-header"><h2>YOUR BAG / {itemCount}</h2><button type="button" onClick={() => setCartOpen(false)} aria-label="Close bag">CLOSE</button></div>
        <div className="cart-lines">
          {cart.length === 0 ? <p className="empty-cart">Your bag is waiting for a point of view.</p> : cart.map((line, index) => {
            const product = products.find((candidate) => candidate.id === line.productId);
            if (!product) return null;
            return <article className="cart-line" key={`${line.productId}-${line.size}`}>
              <Link href={`/products/${product.slug}`} onClick={() => setCartOpen(false)}><img src={product.image} alt="" /></Link>
              <div className="cart-line-copy"><Link href={`/products/${product.slug}`} onClick={() => setCartOpen(false)}><h3>{product.name}</h3></Link><p>SIZE {line.size}</p><p>{money.format(product.pricePaise / 100)}</p><div className="quantity"><button type="button" onClick={() => changeQuantity(index, -1)} aria-label={`Remove one ${product.name}`}>-</button><span>{line.quantity}</span><button type="button" onClick={() => changeQuantity(index, 1)} aria-label={`Add one ${product.name}`}>+</button></div></div>
            </article>;
          })}
        </div>
        <div className="drawer-footer">
          <div className="subtotal"><span>SUBTOTAL</span><strong>{money.format(subtotalPaise / 100)}</strong></div>
          <p>Shipping and secure online payment eligibility are validated on the server.</p>
          <button className="checkout-button" type="button" disabled={cart.length === 0 || checkoutState === "loading"} onClick={prepareCheckout}>{checkoutState === "loading" ? "VALIDATING..." : "PREPARE SECURE CHECKOUT"}</button>
          {checkoutMessage && <p className={`checkout-message ${checkoutState}`}>{checkoutMessage}</p>}
        </div>
      </aside>

      <aside className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} aria-label="Mobile navigation">
        <div className="drawer-header"><span className="wordmark">DAWN</span><button type="button" onClick={() => setMenuOpen(false)}>CLOSE</button></div>
        <nav><Link href="/shop">NEW DROP <span>01</span></Link><Link href="/shop/t-shirts">T-SHIRTS <span>02</span></Link><Link href="/shop/hoodies">HOODIES <span>03</span></Link><Link href="/studio">STUDIO <span>04</span></Link><Link href="/collections/afterlight">AFTERLIGHT <span>05</span></Link><Link href="/story">STORY <span>06</span></Link><Link href="/help/size-guide">SIZE GUIDE <span>07</span></Link></nav>
      </aside>
    </CartContext.Provider>
  );
}
