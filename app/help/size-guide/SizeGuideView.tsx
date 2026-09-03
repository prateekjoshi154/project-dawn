"use client";

import Link from "next/link";
import { useState } from "react";
import {
  formatMeasurement,
  inchesToCentimeters,
  oversizedTeeSizeGuide,
} from "@/lib/size-guide";

type Unit = "in" | "cm";

const steps = [
  {
    mark: "A",
    title: "Chest",
    body: "Lay the tee flat. Measure straight across from armpit to armpit, then double it.",
  },
  {
    mark: "B",
    title: "Front length",
    body: "Measure from the highest shoulder point down to the hem.",
  },
  {
    mark: "C",
    title: "Across shoulder",
    body: "Measure seam to seam across the top of the shoulders.",
  },
];

export default function SizeGuideView() {
  const [unit, setUnit] = useState<Unit>("in");

  const value = (inches: number) =>
    unit === "cm" ? inchesToCentimeters(inches).toFixed(1) : formatMeasurement(inches);

  return (
    <>
      <section className="size-measure" data-reveal data-revealed="true">
        <div className="size-measure-visual">
          <img
            src="/images/product-guides/tee-240-gsm-size-guide.webp"
            alt="DAWN 240 GSM oversized T-shirt measurement diagram"
          />
        </div>
        <div className="size-measure-copy">
          <p className="eyebrow dark">HOW TO MEASURE</p>
          <h2>Use a tee you already like.</h2>
          <p className="size-measure-lead">
            Garment measurements beat body charts for oversized fits. Pull a favourite T-shirt, lay it flat, and match the numbers below.
          </p>
          <ol className="size-steps">
            {steps.map((step) => (
              <li key={step.mark}>
                <span className="size-step-mark" aria-hidden="true">
                  {step.mark}
                </span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="size-chart" data-reveal data-revealed="true">
        <div className="size-chart-head">
          <div>
            <p className="eyebrow dark">CHART</p>
            <h2>240 GSM OVERSIZED T-SHIRTS</h2>
            <p>Measured flat. Choose your usual size for the intended oversized look.</p>
          </div>
          <div className="size-unit-toggle" role="tablist" aria-label="Measurement unit">
            <button
              type="button"
              role="tab"
              aria-selected={unit === "in"}
              className={unit === "in" ? "is-active" : undefined}
              onClick={() => setUnit("in")}
            >
              IN
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={unit === "cm"}
              className={unit === "cm" ? "is-active" : undefined}
              onClick={() => setUnit("cm")}
            >
              CM
            </button>
          </div>
        </div>

        <div className="size-table-scroll">
          <table>
            <caption className="sr-only">
              Oversized T-shirt garment measurements in {unit === "in" ? "inches" : "centimetres"}
            </caption>
            <thead>
              <tr>
                <th scope="col">SIZE</th>
                <th scope="col">CHEST</th>
                <th scope="col">FRONT LENGTH</th>
                <th scope="col">ACROSS SHOULDER</th>
              </tr>
            </thead>
            <tbody>
              {oversizedTeeSizeGuide.map((row) => (
                <tr key={row.size}>
                  <th scope="row">{row.size}</th>
                  <td>{value(row.chest)}</td>
                  <td>{value(row.frontLength)}</td>
                  <td>{value(row.shoulder)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="size-upcoming">
          <span>HOODIES</span>
          Measurement chart lands with the first drop.
        </p>
      </section>

      <section className="size-advice" data-reveal data-revealed="true">
        <div>
          <p className="eyebrow dark">BETWEEN SIZES?</p>
          <h2>Trust the garment, not the guess.</h2>
        </div>
        <div>
          <p>
            If you sit between two sizes, stay with your usual size for volume, or size down for a cleaner drape.
          </p>
          <Link className="button button-light" href="/shop/t-shirts">
            SHOP T-SHIRTS
          </Link>
        </div>
      </section>
    </>
  );
}
