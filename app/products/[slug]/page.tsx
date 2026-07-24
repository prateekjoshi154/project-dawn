import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "../../ProductDetail";
import ProductCard from "../../ProductCard";
import {
  getStorefrontCatalog,
  getStorefrontProductBySlug,
} from "../../../lib/catalog-service";

export async function generateStaticParams() {
  const { products } = await getStorefrontCatalog();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.description, openGraph: { images: [product.image] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ products }, product] = await Promise.all([
    getStorefrontCatalog(),
    getStorefrontProductBySlug(slug),
  ]);
  if (!product) notFound();
  const related = products.filter((candidate) => candidate.id !== product.id).slice(0, 3);
  return (
    <main className="product-page page-shell">
      <ProductDetail product={product} />
      <section className="related-section">
        <div className="section-heading" data-reveal><div><p className="eyebrow dark">KEEP LOOKING</p><h2>OTHER PIECES.</h2></div><LinkToShop /></div>
        <div className="product-grid related-grid">{related.map((candidate, index) => <ProductCard product={candidate} index={index} key={candidate.id} />)}</div>
      </section>
    </main>
  );
}

function LinkToShop() {
  return <a className="inline-link" href="/shop">VIEW ALL <span>&#8599;</span></a>;
}
