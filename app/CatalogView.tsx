import Link from "next/link";
import type { Product } from "../lib/catalog";
import type { ContentImage, ShopPageLayout } from "../lib/admin/content-model";
import ProductCard from "./ProductCard";

type CatalogHeroMedia = {
  desktop: ContentImage;
  mobile?: ContentImage | null;
  alt: string;
};

export default function CatalogView({
  eyebrow,
  title,
  introduction,
  products,
  allProducts,
  heroMedia,
  heroLayout = "shop_banner",
  showCategoryTabs = true,
}: {
  eyebrow: string;
  title: string;
  introduction: string;
  products: Product[];
  allProducts: Product[];
  heroMedia?: CatalogHeroMedia | null;
  heroLayout?: ShopPageLayout;
  showCategoryTabs?: boolean;
}) {
  return (
    <main className="catalog-page page-shell">
      {heroMedia && heroLayout === "shop_banner" ? (
        <div className="catalog-banner" data-reveal>
          <CatalogPicture media={heroMedia} />
        </div>
      ) : null}
      {heroMedia && heroLayout === "shop_split" ? (
        <header className="catalog-hero is-split" data-reveal>
          <div className="catalog-hero-copy">
            <p className="eyebrow dark">{eyebrow}</p><h1>{title}</h1><p>{introduction}</p>
          </div>
          <div className="catalog-hero-media"><CatalogPicture media={heroMedia} /></div>
        </header>
      ) : (
        <header className="catalog-hero" data-reveal>
          <div><p className="eyebrow dark">{eyebrow}</p><h1>{title}</h1></div>
          <p>{introduction}</p>
        </header>
      )}
      {showCategoryTabs ? (
        <nav className="category-tabs" aria-label="Product categories" data-reveal>
          <Link href="/shop">ALL <span>{String(allProducts.length).padStart(2, "0")}</span></Link>
          <Link href="/shop/t-shirts">T-SHIRTS <span>{String(allProducts.filter((product) => product.category === "t-shirts").length).padStart(2, "0")}</span></Link>
          <Link href="/shop/hoodies">HOODIES <span>{String(allProducts.filter((product) => product.category === "hoodies").length).padStart(2, "0")}</span></Link>
        </nav>
      ) : null}
      <section className="catalog-products" aria-label={`${title} products`}>
        <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
      </section>
      <aside className="catalog-note" data-reveal><p className="eyebrow dark">A WORKING CAPSULE</p><p>These garments are placeholders for testing the brand, experience and commerce system. The final products will inherit the same page structure.</p></aside>
    </main>
  );
}

function CatalogPicture({ media }: { media: CatalogHeroMedia }) {
  return (
    <picture>
      {media.mobile?.url ? <source media="(max-width: 700px)" srcSet={media.mobile.url} /> : null}
      <img src={media.desktop.url} alt={media.alt} loading="eager" decoding="async" />
    </picture>
  );
}
