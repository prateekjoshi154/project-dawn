"use client";

import { useEffect, useState } from "react";
import type { CartDiscountView } from "../lib/cart";
import type { PublicOffer } from "../lib/offers";

function normalizedOfferName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleUpperCase("en-IN");
}

export default function OfferCards({
  offers,
  mode,
  appliedCodes = [],
  appliedDiscounts = [],
  busy = false,
  onApply,
}: {
  offers: PublicOffer[];
  mode: "product" | "bag";
  appliedCodes?: string[];
  appliedDiscounts?: CartDiscountView[];
  busy?: boolean;
  onApply?: (code: string) => void;
}) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedCode) return;
    const timer = window.setTimeout(() => setCopiedCode(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedCode]);

  if (!offers.length) return null;

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const input = document.createElement("textarea");
      input.value = code;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopiedCode(code);
  }

  return (
    <section className={`available-offers available-offers-${mode}`} aria-labelledby={`${mode}-offers-title`}>
      <div className="available-offers-heading">
        <h3 id={`${mode}-offers-title`}>AVAILABLE OFFERS</h3>
        <span>{offers.length}</span>
      </div>
      <div className="offer-card-scroller">
        {offers.map((offer) => {
          const applied = offer.code
            ? appliedCodes.some(
                (code) =>
                  normalizedOfferName(code) ===
                  normalizedOfferName(offer.code!),
              )
            : appliedDiscounts.some(
                (discount) =>
                  discount.type === "automatic" &&
                  normalizedOfferName(discount.title) === normalizedOfferName(offer.title),
              );
          return (
            <article
              className={`offer-card ${applied ? "is-applied" : ""}`}
              key={offer.id}
            >
              <p className="offer-card-title">{offer.title}</p>
              {offer.description ? <p className="offer-card-description">{offer.description}</p> : null}
              <div className="offer-card-action">
                {offer.code ? (
                  <code>{offer.code}</code>
                ) : (
                  <span className="offer-auto">
                    {applied ? "APPLIED" : "APPLIES AUTOMATICALLY"}
                  </span>
                )}
                {offer.code ? (
                  mode === "product" ? (
                    <button
                      type="button"
                      disabled={applied}
                      onClick={() => void copyCode(offer.code!)}
                    >
                      {applied
                        ? "APPLIED"
                        : copiedCode === offer.code
                          ? "COPIED"
                          : "COPY"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || applied}
                      onClick={() => onApply?.(offer.code!)}
                    >
                      {applied ? "APPLIED" : "APPLY"}
                    </button>
                  )
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
