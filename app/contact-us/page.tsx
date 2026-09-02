import type { Metadata } from "next";
import { legalDetails } from "@/lib/legal-content";
import HelpLinks from "../HelpLinks";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: "Contact Dawn Cares for product, order, delivery or exchange help.", alternates: { canonical: "/contact-us" } };

export default function ContactUsPage() {
  return (
    <main className="contact-page page-shell">
      <header className="legal-hero">
        <p className="eyebrow">DAWN / CUSTOMER CARE</p>
        <h1>
          How can we
          <br />
          help you?
        </h1>
        <p>
          For product, order, delivery, cancellation or exchange help, send a message. We reply during customer-care hours.
        </p>
      </header>
      <section className="contact-grid">
        <div className="contact-details">
          <p className="eyebrow">DAWN CARES</p>
          <a href={`mailto:${legalDetails.supportEmail}`}>
            {legalDetails.supportEmail}
          </a>
          <p>{legalDetails.supportHours}</p>
          <p>{legalDetails.address}</p>
          <p>For an existing order, please include your order number.</p>
        </div>
        <ContactForm />
      </section>
      <HelpLinks current="/contact-us" />
    </main>
  );
}
