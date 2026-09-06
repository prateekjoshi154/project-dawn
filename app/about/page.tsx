import type { Metadata } from "next";
import { legalDetails } from "@/lib/legal-content";

export const metadata: Metadata = { title: "About us", description: "About DAWN CLOTHING and the ideas behind the label.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <main className="legal-page page-shell">
      <header className="legal-hero">
        <p className="eyebrow">DAWN / ABOUT</p>
        <h1>
          Built for
          <br />
          everyday.
        </h1>
        <p>
          DAWN CLOTHING is an India-first clothing label focused on original
          graphics, considered essentials and clear service.
        </p>
      </header>
      <div className="legal-content">
        <section>
          <h2>About DAWN</h2>
          <p>
            We make expressive, wearable pieces with a simple principle: good
            design should feel personal, easy to live with and built to return
            to. We are building each drop with care—from the product page to the
            delivery experience.
          </p>
        </section>
        <section className="business-contact-section business-contact-single">
          <div>
            <h2>{legalDetails.brand}</h2>
            <p>
              <strong>Proprietor</strong>
              <br />
              {legalDetails.proprietor}, trading as {legalDetails.brand}
            </p>
            <p>
              <strong>Principal office address</strong>
              <br />
              {legalDetails.address}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
