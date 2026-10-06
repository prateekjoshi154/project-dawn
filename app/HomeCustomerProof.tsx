"use client";

import { useEffect, useRef } from "react";

export default function HomeCustomerProof({ count, rating }: { count: number; rating: number }) {
  const sectionRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLElement>(null);
  const finalCount = `${count.toLocaleString("en-IN")}+`;

  useEffect(() => {
    const section = sectionRef.current;
    const number = countRef.current;
    if (!section || !number || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const from = Math.min(100, count);
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / 3500);
        const eased = 1 - Math.pow(1 - progress, 3);
        number.textContent = `${Math.round(from + (count - from) * eased).toLocaleString("en-IN")}+`;
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      number.textContent = `${from.toLocaleString("en-IN")}+`;
      frame = requestAnimationFrame(step);
    }, { threshold: 0.35 });
    observer.observe(section);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <section className="home-customer-proof" ref={sectionRef} aria-label={`Trusted by ${finalCount} cultured humans and counting. Customer rating ${rating} out of 5.`}>
      <div className="home-customer-proof-side"><strong>240 GSM</strong><span>Feel good fabric</span></div>
      <div className="home-customer-proof-center">
        <span className="home-customer-proof-kicker">TRUSTED BY</span>
        <strong ref={countRef} aria-hidden="true">{finalCount}</strong>
        <span>Cultured Humans and counting</span>
      </div>
      <div className="home-customer-proof-side home-customer-proof-rating"><strong>{rating.toFixed(1)} <span aria-hidden="true">★</span></strong><span>Rating</span></div>
    </section>
  );
}
