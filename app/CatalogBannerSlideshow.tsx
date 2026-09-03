"use client";

import { useEffect, useState } from "react";

export type CatalogBannerSlide = {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  body: string;
  mark: string;
};

const INTERVAL_MS = 3000;

export default function CatalogBannerSlideshow({
  images,
  label = "Shop banner",
}: {
  images: CatalogBannerSlide[];
  label?: string;
}) {
  const slides = images.filter((image) => image.src);
  const slideKey = slides.map((slide) => slide.src).join("|");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = slides[active] ?? slides[0];

  useEffect(() => {
    setActive(0);
  }, [slideKey]);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((currentIndex) => (currentIndex + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, slideKey, slides.length]);

  if (!slides.length || !current) return null;

  return (
    <div
      className="catalog-banner-slideshow"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      {slides.map((slide, index) => (
        <img
          key={`${slide.src}-${index}`}
          className={index === active ? "is-active" : undefined}
          src={slide.src}
          alt={slide.alt}
          aria-hidden={index === active ? undefined : true}
          loading={index === 0 ? "eager" : "lazy"}
          decoding="async"
        />
      ))}
      <span className="catalog-banner-shade" aria-hidden="true" />
      {current.mark ? (
        <span className="line-banner-mark catalog-banner-slide-mark" aria-hidden="true" key={`mark-${active}`}>
          {current.mark}
        </span>
      ) : null}
      <div className="catalog-banner-copy catalog-banner-slide-copy" key={`copy-${active}`}>
        <p className="eyebrow">{current.eyebrow}</p>
        <h1>{current.title}</h1>
        {current.body ? <p>{current.body}</p> : null}
      </div>
      {slides.length > 1 ? (
        <div className="catalog-banner-dots" role="tablist" aria-label={`${label} slides`}>
          {slides.map((slide, index) => (
            <button
              key={`${slide.src}-dot`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show image ${index + 1} of ${slides.length}`}
              className={index === active ? "is-active" : undefined}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
