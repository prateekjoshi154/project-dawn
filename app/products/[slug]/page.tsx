import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "../../ProductDetail";
import ProductCard from "../../ProductCard";
import ProductReviews from "../../ProductReviews";
import {
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from "../../../lib/storefront-catalog.server";
import { absoluteUrl } from "../../../lib/seo";

export async function generateStaticParams() {
  const products = await getStorefrontProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const canonical = `/products/${product.slug}`;
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.description,
    alternates: { canonical },
    openGraph: { images: [product.image], url: canonical },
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
  const productUrl = absoluteUrl(`/products/${product.slug}`);
  const productImages = Array.from(new Set(product.gallery.map((item) => absoluteUrl(item.src))));
  const offers = (product.shopify?.variants ?? []).map((variant) => ({
    "@type": "Offer",
    url: productUrl,
    priceCurrency: "INR",
    price: (variant.pricePaise / 100).toFixed(2),
    availability: variant.availableForSale
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
  }));
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.seoDescription ?? product.description,
    image: productImages,
    url: productUrl,
    brand: { "@type": "Brand", name: "DAWN" },
    offers: offers.length ? offers : {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: (product.pricePaise / 100).toFixed(2),
      availability: "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
  return (
    <main className="product-page page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <ProductDetail product={product} />
      {product.shopify?.productId ? <ProductReviews productId={product.shopify.productId} productName={product.name} /> : null}
      <section className="related-section">
        <div className="section-heading" data-reveal><div><p className="eyebrow dark">KEEP LOOKING</p><h2>Other pieces.</h2></div><LinkToShop /></div>
        <div className="product-grid related-grid">{related.map((candidate, index) => <ProductCard product={candidate} index={index} key={candidate.id} />)}</div>
      </section>
    </main>
  );
}

function LinkToShop() {
  return <Link className="inline-link" href="/shop">VIEW ALL <span>&#8599;</span></Link>;
}
