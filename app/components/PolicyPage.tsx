import { legalDetails } from "@/lib/legal-content";

export default function PolicyPage({
  eyebrow,
  policy,
}: {
  eyebrow: string;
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
        {policy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
        <p className="policy-effective">
          Effective date: {legalDetails.effectiveDate}
        </p>
      </article>
    </main>
  );
}
