import type { Metadata } from "next";
import PolicyPage from "@/app/components/PolicyPage";
import { policies } from "@/lib/legal-content";

export const metadata: Metadata = { title: "Shipping policy" };

export default function ShippingPolicyPage() {
  return <PolicyPage eyebrow="DAWN / DELIVERY" policy={policies.shipping} />;
}
