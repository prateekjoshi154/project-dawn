import type { Metadata } from "next";
import Link from "next/link";
import HelpLinks from "../../HelpLinks";
import { formatMeasurement, oversizedTeeSizeGuide } from "@/lib/size-guide";

export const metadata: Metadata = { title: "Size Guide", description: "Prototype garment measurements and fit guidance for DAWN.", alternates: { canonical: "/help/size-guide" } };

const teeRows = oversizedTeeSizeGuide.map((row) => [
  row.size,
  formatMeasurement(row.chest),
  formatMeasurement(row.frontLength),
  formatMeasurement(row.shoulder),
]);
const hoodieRows = [
  ["S", "44", "27"], ["M", "46", "28"], ["L", "48", "29"], ["XL", "50", "30"], ["XXL", "52", "31"],
];

export default function SizeGuidePage() {
  return (
    <main className="size-page page-shell">
      <header className="legal-hero" data-reveal>
        <p className="eyebrow dark">HELP / FIT</p>
        <h1>Size guide.</h1>
        <p>Garment measurements in inches. Compare them with a T-shirt you already like for the clearest fit.</p>
      </header>
      <section className="measure-method" data-reveal>
        <div className="measure-figure" aria-hidden="true"><div className="shirt-shape"><span className="width-line">A</span><span className="length-line">B</span></div></div>
        <div><p className="eyebrow dark">HOW TO MEASURE</p><h2>MEASURE A GARMENT YOU ALREADY LIKE.</h2><ol><li><strong>A / CHEST:</strong> Measure straight across from armpit to armpit, then double it.</li><li><strong>B / LENGTH:</strong> Measure from the highest shoulder point to the hem.</li><li>Our capsule uses a relaxed or oversized block. Choose your usual size for the intended fit.</li></ol></div>
      </section>
      <section className="size-tables" data-reveal>
        <SizeTable title="240 GSM OVERSIZED T-SHIRTS" columns={["SIZE", "CHEST", "FRONT LENGTH", "ACROSS SHOULDER"]} rows={teeRows} />
        <SizeTable title="HOODIE / UPCOMING" columns={["SIZE", "CHEST", "LENGTH"]} rows={hoodieRows} />
      </section>
      <section className="size-note" data-reveal>
        <div><p className="eyebrow dark">BETWEEN SIZES?</p><h2>FIT SHOULD NOT BE A GUESS.</h2></div>
        <div>
          <p>Compare the table with a favourite garment rather than relying only on body measurements. Product pages also show model height, worn size and fit notes.</p>
          <Link className="button button-light" href="/shop/t-shirts">SHOP T-SHIRTS</Link>
        </div>
      </section>
      <HelpLinks current="/help/size-guide" />
    </main>
  );
}

function SizeTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[][] }) {
  return <div className="size-table-wrap"><h2>{title}</h2><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={cell}>{cell}</th> : <td key={`${row[0]}-${columns[index]}`}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
