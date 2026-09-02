import { legalDetails } from "@/lib/legal-content";
import HelpLinks from "../HelpLinks";

export default function PolicyPage({
  eyebrow,
  current,
  policy,
}: {
  eyebrow: string;
  current: string;
  policy: {
    title: string;
    intro: string;
    sections: readonly { heading: string; body: string }[];
  };
}) {
  return (
    <main className="legal-page page-shell">
      <header className="legal-hero">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{policy.title}</h1>
        <p>{policy.intro}</p>
      </header>
      <article className="legal-content policy-content">
        {policy.sections.map((section, index) => (
          <section key={section.heading}>
            <h2>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {section.heading}
            </h2>
            <p>{section.body}</p>
          </section>
        ))}
        <p className="policy-effective">
          Effective date: {legalDetails.effectiveDate}
        </p>
        <HelpLinks current={current} />
      </article>
    </main>
  );
}
