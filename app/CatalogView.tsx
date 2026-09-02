import Link from "next/link";
import type { Product } from "../lib/catalog";
import type { ContentImage, ShopPageLayout } from "../lib/admin/content-model";
import type { StorefrontCollectionGroup } from "../lib/storefront-catalog.server";
import type { DepartmentId } from "../lib/shop-merchandising";
import DepartmentBar from "./DepartmentBar";
import ProductPriceGrid from "./ProductPriceGrid";

const departmentBanners: Record<DepartmentId, { image: string; alt: string; title: string; body: string; eyebrow: string }> = {
  "t-shirts": {
    image: "/images/editorial/hero-dawn.webp",
    alt: "DAWN oversized T-shirts",
    eyebrow: "T-SHIRT / 240 GSM OVERSIZED",
    title: "CUT LARGE. WORN DAILY.",
    body: "240 GSM oversized cotton. Built for heat, commute and the long day.",
  },
  hoodies: {
    image: "/images/editorial/studio-orbit.webp",
    alt: "DAWN hoodie upcoming",
    eyebrow: "HOODIE / UPCOMING",
    title: "THE NEXT LAYER IS COMING.",
    body: "A heavier DAWN silhouette is on the way. T-shirts hold the line until then.",
  },
};

type CatalogHeroMedia = {
  desktop: ContentImage;
  mobile?: ContentImage | null;
  alt: string;
};

type CatalogTab = {
  href: string;
  label: string;
  count?: number;
  upcoming?: boolean;
  active?: boolean;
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
  merchTabs = [],
  department,
  emptyTitle,
  emptyBody,
  emptyCtaHref,
  emptyCtaLabel,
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
  merchTabs?: CatalogTab[];
  department?: DepartmentId;
  emptyTitle?: string;
  emptyBody?: string;
  emptyCtaHref?: string;
  emptyCtaLabel?: string;
}) {
  const hasProducts = groups.some((group) => group.products.length) || products.length > 0;
  const fallbackBanner = department ? departmentBanners[department] : null;
  const bannerMedia = heroMedia ?? (fallbackBanner ? {
    desktop: { id: "department-banner", url: fallbackBanner.image, altText: fallbackBanner.alt, width: 1800, height: 1200 },
    alt: fallbackBanner.alt,
  } : null);
  const bannerEyebrow = eyebrow || fallbackBanner?.eyebrow || "";
  const bannerTitle = title || fallbackBanner?.title || "";
  const bannerIntro = introduction || fallbackBanner?.body || "";
  return (
    <main className={`catalog-page page-shell ${compactShopLayout ? "is-shop-compact" : ""} ${department ? "has-department-bar is-department-shop" : ""}`}>
      {department ? <DepartmentBar active={department} /> : null}
      {bannerMedia && (heroLayout === "shop_banner" || department) ? (
        <header className="catalog-banner catalog-banner-overlay" data-reveal data-revealed="true">
          <CatalogPicture media={bannerMedia} />
          <span className="catalog-banner-shade" aria-hidden="true" />
          <div className="catalog-banner-copy">
            <p className="eyebrow">{bannerEyebrow}</p>
            <h1>{bannerTitle}</h1>
            {bannerIntro ? <p>{bannerIntro}</p> : null}
          </div>
        </header>
      ) : bannerMedia && heroLayout === "shop_split" ? (
        <header className="catalog-hero is-split" data-reveal>
          <div className="catalog-hero-copy">
            <p className="eyebrow dark">{eyebrow}</p><h1>{title}</h1><p>{introduction}</p>
          </div>
          <div className="catalog-hero-media"><CatalogPicture media={bannerMedia} /></div>
        </header>
      ) : (
        <header className="catalog-hero" data-reveal data-revealed="true">
          <div><p className="eyebrow dark">{eyebrow}</p><h1>{title}</h1></div>
          <p>{introduction}</p>
        </header>
      )}
      {!department && merchTabs.length ? (
        <nav className="category-tabs merch-tabs" aria-label="Shop lineup" data-reveal data-revealed="true">
          {merchTabs.map((tab) => (
            <Link
              className={[tab.active ? "is-active" : "", tab.upcoming ? "is-upcoming" : ""].filter(Boolean).join(" ")}
              href={tab.href}
              key={tab.href}
            >
              {tab.label}
              {tab.upcoming ? <span>UPCOMING</span> : typeof tab.count === "number" ? <span>{String(tab.count).padStart(2, "0")}</span> : null}
            </Link>
          ))}
        </nav>
      ) : !department && showCategoryTabs ? (
        <nav className="category-tabs" aria-label="Product categories" data-reveal data-revealed="true">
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
                  <div><p className="eyebrow">{group.eyebrow || "SHOP COLLECTION"}</p><h2 id={`group-${group.id}`}>{group.title}</h2></div>
                  {group.introduction ? <p>{group.introduction}</p> : null}
                </header>
              </div>
            ) : (
              <header className="catalog-group-heading" data-reveal>
                <div><p className="eyebrow dark">{group.eyebrow || "SHOP COLLECTION"}</p><h2 id={`group-${group.id}`}>{group.title}</h2></div>
                {group.introduction ? <p>{group.introduction}</p> : null}
              </header>
            )}
            <ProductPriceGrid products={group.products} />
          </section>
        ))}
        {products.length ? (
          <div className={groups.length ? "catalog-ungrouped-products" : ""}>
            {groups.length ? <p className="eyebrow dark">MORE FROM DAWN</p> : null}
            <ProductPriceGrid products={products} />
          </div>
        ) : null}
        {!hasProducts && emptyTitle ? (
          <div className={`catalog-empty ${department === "hoodies" ? "is-upcoming" : ""}`} data-reveal data-revealed="true">
            <div className="catalog-empty-copy">
              <p className="eyebrow dark">{department === "hoodies" ? "HOODIE / UPCOMING" : "COMING UP"}</p>
              <h2>{emptyTitle}</h2>
              {emptyBody ? <p>{emptyBody}</p> : null}
              {emptyCtaHref && emptyCtaLabel ? <Link className="button button-light" href={emptyCtaHref}>{emptyCtaLabel}</Link> : null}
            </div>
            {department === "hoodies" ? (
              <div className="catalog-empty-visual" aria-hidden="true">
                <img src="/images/editorial/studio-orbit.webp" alt="" />
              </div>
            ) : null}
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
