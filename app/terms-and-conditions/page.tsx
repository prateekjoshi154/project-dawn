import type { Metadata } from "next";
import PolicyPage from "@/app/components/PolicyPage";
import { policies } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Terms & conditions", alternates: { canonical: "/terms-and-conditions" } };
export default function TermsAndConditionsPage() { return <PolicyPage current="/terms-and-conditions" eyebrow="DAWN / TERMS" policy={policies.terms} />; }
