import Link from "next/link";
import type { Product } from "../lib/catalog";
import type { ContentImage, ShopPageLayout } from "../lib/admin/content-model";
import type { StorefrontCollectionGroup } from "../lib/storefront-catalog.server";
import ProductCard from "./ProductCard";
import { renderDisplayText } from "../lib/admin/manual-breaks";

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
  compactShopLayout = false,
  groups = [],
}: {
  eyebrow: string;
  title: string;
  introduction: string;
  products: Product[];
  allProducts: Product[];
  heroMedia?: CatalogHeroMedia | null;
  heroLayout?: ShopPageLayout;
  showCategoryTabs?: boolean;
  compactShopLayout?: boolean;
  groups?: StorefrontCollectionGroup[];
}) {
  const publicLabel = (value: string, fallback: string) => {
    const cleaned = value.replace(/\bshopify\b/gi, "").replace(/\s{2,}/g, " ").replace(/^\s*[\/-]\s*|\s*[\/-]\s*$/g, "").trim();
    return cleaned || fallback;
  };
  const displayEyebrow = publicLabel(eyebrow, "COLLECTION");
  return (
    <main className={`catalog-page page-shell ${compactShopLayout ? "is-shop-compact" : ""}`}>
      {heroMedia && heroLayout === "shop_banner" ? (
        <header className="catalog-banner catalog-banner-overlay" data-reveal>
          <CatalogPicture media={heroMedia} />
          <span className="catalog-banner-shade" aria-hidden="true" />
          <div className="catalog-banner-copy">
            <div className="catalog-banner-heading"><p className="eyebrow">{displayEyebrow}</p><h1>{renderDisplayText(title)}</h1></div>
            {introduction ? <p>{introduction}</p> : null}
          </div>
        </header>
      ) : heroMedia && heroLayout === "shop_split" ? (
        <header className="catalog-hero is-split" data-reveal>
          <div className="catalog-hero-copy">
            <div className="catalog-hero-heading"><p className="eyebrow dark">{displayEyebrow}</p><h1>{renderDisplayText(title)}</h1></div><p>{introduction}</p>
          </div>
          <div className="catalog-hero-media"><CatalogPicture media={heroMedia} /></div>
        </header>
      ) : (
        <header className="catalog-hero" data-reveal>
          <div><p className="eyebrow dark">{displayEyebrow}</p><h1>{renderDisplayText(title)}</h1></div>
          <p>{introduction}</p>
        </header>
      )}
      {showCategoryTabs ? (
        <nav className="category-tabs" aria-label="Product categories" data-reveal>
          <Link href="/shop">ALL <span>{String(allProducts.length).padStart(2, "0")}</span></Link>
          <Link href="/shop/t-shirts">T-SHIRTS <span>{String(allProducts.filter((product) => product.category === "t-shirts" || product.category === "polos").length).padStart(2, "0")}</span></Link>
          <Link href="/shop/hoodies">HOODIES <span>{String(allProducts.filter((product) => product.category === "hoodies").length).padStart(2, "0")}</span></Link>
        </nav>
      ) : null}
      <section className={`catalog-products ${groups.length ? "has-groups" : ""}`} aria-label={`${title} products`}>
        {groups.map((group) => (
          <section className="catalog-product-group" aria-labelledby={`group-${group.id}`} key={group.id}>
            {group.image ? (
              <div className="catalog-group-banner catalog-group-banner-overlay" data-reveal>
                <CatalogPicture media={{ desktop: group.image, mobile: group.mobileImage, alt: group.altText || group.image.altText || group.title }} />
                <span className="catalog-banner-shade" aria-hidden="true" />
                <header className="catalog-group-heading is-overlay">
                  <div><p className="eyebrow">{publicLabel(group.eyebrow, "COLLECTION")}</p><h2 id={`group-${group.id}`}>{renderDisplayText(group.title)}</h2></div>
                  {group.introduction ? <p>{group.introduction}</p> : null}
                </header>
              </div>
            ) : (
              <header className="catalog-group-heading" data-reveal>
                <div><p className="eyebrow dark">{publicLabel(group.eyebrow, "COLLECTION")}</p><h2 id={`group-${group.id}`}>{renderDisplayText(group.title)}</h2></div>
                {group.introduction ? <p>{group.introduction}</p> : null}
              </header>
            )}
            <div className="product-grid">{group.products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
          </section>
        ))}
        {products.length ? (
          <div className={groups.length ? "catalog-ungrouped-products" : ""}>
            {groups.length ? <p className="eyebrow dark">MORE FROM DAWN</p> : null}
            <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
          </div>
        ) : null}
      </section>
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
