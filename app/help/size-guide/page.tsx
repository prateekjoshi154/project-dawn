import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Size Guide", description: "Prototype garment measurements and fit guidance for DAWN.", alternates: { canonical: "/help/size-guide" } };

const teeRows = [
  ["XS", "40", "27"], ["S", "42", "28"], ["M", "44", "29"], ["L", "46", "30"], ["XL", "48", "31"], ["XXL", "50", "32"],
];
const hoodieRows = [
  ["S", "44", "27"], ["M", "46", "28"], ["L", "48", "29"], ["XL", "50", "30"], ["XXL", "52", "31"],
];

export default function SizeGuidePage() {
  return (
    <main className="size-page page-shell">
      <header className="utility-hero" data-reveal><p className="eyebrow dark">HELP / FIT</p><h1>SIZE GUIDE.</h1><p>These are prototype garment measurements in inches. Final measurements will be verified against production samples before launch.</p></header>
      <section className="measure-method" data-reveal>
        <div className="measure-figure" aria-hidden="true"><div className="shirt-shape"><span className="width-line">A</span><span className="length-line">B</span></div></div>
        <div><p className="eyebrow dark">HOW TO MEASURE</p><h2>MEASURE A GARMENT YOU ALREADY LIKE.</h2><ol><li><strong>A / CHEST:</strong> Measure straight across from armpit to armpit, then double it.</li><li><strong>B / LENGTH:</strong> Measure from the highest shoulder point to the hem.</li><li>Our capsule uses a relaxed or oversized block. Choose your usual size for the intended fit.</li></ol></div>
      </section>
      <section className="size-tables" data-reveal>
        <SizeTable title="OVERSIZED T-SHIRTS" rows={teeRows} />
        <SizeTable title="RELAXED HOODIE" rows={hoodieRows} />
      </section>
      <section className="size-note" data-reveal><div><p className="eyebrow dark">BETWEEN SIZES?</p><h2>FIT SHOULD NOT BE A GUESS.</h2></div><div><p>Compare the table with a favourite garment rather than relying only on body measurements. Production product pages will also show model height, worn size and individual fit notes.</p><Link className="inline-link" href="/shop">RETURN TO SHOP <span>&#8599;</span></Link></div></section>
    </main>
  );
}

function SizeTable({ title, rows }: { title: string; rows: string[][] }) {
  return <div className="size-table-wrap"><h2>{title}</h2><table><thead><tr><th>SIZE</th><th>CHEST</th><th>LENGTH</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
