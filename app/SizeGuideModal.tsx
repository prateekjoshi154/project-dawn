"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  formatMeasurement,
  inchesToCentimeters,
  oversizedTeeSizeGuide,
} from "@/lib/size-guide";

type MeasurementUnit = "in" | "cm";

export default function SizeGuideModal() {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<MeasurementUnit>("in");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const returnTarget = triggerRef.current;
    document.body.classList.add("no-scroll");
    const focusFrame = window.requestAnimationFrame(() => closeRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (
        event.shiftKey &&
        (document.activeElement === first || !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("no-scroll");
      window.requestAnimationFrame(() => returnTarget?.focus());
    };
  }, [open]);

  const measurement = (value: number) =>
    unit === "cm"
      ? inchesToCentimeters(value).toFixed(1)
      : formatMeasurement(value);

  return (
    <>
      <button
        ref={triggerRef}
        className="size-guide-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        SIZE GUIDE
      </button>
      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="size-guide-backdrop"
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                ref={dialogRef}
                className="size-guide-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="size-guide-title"
                tabIndex={-1}
              >
                <div className="size-guide-dialog-scroll">
                  <div className="size-guide-dialog-header">
                    <div>
                      <p className="eyebrow dark">240 GSM / OVERSIZED TEE</p>
                      <h2 id="size-guide-title">SIZE GUIDE.</h2>
                      <p>Garment measured flat. Compare with a T-shirt that fits you well.</p>
                    </div>
                    <button
                      ref={closeRef}
                      className="size-guide-close"
                      type="button"
                      aria-label="Close size guide"
                      onClick={() => setOpen(false)}
                    >
                      &times;
                    </button>
                  </div>

                  <div className="size-guide-unit-tabs" role="tablist" aria-label="Measurement unit">
                    <button type="button" role="tab" aria-selected={unit === "in"} className={unit === "in" ? "is-active" : ""} onClick={() => setUnit("in")}>INCHES</button>
                    <button type="button" role="tab" aria-selected={unit === "cm"} className={unit === "cm" ? "is-active" : ""} onClick={() => setUnit("cm")}>CM</button>
                  </div>

                  <div className="size-guide-table-wrap">
                    <table>
                      <caption className="sr-only">Oversized T-shirt garment measurements in {unit === "in" ? "inches" : "centimetres"}</caption>
                      <thead><tr><th>SIZE</th><th>CHEST</th><th>FRONT LENGTH</th><th>ACROSS SHOULDER</th></tr></thead>
                      <tbody>
                        {oversizedTeeSizeGuide.map((row) => (
                          <tr key={row.size}>
                            <th scope="row">{row.size}</th>
                            <td>{measurement(row.chest)}</td>
                            <td>{measurement(row.frontLength)}</td>
                            <td>{measurement(row.shoulder)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="size-guide-fit-note">
                    <strong>Oversized and relaxed.</strong>
                    <span>Choose your usual size for the intended DAWN fit.</span>
                  </div>
                </div>
                <div className="size-guide-dialog-footer">
                  <Link className="size-guide-more" href="/help/size-guide" onClick={() => setOpen(false)}>
                    VIEW MORE DETAILS <span aria-hidden="true">&#8599;</span>
                  </Link>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
