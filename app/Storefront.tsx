"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Survives client navigations; resets on full page reload. */
let introDismissedThisLoad = false;

export default function Storefront({
  shop,
}: {
  shop: ReactNode;
}) {
  const lockedRef = useRef(!introDismissedThisLoad);
  const animatingRef = useRef(false);
  const wheelDeltaRef = useRef(0);
  const [showIntro, setShowIntro] = useState(() => !introDismissedThisLoad);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const finishUnlock = () => {
      introDismissedThisLoad = true;
      lockedRef.current = false;
      animatingRef.current = false;
      wheelDeltaRef.current = 0;
      document.documentElement.classList.add("intro-passed");
      document.documentElement.classList.remove("intro-locked");
      document.body.classList.remove("home-intro");
      setLeaving(false);
      setShowIntro(false);
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "auto" }));
    };

    if (introDismissedThisLoad) {
      document.documentElement.classList.add("intro-passed");
      document.body.classList.remove("home-intro");
      document.documentElement.classList.remove("intro-locked");
      setShowIntro(false);
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }

    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.body.classList.add("home-intro");
    document.documentElement.classList.add("intro-locked");
    document.documentElement.classList.remove("intro-passed");

    const enterShop = () => {
      if (!lockedRef.current || animatingRef.current) return;
      animatingRef.current = true;
      lockedRef.current = false;
      document.documentElement.classList.remove("intro-locked");
      setLeaving(true);
      window.setTimeout(finishUnlock, 780);
    };

    const onWheel = (event: WheelEvent) => {
      if (!lockedRef.current) return;
      event.preventDefault();
      if (event.deltaY <= 0) {
        wheelDeltaRef.current = 0;
        return;
      }
      wheelDeltaRef.current += event.deltaY;
      if (wheelDeltaRef.current < 90) return;
      enterShop();
    };

    let touchStartY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!lockedRef.current) return;
      const currentY = event.touches[0]?.clientY ?? 0;
      if (touchStartY - currentY < 56) return;
      event.preventDefault();
      enterShop();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!lockedRef.current) return;
      if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " " || event.key === "Enter") {
        event.preventDefault();
        enterShop();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("intro-locked");
    };
  }, []);

  return (
    <div
      className={[
        "home-page",
        showIntro ? "has-intro" : "",
        leaving ? "is-leaving" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showIntro ? (
        <section className="hero is-intro is-glitch is-desi" id="top" aria-labelledby="hero-title">
          <picture className="intro-media">
            <img src="/images/editorial/hero-dawn.webp" alt="First light over the city" fetchPriority="high" />
          </picture>
          <span className="intro-shade" aria-hidden="true" />
          <span className="intro-vignette" aria-hidden="true" />
          <span className="intro-scan" aria-hidden="true" />
          <p className="intro-devanagari" aria-hidden="true">सवेरा</p>
          <div className="hero-copy is-brand is-intro">
            <div className="intro-glitch">
              <svg className="hero-brand-mark" viewBox="0 0 360 95" aria-hidden="true">
                <path d="M125 61a55 55 0 0 1 110 0" fill="#FA1A10" />
                <path d="M15 78c53-10 108-15 165-15s112 5 165 15" fill="none" stroke="#FA1A10" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <h1 id="hero-title" data-glitch="DAWN">DAWN</h1>
            </div>
            <p className="intro-line">Pehli roshni.</p>
            <p className="intro-scroll" aria-hidden="true">
              <span className="intro-scroll-mark" />
              SCROLL
            </p>
          </div>
        </section>
      ) : null}
      <div className="home-shop">{shop}</div>
    </div>
  );
}
