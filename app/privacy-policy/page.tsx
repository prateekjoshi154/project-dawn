import type { Metadata } from "next";
import PolicyPage from "@/app/components/PolicyPage";
import { policies } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy-policy" } };
export default function PrivacyPolicyPage() { return <PolicyPage current="/privacy-policy" eyebrow="DAWN / PRIVACY" policy={policies.privacy} />; }
