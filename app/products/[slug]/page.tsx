import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "../../ProductDetail";
import ProductCard from "../../ProductCard";
import {
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from "../../../lib/storefront-catalog.server";

export async function generateStaticParams() {
  const products = await getStorefrontProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.description,
    openGraph: { images: [product.image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, products] = await Promise.all([
    getStorefrontProductBySlug(slug),
    getStorefrontProducts(),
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
  return <Link className="inline-link" href="/shop">VIEW ALL <span>&#8599;</span></Link>;
}
