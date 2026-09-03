import type { Metadata } from "next";
import PolicyPage from "@/app/components/PolicyPage";
import { policies } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Return / Exchange policy", alternates: { canonical: "/return-exchange-policy" } };
export default function ReturnExchangePolicyPage() { return <PolicyPage current="/return-exchange-policy" eyebrow="DAWN / SERVICE" policy={policies.returnExchange} />; }
