import type { Metadata } from "next";
import { legalDetails } from "@/lib/legal-content";

export const metadata: Metadata = { title: "About us", description: "About DAWN CLOTHING, customer care and grievance redressal." };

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
        <section className="business-contact-section">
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
            <p>
              <strong>Customer care</strong>
              <br />
              <a href={`mailto:${legalDetails.supportEmail}`}>
                {legalDetails.supportEmail}
              </a>
              <br />
              <a href="tel:+916376567432">{legalDetails.supportPhone}</a>
              <br />
              {legalDetails.supportHours}
            </p>
          </div>
          <div>
            <h2>Grievance contact details</h2>
            <p>
              <strong>Name:</strong> {legalDetails.grievanceName}
              <br />
              <strong>Designation:</strong> {legalDetails.grievanceDesignation}
              <br />
              <strong>Email:</strong>{" "}
              <a href={`mailto:${legalDetails.supportEmail}`}>
                {legalDetails.supportEmail}
              </a>
              <br />
              <strong>Phone:</strong>{" "}
              <a href="tel:+916376567432">{legalDetails.supportPhone}</a>
            </p>
            <p>
              Consumer grievances will be acknowledged within 48 hours and
              addressed within one month.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
