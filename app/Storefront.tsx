"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "../lib/catalog";
import type { DawnContentSection } from "../lib/admin/content-model";
import DepartmentBar from "./DepartmentBar";
import ProductPriceGrid from "./ProductPriceGrid";

export default function Storefront({
  products,
}: {
  products: Product[];
  sections: DawnContentSection[];
}) {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const dismissIntro = () => {
      if (window.scrollY < 28) return;
      setShowIntro(false);
      document.body.classList.remove("home-intro");
      window.removeEventListener("scroll", dismissIntro);
      window.requestAnimationFrame(() => window.scrollTo(0, 0));
    };
    window.addEventListener("scroll", dismissIntro, { passive: true });
    return () => window.removeEventListener("scroll", dismissIntro);
  }, []);

  return (
    <main className={`home-page ${showIntro ? "has-intro" : "intro-done"}`}>
      {showIntro ? (
        <section className="hero is-intro" id="top" aria-labelledby="hero-title">
          <div className="hero-copy is-brand is-intro">
            <svg className="hero-brand-mark" viewBox="0 0 360 95" aria-hidden="true">
              <path d="M125 61a55 55 0 0 1 110 0" fill="#FA1A10" />
              <path d="M15 78c53-10 108-15 165-15s112 5 165 15" fill="none" stroke="#FA1A10" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <h1 id="hero-title">DAWN</h1>
          </div>
        </section>
      ) : null}

      <DepartmentBar active="t-shirts" />

      <section className="shop-section" id="shop" aria-labelledby="shop-title">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow dark">T-SHIRT / 240 GSM OVERSIZED</p>
            <h2 id="shop-title">The tees</h2>
          </div>
          <div className="section-side">
            <Link className="inline-link" href="/shop/t-shirts">VIEW ALL T-SHIRTS <span>&#8599;</span></Link>
          </div>
        </div>
        <ProductPriceGrid products={products} />
      </section>

      <section className="home-hoodie" aria-labelledby="hoodie-title">
        <div className="home-hoodie-copy">
          <p className="eyebrow dark">HOODIE / UPCOMING</p>
          <h2 id="hoodie-title">The next layer is coming.</h2>
          <p>Same oversized attitude. Until it lands, the 240 GSM tee is the daily layer.</p>
          <Link className="button button-light" href="/shop/hoodies">SEE THE HOODIE</Link>
        </div>
        <div className="home-hoodie-visual" aria-hidden="true">
          <img src="/images/editorial/studio-orbit.webp" alt="" />
        </div>
      </section>
    </main>
  );
}
