import Link from "next/link";

export const helpLinks = [
  { href: "/about", label: "About us" },
  { href: "/help/size-guide", label: "Size guide" },
  { href: "/shipping-policy", label: "Shipping policy" },
  { href: "/return-exchange-policy", label: "Return / Exchange" },
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms-and-conditions", label: "Terms & conditions" },
  { href: "/contact-us", label: "Contact us" },
] as const;

export default function HelpLinks({ current }: { current?: string }) {
  return (
    <nav className="help-links" aria-label="Related pages">
      {helpLinks
        .filter((link) => link.href !== current)
        .map((link) => (
          <Link href={link.href} key={link.href}>{link.label}</Link>
        ))}
    </nav>
  );
}
