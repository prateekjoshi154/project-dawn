import Link from "next/link";
import type { Product } from "../lib/catalog";
import { products as allProducts } from "../lib/catalog";
import ProductCard from "./ProductCard";

export default function CatalogView({ eyebrow, title, introduction, products }: { eyebrow: string; title: string; introduction: string; products: Product[] }) {
  return (
    <main className="catalog-page page-shell">
      <header className="catalog-hero" data-reveal>
        <div><p className="eyebrow dark">{eyebrow}</p><h1>{title}</h1></div>
        <p>{introduction}</p>
      </header>
      <nav className="category-tabs" aria-label="Product categories" data-reveal>
        <Link href="/shop">ALL <span>{String(allProducts.length).padStart(2, "0")}</span></Link>
        <Link href="/shop/t-shirts">T-SHIRTS <span>{String(allProducts.filter((product) => product.category === "t-shirts").length).padStart(2, "0")}</span></Link>
        <Link href="/shop/hoodies">HOODIES <span>{String(allProducts.filter((product) => product.category === "hoodies").length).padStart(2, "0")}</span></Link>
      </nav>
      <section className="catalog-products" aria-label={`${title} products`}>
        <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
      </section>
      <aside className="catalog-note" data-reveal><p className="eyebrow dark">A WORKING CAPSULE</p><p>These garments are placeholders for testing the brand, experience and commerce system. The final products will inherit the same page structure.</p></aside>
    </main>
  );
}
