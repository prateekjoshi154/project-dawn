import type { Metadata } from "next";
import SizeGuideView from "./SizeGuideView";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "Garment measurements and fit guidance for DAWN 240 GSM oversized T-shirts.",
  alternates: { canonical: "/help/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <main className="size-page page-shell">
      <header className="size-hero" data-reveal data-revealed="true">
        <p className="eyebrow dark">HELP / FIT</p>
        <div className="size-hero-copy">
          <h1>Size guide.</h1>
          <p>
            Flat garment measurements for the DAWN oversized tee. Compare them with a T-shirt you already wear — that is the clearest path to the right size.
          </p>
        </div>
      </header>
      <SizeGuideView />
    </main>
  );
}
