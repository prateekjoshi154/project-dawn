import type { Metadata } from "next";
import { legalDetails } from "@/lib/legal-content";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: "Contact Dawn Cares for product, order, delivery or exchange help." };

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
          For product, order, delivery, cancellation or exchange help, send us
          a message. We will get back to you during customer-care hours.
        </p>
      </header>
      <section className="contact-grid">
        <div className="contact-details">
          <p className="eyebrow">DAWN CARES</p>
          <a href={`mailto:${legalDetails.supportEmail}`}>
            {legalDetails.supportEmail}
          </a>
          <a href="tel:+916376567432">{legalDetails.supportPhone}</a>
          <p>{legalDetails.supportHours}</p>
          <p>For an existing order, please include your order number.</p>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
