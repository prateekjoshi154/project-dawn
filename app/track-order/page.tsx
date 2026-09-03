import type { Metadata } from "next";
import { legalDetails } from "@/lib/legal-content";
import TrackOrderForm from "./TrackOrderForm";

export const metadata: Metadata = {
  title: "Track order",
  description: "Track a DAWN order with your order number and checkout email.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <main className="contact-page track-order-page page-shell">
      <header className="legal-hero">
        <p className="eyebrow">DAWN / HELP</p>
        <h1>
          Track your
          <br />
          order.
        </h1>
        <p>
          Enter the order number and the email used at checkout. We only show
          tracking for that exact match.
        </p>
      </header>
      <section className="contact-grid">
        <div className="contact-details">
          <p className="eyebrow">NEED HELP?</p>
          <a href={`mailto:${legalDetails.supportEmail}`}>
            {legalDetails.supportEmail}
          </a>
          <p>{legalDetails.supportHours}</p>
          <p>
            Use the order number from your confirmation email. Include the{" "}
            <code>#</code> or leave it out — both work.
          </p>
        </div>
        <TrackOrderForm />
      </section>
    </main>
  );
}
