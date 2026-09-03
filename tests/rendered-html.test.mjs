import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("keeps the storefront, animation system and artwork connected", async () => {
  const [
    page,
    layout,
    storefront,
    studioPage,
    afterlightPage,
    storyPage,
    catalogue,
    appShell,
    commerceShell,
    productPage,
    productDetail,
    sizeGuideModal,
    sizeGuideData,
    sizeGuidePage,
    sizeGuideView,
    offerCards,
    productCard,
    checkoutRoute,
    commerceFlags,
    runtimeCatalogue,
    previewContent,
    globalStyles,
    adminStyles,
    catalogView,
  ] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/Storefront.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/studio/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/collections/afterlight/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/story/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/catalog.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/AppShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/CommerceShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/ProductDetail.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/SizeGuideModal.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/size-guide.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/help/size-guide/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/help/size-guide/SizeGuideView.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/OfferCards.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/ProductCard.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/checkout/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/commerce-flags.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/storefront-catalog.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/admin/preview.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/admin.css", import.meta.url), "utf8"),
    readFile(new URL("../app/CatalogView.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<Storefront/);
  assert.match(page, /<CatalogView/);
  assert.match(page, /department="t-shirts"/);
  assert.match(page, /teeLine="all"/);
  assert.match(page, /filterTeeLine/);
  assert.match(page, /getStorefrontCollection\("frontpage"\)/);
  assert.match(page, /getStorefrontCollection\("new-drop"\)/);
  assert.match(layout, /<AppShell products=\{products\} navigation=\{navigation\}/);
  assert.match(layout, /lang="en-IN"/);
  assert.match(layout, /NEXT_PUBLIC_SITE_URL/);
  assert.match(layout, /Manrope, Noto_Serif_Devanagari, Source_Serif_4/);
  assert.match(layout, /variable: "--font-manrope"/);
  assert.match(layout, /variable: "--font-source-serif"/);
  assert.match(layout, /variable: "--font-devanagari"/);
  assert.match(layout, /className=\{`\$\{manrope\.variable\} \$\{sourceSerif\.variable\} \$\{devanagari\.variable\} font-system`\}/);
  assert.match(appShell, /<CommerceShell products=\{products\} navigation=\{navigation\}/);
  assert.match(storefront, /"home-page"/);
  assert.match(storefront, /has-intro/);
  assert.match(storefront, /is-leaving/);
  assert.match(storefront, /home-shop/);
  assert.match(storefront, /intro-locked/);
  assert.match(storefront, /intro-passed/);
  assert.doesNotMatch(storefront, /scrollIntoView/);
  assert.match(globalStyles, /\.home-page\.has-intro\.is-leaving \.hero\.is-intro/);
  assert.match(globalStyles, /@keyframes shop-rise/);
  assert.match(productDetail, /product-spec-list/);
  assert.match(productDetail, /product-spec-label/);
  assert.match(productDetail, /FABRIC/);
  assert.match(catalogue, /teeMaterial/);
  assert.match(catalogue, /Take your usual size/);
  assert.match(storefront, /hero is-intro is-glitch is-desi/);
  assert.match(storefront, /data-glitch="DAWN"/);
  assert.match(storefront, /intro-devanagari/);
  assert.match(storefront, /सवेरा/);
  assert.match(storefront, /Pehli roshni\./);
  assert.match(globalStyles, /@keyframes intro-jitter/);
  assert.match(globalStyles, /\.home-page\.has-intro \.hero\.is-intro/);
  assert.match(globalStyles, /position: sticky/);
  assert.match(globalStyles, /\.home-shop/);
  assert.match(globalStyles, /\.shop-bars\.is-sticky/);
  assert.match(globalStyles, /@keyframes intro-retreat/);
  assert.match(catalogView, /shop-bars is-sticky/);
  assert.doesNotMatch(storefront, /home-takeover/);
  assert.doesNotMatch(storefront, /motion-marquee/);
  assert.doesNotMatch(storefront, /collection-worlds/);
  assert.doesNotMatch(storefront, /afterlight-teaser/);
  assert.doesNotMatch(storefront, /manifesto-strip/);
  assert.doesNotMatch(storefront, /NOT MASS PRODUCED ENERGY/);
  assert.doesNotMatch(storefront, /Original first-drop concepts built to test graphics/);
  assert.match(studioPage, /studio-lookbook/);
  assert.match(afterlightPage, /kinetic-sequence/);
  assert.match(storyPage, /getContentForStorefrontRequest\("story"/);
  assert.match(storyPage, /editorial-hero-media/);
  assert.match(storyPage, /hero\?\.mobileImage \? <source media="\(max-width: 720px\)"/);
  assert.match(catalogue, /cycle-at-dawn-oversized-tee/);
  assert.doesNotMatch(catalogue, /grid-heavyweight-hoodie/);
  assert.doesNotMatch(catalogue, /Vintage cream \/ Cobalt \/ Orange/);
  assert.match(productPage, /generateStaticParams/);
  assert.match(productPage, /<ProductDetail product=\{product\}/);
  assert.match(runtimeCatalogue, /getShopifyCatalogPage/);
  assert.match(runtimeCatalogue, /fallbackProducts/);
  assert.match(runtimeCatalogue, /mergeShopifyCatalog/);
  assert.match(runtimeCatalogue, /fallbackProducts\.flatMap/);
  assert.match(runtimeCatalogue, /Shopify catalogue unavailable; using the local fallback/);
  assert.match(runtimeCatalogue, /imageColorTags/);
  assert.match(runtimeCatalogue, /imageGalleryOrder/);
  assert.match(runtimeCatalogue, /\[order:\\s\*\(\\d\+\)\\\]/);
  assert.match(runtimeCatalogue, /label: configuredLabel \?\? fallback\?\.label \?\? `View \$\{index \+ 1\}`/);
  assert.match(runtimeCatalogue, /orderGalleryItems/);
  assert.match(runtimeCatalogue, /if \(!items\.some\(\(item\) => orderByUrl\.has\(item\.src\)\)\) return items/);
  assert.match(runtimeCatalogue, /buildColorGalleries/);
  assert.match(runtimeCatalogue, /\["all", "shared"\]/);
  assert.match(runtimeCatalogue, /new Set\(variantPrimaryImages\)\.size !== colors\.length/);
  assert.match(previewContent, /const session = await getAdminSession\(\)/);
  assert.match(previewContent, /\.map\(\(section\) => \(\{ \.\.\.section, visible: true \}\)\)/);
  assert.match(previewContent, /return getStorefrontContent\(page\)/);
  assert.match(productDetail, /aria-label="Show previous product photo"/);
  assert.match(productDetail, /aria-label="Show next product photo"/);
  assert.match(productDetail, /photoScrollerRef/);
  assert.match(productDetail, /scroller\.scrollTo/);
  assert.doesNotMatch(productDetail, /scrollIntoView/);
  assert.match(productCard, /compareAtPricePaise/);
  assert.match(productCard, /<del>/);
  assert.match(productCard, /className="product-card-colours"/);
  assert.match(productCard, /aria-label=\{`Select \$\{color\.name\}`\}/);
  assert.match(productCard, /className="quick-add"[\s\S]*?<\/button>\s*<\/div>\s*\{product\.colors\.length/);
  assert.doesNotMatch(productCard, /router\.push/);
  assert.doesNotMatch(productCard, /\bfetch\(/);
  assert.doesNotMatch(productCard, /collectionTag/);
  assert.match(productDetail, /displayCompareAtPricePaise/);
  assert.match(productDetail, /role="radiogroup"/);
  assert.match(productDetail, /variant\.color/);
  assert.match(productDetail, /variant\.imageUrl/);
  assert.match(productDetail, /product\.colorGalleries\[color\] \?\? product\.gallery/);
  assert.match(productDetail, /displayGallery\.map/);
  assert.match(productDetail, /<SizeGuideModal \/>/);
  assert.match(productDetail, /copyProductUrl/);
  assert.match(productDetail, /product-share-button/);
  assert.match(productDetail, /COPY PRODUCT LINK/);
  assert.match(productDetail, /LINK COPIED/);
  assert.match(productDetail, /product-buy-dock/);
  assert.doesNotMatch(productDetail, /SHARE PIECE/);
  assert.match(productCard, /product\.colors\.length/);
  assert.doesNotMatch(productDetail, /href="\/help\/size-guide">SIZE GUIDE/);
  assert.match(sizeGuideModal, /role="dialog"/);
  assert.match(sizeGuideModal, /aria-modal="true"/);
  assert.match(sizeGuideModal, /event\.target === event\.currentTarget/);
  assert.match(sizeGuideModal, /event\.key === "Escape"/);
  assert.match(sizeGuideModal, /event\.key !== "Tab"/);
  assert.match(sizeGuideModal, /returnTarget\?\.focus/);
  assert.match(sizeGuideModal, /createPortal/);
  assert.match(sizeGuideModal, /document\.body/);
  assert.match(sizeGuideModal, /size-guide-dialog-scroll/);
  assert.match(sizeGuideModal, /size-guide-dialog-footer/);
  assert.match(sizeGuideModal, /href="\/help\/size-guide"/);
  assert.match(sizeGuideModal, /VIEW MORE DETAILS/);
  assert.match(sizeGuideModal, /INCHES/);
  assert.match(sizeGuideModal, />CM</);
  assert.match(sizeGuideData, /\{ size: "S", chest: 40, frontLength: 27\.5, shoulder: 19 \}/);
  assert.match(sizeGuideData, /\{ size: "XXL", chest: 48, frontLength: 30\.5, shoulder: 23 \}/);
  assert.match(sizeGuideData, /value \* 2\.54/);
  assert.match(sizeGuideView, /240 GSM OVERSIZED T-SHIRTS/);
  assert.match(sizeGuideView, /ACROSS SHOULDER/);
  assert.match(sizeGuideView, /size-unit-toggle/);
  assert.match(sizeGuideView, /tee-240-gsm-size-guide\.webp/);
  assert.match(sizeGuidePage, /SizeGuideView/);
  assert.match(globalStyles, /\.size-hero/);
  assert.match(globalStyles, /\.size-measure/);
  assert.match(globalStyles, /\.size-chart/);
  assert.doesNotMatch(productDetail, /className="breadcrumb"/);
  assert.doesNotMatch(productDetail, /DROP 001 \/ \{product\.badge/);
  assert.doesNotMatch(productDetail, /Vintage cream \/ Cobalt \/ Orange/);
  assert.doesNotMatch(productDetail, /Secure checkout is handled by Shopify/);
  assert.doesNotMatch(productDetail, /DELIVERY &amp; RETURNS/);
  assert.match(
    productDetail,
    /<OfferCards[\s\S]*?offers=\{cart\.offers\}[\s\S]*?mode="product"/,
  );
  assert.match(offerCards, /AVAILABLE OFFERS/);
  assert.match(offerCards, /navigator\.clipboard\.writeText/);
  assert.match(globalStyles, /\.colour-options/);
  assert.match(globalStyles, /--swatch-color/);
  assert.match(globalStyles, /animation-timeline: view\(\)/);
  assert.match(globalStyles, /prefers-reduced-motion: reduce/);
  assert.match(globalStyles, /announcement-marquee/);
  assert.match(commerceShell, /Oversized fits for everyday streetwear/);
  assert.match(commerceShell, /240 GSM heavyweight cotton/);
  assert.match(commerceShell, /Free shipping on every order/);
  assert.match(commerceShell, /Hoodies upcoming/);
  assert.match(commerceShell, /aria-hidden="true">✦<\/i>/);
  assert.match(globalStyles, /html \{ overflow-x: clip;/);
  assert.match(globalStyles, /body \{ min-width: 0;[^}]*overflow-x: clip;/);
  assert.match(globalStyles, /\.afterlight-teaser \{[^}]*grid-template-columns: minmax\(0,1fr\)/);
  assert.match(globalStyles, /\.afterlight-teaser-copy \{[^}]*min-width: 0;[^}]*max-width: 100%/);
  assert.match(globalStyles, /\.afterlight-teaser-copy h2 \{ font-size: clamp\(48px,15\.5vw,68px\)/);
  assert.match(globalStyles, /\.takeover-chapters h2 \{ min-width: 0; max-width: 100%; font-size: clamp\(38px,11\.8vw,50px\)/);
  assert.match(globalStyles, /\.product-view \{ display: none; \}/);
  assert.match(globalStyles, /\.product-card-tags \{ top: 8px; left: 8px; right: 8px;/);
  assert.match(globalStyles, /\.product-card-colours \{ min-height: 42px; max-width: 100%;/);
  assert.match(globalStyles, /\.product-card-colours \{[^}]*border-bottom: 1px solid var\(--line\)/);
  assert.doesNotMatch(globalStyles, /\.product-card-colours \{ position: absolute/);
  assert.match(globalStyles, /\.product-card-colours button \{[^}]*width: 28px; height: 28px/);
  assert.match(globalStyles, /\.product-card-colours button \{ width: 26px; height: 26px/);
  assert.match(globalStyles, /\.world-grid \{[^}]*grid-template-columns: repeat\(3,minmax\(0,1fr\)\)/);
  assert.doesNotMatch(globalStyles, /world-card-large/);
  assert.match(globalStyles, /\.catalog-page\.is-shop-compact \.catalog-banner \{ height: clamp\(260px,28vw,360px\)/);
  assert.match(globalStyles, /\.catalog-page\.is-shop-compact \.catalog-hero \{ min-height: 250px/);
  assert.match(globalStyles, /\.catalog-page\.is-shop-compact \.catalog-banner \{ height: min\(60vw,280px\)/);
  assert.match(globalStyles, /\.catalog-page\.is-shop-compact \.catalog-hero-media \{ height: 220px/);
  assert.match(globalStyles, /\.product-gallery-main \{[^}]*aspect-ratio: 4 \/ 5/);
  assert.doesNotMatch(globalStyles, /\.product-gallery-main:has\(\.mode-guide\) \{ aspect-ratio/);
  assert.match(globalStyles, /\.gallery-media\.mode-model img \{ object-fit: cover/);
  assert.match(globalStyles, /\.gallery-media\.mode-full img,\n\.gallery-media\.mode-art img,\n\.gallery-media\.mode-guide img \{ object-fit: contain/);
  assert.match(catalogue, /teeColours/);
  assert.match(catalogue, /Off White/);
  assert.match(catalogue, /Midnight Navy/);
  assert.match(catalogue, /Wine Burgundy/);
  assert.match(globalStyles, /\.product-detail \{[^}]*grid-template-columns: minmax\(0,760px\) minmax\(360px,520px\)/);
  assert.match(globalStyles, /\.shop-section \{ padding: 56px 2vw 130px; \}/);
  assert.match(globalStyles, /\.related-section \{ padding: 64px 0 30px; \}/);
  assert.match(globalStyles, /\.shop-section \{ padding-top: 28px; \}/);
  assert.match(globalStyles, /\.related-section \{ padding-top: 28px; \}/);
  assert.match(globalStyles, /\.related-section \.section-heading h2 \{ font-size: clamp\(40px,5vw,70px\); \}/);
  assert.match(globalStyles, /font-weight: 400;/);
  assert.match(globalStyles, /body\.font-system[\s\S]*?--font-manrope/);
  assert.match(globalStyles, /--font-source-serif/);
  assert.match(globalStyles, /\.product-buy-panel h1 \{[^}]*font-size: clamp\(34px,2\.65vw,44px\)[^}]*white-space: nowrap/);
  assert.match(globalStyles, /@media \(max-width: 680px\)[\s\S]*?\.product-buy-panel h1 \{[^}]*font-size: clamp\(27px,7\.2vw,32px\)[^}]*white-space: nowrap/);
  assert.match(globalStyles, /\.product-choice \{ padding: 6px 0; border-top: 0; \}/);
  assert.match(globalStyles, /\.colour-options \{[^}]*flex-wrap: nowrap[^}]*overflow-x: auto/);
  assert.match(globalStyles, /\.product-photo-scroller button > \.gallery-media \{ height: 72px; \}/);
  assert.match(globalStyles, /\.size-options \{[^}]*grid-template-columns: repeat\(6,minmax\(0,1fr\)\)/);
  assert.match(globalStyles, /\.size-options button \{[^}]*aspect-ratio: 1;[^}]*border-radius: 50%/);
  assert.match(globalStyles, /\.size-guide-backdrop/);
  assert.match(globalStyles, /\.size-guide-dialog/);
  assert.match(globalStyles, /\.size-guide-dialog-scroll \{[^}]*overflow-y: auto/);
  assert.match(globalStyles, /\.size-guide-dialog-footer/);
  assert.match(globalStyles, /\.announcement \{[^}]*background: #252433;[^}]*color: #f8f5ee;[^}]*font-size: 14px/);
  assert.match(globalStyles, /\.announcement-set i \{[^}]*color: #d7866c/);
  assert.match(globalStyles, /\.available-offers-product/);
  assert.match(globalStyles, /\.discount-code-form/);
  assert.match(adminStyles, /--font-manrope/);
  assert.match(adminStyles, /--font-source-serif/);
  assert.match(adminStyles, /\.admin-page-heading h1 \{ font-size: clamp\(38px,4\.6vw,56px\); \}/);
  assert.match(globalStyles, /\[data-reveal\]\[data-revealed="true"\]/);
  assert.match(commerceShell, /announcement-track/);
  assert.match(commerceShell, /menuItems\.map/);
  assert.match(commerceShell, /IDEA BEHIND DAWN/);
  assert.match(commerceShell, /item\.dataset\.revealed = "true"/);
  assert.doesNotMatch(commerceShell, /classList\.add\("is-visible"\)/);
  assert.match(commerceShell, /CART &amp; CHECKOUT COMING SOON/);
  assert.match(productCard, /ORDERS OPENING SOON/);
  assert.match(productDetail, /PREVIEW ONLY/);
  assert.match(checkoutRoute, /Secure checkout is not open yet/);
  assert.match(checkoutRoute, /\n\s+503,\n/);
  assert.match(commerceFlags, /previewEnabled \|\| isEnabled\("SHOPIFY_CART_ENABLED"\)/);
  assert.match(commerceFlags, /cartEnabled && isEnabled\("SHOPIFY_CHECKOUT_ENABLED"\)/);
  assert.doesNotMatch(commerceShell, /fetch\("\/api\/checkout"/);
  assert.doesNotMatch(commerceShell, /\bCOD\b|cash on delivery/i);
  assert.doesNotMatch(productDetail, /\bCOD\b|cash on delivery/i);

  const requiredArtwork = [
    "../public/images/dawn-logo-header.png",
    "../public/images/editorial/hero-dawn.webp",
    "../public/images/editorial/studio-form.webp",
    "../public/images/editorial/studio-orbit.webp",
    "../public/images/editorial/studio-signal.webp",
    "../public/images/product-guides/tee-240-gsm-size-guide.webp",
    "../public/images/products/cycle-at-dawn/mockup-front-back.png",
    "../public/images/products/cycle-at-dawn/model-front.webp",
    "../public/images/products/cycle-at-dawn/model-back.webp",
    "../public/images/products/metro-pulse/model-front.webp",
    "../public/images/products/night-transit/model-front.webp",
    "../public/images/products/skyline-anime/model-front.webp",
    "../public/images/products/local-frequency/model-front.webp",
  ];

  await Promise.all(
    requiredArtwork.map((path) => access(new URL(path, import.meta.url))),
  );
});

test("keeps keyboard overlays accessible and publishes technical SEO signals", async () => {
  const [shell, styles, rootLayout, homePage, productPage, robots, sitemap, seo] = await Promise.all([
    readFile(new URL("../app/CommerceShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/robots.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/sitemap.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/seo.ts", import.meta.url), "utf8"),
  ]);

  assert.match(shell, /className="skip-link" href="#main-content"/);
  assert.match(shell, /id="main-content" tabIndex=\{-1\}/);
  assert.match(shell, /role="dialog"/);
  assert.match(shell, /inert=\{!cartOpen\}/);
  assert.match(shell, /inert=\{!menuOpen\}/);
  assert.match(shell, /handleOverlayKeyDown/);
  assert.match(shell, /event\.key === "Escape"/);
  assert.match(shell, /event\.key !== "Tab"/);
  assert.match(shell, /returnFocusRef/);
  assert.match(styles, /\.skip-link:focus-visible/);
  assert.match(styles, /:where\(a, button, input, textarea, select, \[tabindex\]\):focus-visible/);

  assert.match(rootLayout, /metadataBase/);
  assert.match(homePage, /alternates: \{ canonical: "\/" \}/);
  assert.match(robots, /disallow: \["\/admin", "\/api", "\/cart"\]/);
  assert.match(robots, /\/sitemap\.xml/);
  assert.match(sitemap, /getStorefrontProducts/);
  assert.match(sitemap, /getStorefrontNavigation/);
  assert.match(sitemap, /`\/products\/\$\{product\.slug\}`/);
  assert.match(sitemap, /`\/shop\/\$\{collection\.handle\}`/);
  assert.match(productPage, /alternates: \{ canonical \}/);
  assert.match(productPage, /type="application\/ld\+json"/);
  assert.match(productPage, /"@type": "Product"/);
  assert.match(productPage, /"@type": "Offer"/);
  assert.match(productPage, /https:\/\/schema\.org\/OutOfStock/);
  assert.match(productPage, /JSON\.stringify\(structuredData\)\.replace/);
  assert.match(seo, /NEXT_PUBLIC_SITE_URL/);
});

test("keeps legal pages, footer links and the contact flow launch-ready", async () => {
  const [
    shell,
    styles,
    legalContent,
    policyPage,
    aboutPage,
    contactPage,
    contactForm,
    contactRoute,
    ideaPage,
    brandStructure,
    sitemap,
    sizeGuidePage,
    trackOrderPage,
    trackOrderForm,
    trackOrderRoute,
    ordersServer,
  ] = await Promise.all([
    readFile(new URL("../app/CommerceShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../lib/legal-content.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/PolicyPage.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/about/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/contact-us/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/contact-us/ContactForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/contact/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/idea/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/brand-structure.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/sitemap.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/help/size-guide/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/track-order/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/track-order/TrackOrderForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/orders/track/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/shopify/orders.server.ts", import.meta.url), "utf8"),
  ]);

  for (const href of [
    "/about",
    "/help/size-guide",
    "/privacy-policy",
    "/terms-and-conditions",
    "/return-exchange-policy",
    "/shipping-policy",
    "/contact-us",
    "/track-order",
  ]) {
    assert.match(shell, new RegExp(`href="${href}"`));
  }
  assert.match(sitemap, /"\/track-order"/);
  assert.match(trackOrderPage, /TrackOrderForm/);
  assert.match(trackOrderForm, /\/api\/orders\/track/);
  assert.match(trackOrderRoute, /findOrderForTracking/);
  assert.match(ordersServer, /read_orders/);
  assert.match(ordersServer, /trackingInfo/);
  assert.match(styles, /\.track-order-result/);
  assert.doesNotMatch(shell, /href="\/idea"/);
  assert.match(shell, /url: "\/idea"/);
  assert.doesNotMatch(aboutPage, /HelpLinks/);
  assert.doesNotMatch(contactPage, /HelpLinks/);
  assert.doesNotMatch(sizeGuidePage, /HelpLinks/);
  assert.doesNotMatch(policyPage, /HelpLinks/);
  assert.match(shell, /footer-bar/);
  assert.match(ideaPage, /tShirtDepartment/);
  assert.match(ideaPage, /Pehli roshni\./);
  assert.match(ideaPage, /सवेरा/);
  assert.match(ideaPage, /idea-frequency/);
  assert.doesNotMatch(ideaPage, /IdeaFrequencySlideshow/);
  assert.doesNotMatch(brandStructure, /images: \[/);
  assert.match(brandStructure, /\/shop\/t-shirts\/original/);
  assert.match(brandStructure, /id: "afterlight"/);
  assert.match(brandStructure, /id: "studio"/);
  assert.match(brandStructure, /id: "hoodies"/);
  assert.match(sitemap, /"\/idea"/);
  assert.match(shell, /instagram\.com\/dawnclothingin/);
  assert.match(shell, /facebook\.com\/dawnclothingin/);
  assert.match(styles, /\.footer-columns \{[^}]*grid-template-columns: repeat\(3/);
  assert.match(styles, /@media \(max-width: 680px\)[\s\S]*?\.footer-policy-links \{ grid-template-columns: 1fr; justify-items: center/);
  assert.match(styles, /\.footer-socials \{[^}]*justify-items: center/);
  assert.doesNotMatch(shell, /Idea behind DAWN/);
  assert.match(styles, /\.legal-hero h1 \{[^}]*font-weight: 700;[^}]*text-transform: none/);
  assert.match(styles, /\.legal-content h2 \{[^}]*font-weight: 700/);

  assert.match(legalContent, /effectiveDate: "14 August 2026"/);
  assert.match(legalContent, /Sarvottam Complex Road Adarsh Nagar, Udaipur, Rajasthan, 313002, India/);
  assert.match(legalContent, /within 7 calendar days of delivery/);
  assert.match(legalContent, /Cancellation is unavailable after dispatch/);
  assert.match(legalContent, /processed and shipped within 2–3 business days/);
  assert.match(legalContent, /takes 3–5 business days after dispatch/);
  assert.match(legalContent, /International delivery is not available/);
  assert.match(policyPage, /\{section\.heading\}/);
  assert.match(aboutPage, /Principal office address/);
  assert.match(aboutPage, /Grievance contact details/);
  assert.match(contactPage, /<ContactForm \/>/);

  for (const field of ["name", "email", "phone", "comment", "company"]) {
    assert.match(contactForm, new RegExp(`name="${field}"`));
  }
  assert.match(contactForm, /aria-busy=\{status === "sending"\}/);
  assert.match(contactForm, /role=\{status === "error" \? "alert" : "status"\}/);
  assert.match(contactForm, /get back to you within 1–2 business days/);
  assert.doesNotMatch(contactPage, /tel:\+916376567432/);
  assert.equal((aboutPage.match(/tel:\+916376567432/g) ?? []).length, 1);
  assert.match(styles, /\.afterlight-teaser-copy \{[^}]*justify-items: center;[^}]*text-align: center/);
  assert.match(styles, /\.home-showcase-card \{[^}]*align-items: center;[^}]*justify-content: center/);
  assert.match(styles, /\.home-showcase-copy \{[^}]*align-items: center;[^}]*text-align: center/);
  assert.match(contactRoute, /RESEND_API_KEY/);
  assert.match(contactRoute, /website@forms\.dawnclothing\.in/);
  assert.match(contactRoute, /to: \["dawncares@dawnclothing\.in"\]/);
  assert.match(contactRoute, /reply_to: email/);
  assert.match(contactRoute, /origin !== request\.nextUrl\.origin/);
  assert.match(contactRoute, /clean\(data\.company, 100\)/);
});

test("uses the minimal OpenNext Cloudflare runtime without legacy services", async () => {
  const [packageSource, wranglerSource, openNextSource, nextConfig, envExample] =
    await Promise.all([
      readFile(new URL("../package.json", import.meta.url), "utf8"),
      readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
      readFile(new URL("../open-next.config.ts", import.meta.url), "utf8"),
      readFile(new URL("../next.config.ts", import.meta.url), "utf8"),
      readFile(new URL("../.env.example", import.meta.url), "utf8"),
    ]);

  const packageManifest = JSON.parse(packageSource);
  const wrangler = JSON.parse(wranglerSource);

  assert.equal(packageManifest.scripts.dev, "next dev");
  assert.equal(packageManifest.scripts.build, "next build");
  assert.equal(packageManifest.dependencies["@opennextjs/cloudflare"], "1.20.2");
  assert.equal(packageManifest.dependencies["drizzle-orm"], undefined);
  assert.equal(packageManifest.devDependencies.vinext, undefined);
  assert.equal(wrangler.main, ".open-next/worker.js");
  assert.deepEqual(wrangler.compatibility_flags, ["nodejs_compat"]);
  assert.equal(wrangler.keep_vars, true);
  assert.equal(wrangler.assets.directory, ".open-next/assets");
  assert.deepEqual(wrangler.vars, {
    NEXT_PUBLIC_SITE_URL: "https://dawnclothing.in",
    NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: "18f0ev-51.myshopify.com",
    SHOPIFY_STOREFRONT_API_VERSION: "2026-07",
    SHOPIFY_CART_ENABLED: "true",
    SHOPIFY_CHECKOUT_ENABLED: "true",
  });
  assert.deepEqual(wrangler.secrets.required, [
    "SHOPIFY_STOREFRONT_PRIVATE_TOKEN",
    "SHOPIFY_ADMIN_CLIENT_SECRET",
    "ADMIN_SESSION_SECRET",
    "ADMIN_PASSWORD",
    "RESEND_API_KEY",
  ]);
  assert.equal(wrangler.d1_databases, undefined);
  assert.equal(wrangler.env, undefined);
  assert.match(openNextSource, /defineCloudflareConfig/);
  assert.match(nextConfig, /cdn\.shopify\.com/);
  assert.match(nextConfig, /unoptimized: true/);
  assert.match(envExample, /NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN/);
  assert.match(envExample, /SHOPIFY_ADMIN_CLIENT_ID/);
  assert.match(envExample, /SHOPIFY_ADMIN_CLIENT_SECRET/);
  assert.match(envExample, /SHOPIFY_ADMIN_API_TOKEN/);
  assert.doesNotMatch(envExample, /IMAGEKIT|POLICY_AUD|TEAM_DOMAIN/);

  const retiredPaths = [
    "../db/schema.ts",
    "../drizzle.config.ts",
    "../worker/index.ts",
    "../vite.config.ts",
    "../app/chatgpt-auth.ts",
    "../lib/catalog-service.ts",
  ];

  for (const path of retiredPaths) {
    await assert.rejects(access(new URL(path, import.meta.url)));
  }
});

test("uses a typed server-first Shopify Storefront client", async () => {
  const [client, catalogue, verificationScript, packageSource] =
    await Promise.all([
      readFile(
        new URL("../lib/shopify/storefront.server.ts", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("../lib/shopify/catalog.server.ts", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("../scripts/verify-shopify.mts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../package.json", import.meta.url), "utf8"),
    ]);

  const packageManifest = JSON.parse(packageSource);

  assert.match(client, /Shopify-Storefront-Private-Token/);
  assert.match(client, /X-Shopify-Storefront-Access-Token/);
  assert.match(client, /SHOPIFY_STOREFRONT_API_VERSION/);
  assert.match(catalogue, /quantityAvailable/);
  assert.match(catalogue, /compareAtPrice/);
  assert.match(catalogue, /swatch \{ color \}/);
  assert.match(catalogue, /material: metafield\(namespace: "custom", key: "material"\)/);
  assert.match(catalogue, /detailLines: metafield\(namespace: "custom", key: "detail_lines"\)/);
  assert.match(catalogue, /query DawnProductDetail\(\$handle: String!\)/);
  assert.match(catalogue, /DawnProductDetail[\s\S]*?images\(first: 50\)/);
  assert.equal((catalogue.match(/images\(first: 12\)/g) ?? []).length, 2);
  assert.match(catalogue, /cache: "no-store"/);
  assert.match(verificationScript, /getShopifyCatalogPage/);
  assert.match(verificationScript, /catalogueGate/);
  assert.match(verificationScript, /Expected at least \$\{expectedProducts\.size\} Headless products/);
  assert.match(verificationScript, /Color × Size combination/);
  assert.match(verificationScript, /at least one gallery image/);
  assert.equal(
    packageManifest.scripts["shopify:verify"],
    "node --env-file=.env.local --experimental-strip-types scripts/verify-shopify.mts",
  );
  assert.doesNotMatch(client, /shpat_|shpua_/);
});

test("blocks stale and unavailable merchandise from cart checkout", async () => {
  const [
    catalogue,
    cartServer,
    cartRoute,
    discountRoute,
    cartCompatibilityRoute,
    checkoutRoute,
    cartContext,
    commerceShell,
    availabilityRoute,
    productCard,
    productDetail,
    offerCards,
    storefrontOffers,
    storefrontCatalog,
  ] =
    await Promise.all([
      readFile(
        new URL("../lib/shopify/catalog.server.ts", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("../lib/shopify/cart.server.ts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../app/api/cart/route.ts", import.meta.url), "utf8"),
      readFile(new URL("../app/api/cart/discount/route.ts", import.meta.url), "utf8"),
      readFile(new URL("../app/cart/page.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("../app/api/checkout/route.ts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../app/cart-context.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/CommerceShell.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("../app/api/catalog/availability/route.ts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../app/ProductCard.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/ProductDetail.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/OfferCards.tsx", import.meta.url), "utf8"),
      readFile(new URL("../lib/storefront-offers.server.ts", import.meta.url), "utf8"),
      readFile(new URL("../lib/storefront-catalog.server.ts", import.meta.url), "utf8"),
    ]);

  assert.match(catalogue, /cache: "no-store"/);
  assert.match(cartServer, /MERCHANDISE_OUT_OF_STOCK/);
  assert.match(cartServer, /MERCHANDISE_NOT_ENOUGH_STOCK/);
  assert.match(cartServer, /\.filter\(\(line\) => line\.quantity > 0\)/);
  assert.match(cartServer, /getUnavailableShopifyCartLineIds/);
  assert.match(cartServer, /removeShopifyCartLines/);
  assert.match(cartServer, /allowAvailabilityWarnings: true/);
  assert.match(cartServer, /cartDiscountCodesUpdate/);
  assert.match(cartServer, /discountApplications/);
  assert.match(cartServer, /CartAutomaticDiscountApplication/);
  assert.match(cartServer, /CartCodeDiscountApplication/);
  assert.match(cartRoute, /ShopifyCartAvailabilityError/);
  assert.match(cartRoute, /status: 409/);
  assert.match(cartRoute, /getUnavailableShopifyCartLineIds\(cart\)/);
  assert.match(cartRoute, /removeShopifyCartLines/);
  assert.match(discountRoute, /getCommerceFeatureFlags/);
  assert.match(discountRoute, /isSameOrigin/);
  assert.match(discountRoute, /existingCodes/);
  assert.match(discountRoute, /Discount code is not applicable to this bag/);
  assert.match(discountRoute, /updateShopifyCartDiscountCodes\([\s\S]*?existingCodes/);
  assert.match(discountRoute, /\.slice\(0, 5\)/);
  assert.match(cartCompatibilityRoute, /redirect\("\/\?bag=open"\)/);
  assert.match(checkoutRoute, /cartView\.totalQuantity <= 0/);
  assert.match(checkoutRoute, /!line\.merchandise\.availableForSale/);
  assert.match(checkoutRoute, /cart: cartView/);
  assert.match(cartContext, /"cart" in payload/);
  assert.match(commerceShell, /cartCanCheckout/);
  assert.match(commerceShell, /disabled=\{isCartBusy \|\| !cartCanCheckout\}/);
  assert.match(commerceShell, /url\.searchParams\.get\("bag"\) !== "open"/);
  assert.match(commerceShell, /openCart\(\)/);
  assert.match(availabilityRoute, /getShopifyCatalogPage/);
  assert.match(availabilityRoute, /Cache-Control", "no-store"/);
  assert.match(cartContext, /visibilitychange/);
  assert.match(cartContext, /pageshow/);
  assert.match(cartContext, /response\.status === 409/);
  assert.match(cartContext, /setTimeout\(\(\) => setError\(null\), 6000\)/);
  assert.match(cartContext, /setTimeout\(\(\) => setDiscountNotice\(null\), 4500\)/);
  assert.match(cartContext, /fetch\("\/api\/cart\/discount"/);
  assert.match(commerceShell, /className="discount-code-form"/);
  assert.match(commerceShell, /className="discount-code-panel"/);
  assert.match(commerceShell, /BAG TOTAL/);
  assert.match(commerceShell, /preDiscountSubtotal/);
  assert.match(commerceShell, /COUPON DISCOUNT/);
  assert.match(commerceShell, /GRAND TOTAL/);
  assert.match(commerceShell, /visibleCartDiscounts\.map/);
  assert.match(commerceShell, /targetType !== "SHIPPING_LINE"/);
  assert.match(cartServer, /targetType/);
  assert.match(cartServer, /preDiscountSubtotal/);
  assert.match(commerceShell, /removeDiscountCode/);
  assert.match(offerCards, /appliedCodes\.some/);
  assert.match(offerCards, /appliedDiscounts\.some/);
  assert.match(offerCards, /discount\.type === "automatic"/);
  assert.match(offerCards, /is-applied/);
  assert.match(cartContext, /This offer is already applied automatically\./);
  assert.match(cartContext, /normalizedDiscountName\(discount\.title\)/);
  assert.match(storefrontOffers, /shopifyAdminRequest/);
  assert.match(storefrontOffers, /DiscountAutomaticBxgy\s*\{[\s\S]*?shortSummary:\s*summary/);
  assert.match(storefrontOffers, /DiscountCodeBxgy\s*\{[\s\S]*?shortSummary:\s*summary/);
  assert.match(storefrontOffers, /Minimum quantity of \$\{discount\.minimumRequirement\.greaterThanOrEqualToQuantity\}/);
  assert.match(storefrontOffers, /Minimum purchase of \$\{formatMinimumAmount\(minimum\.amount, minimum\.currencyCode\)\}/);
  assert.match(storefrontOffers, /customerBuys\s*\{[\s\S]*?DiscountQuantity\s*\{ quantity \}/);
  assert.match(storefrontOffers, /query: "status:active"/);
  assert.match(storefrontOffers, /PUBLIC_DISCOUNT_TAG = "storefront"/);
  assert.match(storefrontOffers, /taggedForStorefront/);
  assert.match(storefrontOffers, /tags\.some/);
  assert.match(storefrontOffers, /requiredScopes: \["read_discounts"\]/);
  assert.match(storefrontOffers, /getStorefrontOfferDiagnostic/);
  assert.match(storefrontOffers, /getShopifyAdminScopeStatus/);
  assert.match(storefrontOffers, /Shopify public offer discovery failed/);
  assert.doesNotMatch(storefrontOffers, /tag:storefront/);
  assert.match(productCard, /cart\.variantAvailability\[variant\.id\]/);
  assert.match(productDetail, /cart\.variantAvailability\[baseSelectedVariant\.id\]/);
  assert.match(storefrontCatalog, /function optionNameMatches/);
  assert.match(storefrontCatalog, /actual === "colour"/);
  assert.match(storefrontCatalog, /function variantOptionValues/);
  assert.match(storefrontCatalog, /product\.variants\.nodes\.flatMap/);
  assert.match(storefrontCatalog, /const sizeValues = variantOptionValues\(product, "Size"\)/);
  assert.match(storefrontCatalog, /sizes: sizeValues,/);
  assert.doesNotMatch(storefrontCatalog, /const sizeValues = optionValues/);
  assert.match(productDetail, /product\.sizes\[0\] \?\? ""/);
  assert.match(productDetail, /\(!size \|\| \(variant\.size \?\? ""\)\.toUpperCase\(\) === size\.toUpperCase\(\)\)/);
  assert.match(productDetail, /product\.sizes\.length \?/);
  assert.match(productCard, /addableVariants/);
  assert.match(productCard, /availableColors\.length === 1/);
  assert.match(productCard, /pickedSize/);
  assert.match(productCard, /product-card-sizes/);
  assert.match(productCard, /product-card-image is-alt/);
  assert.match(productCard, /normalizeProductColor\(variant\.color\)/);
  assert.match(productCard, /setSelectedColor\(color\.name\)/);
  assert.match(productCard, /const selectedVariantImage = selectedColor/);
  assert.match(productCard, /quickAddVariant\?\.imageUrl \?\?/);
  assert.match(productCard, /selectedVariantImage \?\? product\.colorGalleries\[selectedColor\]/);
  assert.match(productCard, /const cardImage = selectedColorImage \?\? product\.image/);
  assert.match(productCard, /allAvailableVariantsAtCartLimit/);
  assert.match(productCard, /soldOut/);
  assert.match(productCard, /is-sold-out/);
  assert.match(productCard, /MAXIMUM IN BAG/);
  assert.match(productDetail, /selectedVariantAtCartLimit/);
  assert.match(productDetail, /MAXIMUM IN BAG/);
  assert.match(commerceShell, /maximum available quantity for this size/);
  assert.match(commerceShell, /className="cart-delete"/);
  assert.match(commerceShell, /className=\{`cart-line \$\{lineUnavailable/);
});

test("keeps the custom admin limited to Shopify-backed content operations", async () => {
  const [shell, overview, contentPage, shopPagesPage, shopIndexPage, shopCollectionPage, tShirtsPage, hoodiesPage, shopPresentationDeleteForm, pagesPage, navigationPage, settingsPage, adminNotice, deletePageForm, layout, login, auth, adminClient, adminContent, storefrontContent, contentModel, actions, nextConfig, storefrontCatalog, catalogQuery, productCardsPage, adminSubmitButton, contentDeleteForm, catalogView, storefront, afterlightPage] = await Promise.all([
    readFile(new URL("../app/admin/AdminShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/content/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/shop-pages/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/shop/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/shop/[handle]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/shop/t-shirts/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/shop/hoodies/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/shop-pages/ShopPresentationDeleteForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/pages/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/navigation/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/settings/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/AdminNotice.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/pages/PageDeleteForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/login/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/admin/auth.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/shopify/admin.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/shopify/admin-content.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/storefront-content.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/admin/content-model.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/actions.ts", import.meta.url), "utf8"),
    readFile(new URL("../next.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/storefront-catalog.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/shopify/catalog.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/product-cards/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/AdminSubmitButton.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/(workspace)/content/ContentDeleteForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/CatalogView.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/Storefront.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/collections/afterlight/page.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(shell, /Content/);
  assert.match(shell, /Pages/);
  assert.match(shell, /Navigation/);
  assert.match(shell, /Product cards/);
  assert.match(shell, /Shop pages/);
  assert.match(shell, /prefetch=\{false\}/);
  assert.match(overview, /prefetch=\{false\}/);
  assert.doesNotMatch(shell, /href: "\/admin\/(products|inventory|orders|customers)"/);
  assert.match(overview, /Products, variants, sizes, inventory, pricing, orders/);
  assert.match(contentPage, /Shopify Files/);
  assert.match(contentPage, /ROLLBACK/);
  assert.match(contentPage, /isEditorialContentPage/);
  assert.match(contentPage, /editorialSectionOptions/);
  assert.doesNotMatch(contentPage, /name="handle"[^>]*required/);
  assert.match(contentPage, /Saved mobile image/);
  assert.match(contentPage, /Preview Story/);
  assert.match(contentPage, /ContentDeleteForm/);
  assert.match(contentPage, /Add a showcase banner/);
  assert.doesNotMatch(contentPage, /Add an available offer/);
  assert.doesNotMatch(contentPage, /Discount code \(blank for automatic\)/);
  assert.match(contentPage, /name="showcasePlacement"/);
  assert.match(contentPage, /homeShowcasePlacements\.map/);
  assert.match(contentPage, /Destination link/);
  assert.match(shopPagesPage, /stored in Shopify Files automatically/);
  assert.match(shopPagesPage, /Products and collection membership remain Shopify-only/);
  assert.match(shopPagesPage, /getAdminShopPageWorkspace/);
  assert.match(shopPagesPage, /No Shopify collections yet/);
  assert.match(shopPagesPage, /Shopify Admin → Products → Collections/);
  assert.match(shopPagesPage, /Saved desktop banner/);
  assert.match(shopPagesPage, /Saved mobile banner/);
  assert.match(shopPagesPage, /fixedShopPages/);
  assert.match(shopPagesPage, /MAIN_SHOP_PAGE_HANDLE/);
  assert.match(shopPagesPage, /isHiddenShopifyCollectionHandle/);
  assert.match(shopPagesPage, /shopPagePublicPath/);
  assert.match(shopPagesPage, /Main Shop/);
  assert.match(shopPagesPage, /ShopPresentationDeleteForm/);
  assert.match(shopPagesPage, /Full-width banner/);
  assert.match(shopPagesPage, /Split image and copy/);
  assert.match(shopPagesPage, /Text only \(hide banner\)/);
  assert.match(shopPagesPage, /restoreShopPageRevisionAction/);
  assert.match(shopPagesPage, /OPTIONAL PRODUCT GROUPS/);
  assert.match(shopPagesPage, /saveShopCollectionGroupAction/);
  assert.match(shopIndexPage, /showCategoryTabs=\{false\}/);
  assert.match(shopIndexPage, /compactShopLayout/);
  assert.match(shopIndexPage, /getContentForStorefrontRequest\(`shop\/\$\{MAIN_SHOP_PAGE_HANDLE\}`/);
  assert.match(shopIndexPage, /heroMedia=\{heroMedia\}/);
  assert.match(shopCollectionPage, /getStorefrontCollection/);
  assert.match(shopCollectionPage, /redirect\("\/shop"\)/);
  assert.match(shopCollectionPage, /LEGACY_SHOPIFY_FRONTPAGE_HANDLE/);
  assert.match(shopCollectionPage, /getContentForStorefrontRequest/);
  assert.match(shopCollectionPage, /showCategoryTabs=\{false\}/);
  assert.match(shopCollectionPage, /compactShopLayout/);
  assert.match(shopCollectionPage, /buildStorefrontCollectionGroupsFromShopify/);
  assert.match(tShirtsPage, /getContentForStorefrontRequest\("shop\/t-shirts"/);
  assert.match(tShirtsPage, /product\.category === "t-shirts"/);
  assert.match(tShirtsPage, /getStorefrontCollection\("t-shirts"\)/);
  assert.match(tShirtsPage, /showCategoryTabs=\{false\}/);
  assert.match(tShirtsPage, /compactShopLayout/);
  assert.match(tShirtsPage, /department="t-shirts"/);
  assert.match(tShirtsPage, /filterTeeLine/);
  assert.match(tShirtsPage, /filterDepartment/);
  assert.match(catalogView, /<LineBar/);
  assert.match(catalogView, /department === "t-shirts"/);
  assert.match(tShirtsPage, /emptyDepartmentCopy/);
  assert.match(hoodiesPage, /getContentForStorefrontRequest\("shop\/hoodies"/);
  assert.match(hoodiesPage, /product\.category === "hoodies"/);
  assert.match(hoodiesPage, /getStorefrontCollection\("hoodies"\)/);
  assert.match(hoodiesPage, /showCategoryTabs=\{false\}/);
  assert.match(hoodiesPage, /compactShopLayout/);
  assert.match(shopPresentationDeleteForm, /Shopify collection and products will stay untouched/);
  assert.match(navigationPage, /\/shop\/\{collection\.handle\}/);
  assert.match(pagesPage, /Save page changes/);
  assert.match(pagesPage, /PageDeleteForm/);
  assert.match(settingsPage, /DAWN content section/);
  assert.match(settingsPage, /DAWN rollback revision/);
  assert.match(settingsPage, /DAWN product card image/);
  assert.match(settingsPage, /DAWN product card badge/);
  assert.match(settingsPage, /Product material/);
  assert.match(settingsPage, /Product fit/);
  assert.match(settingsPage, /Product care/);
  assert.match(settingsPage, /Product detail lines/);
  assert.match(settingsPage, /verifies all eight/);
  assert.match(productCardsPage, /Card badge/);
  assert.match(productCardsPage, /Save card presentation/);
  assert.match(deletePageForm, /window\.confirm/);
  assert.match(contentDeleteForm, /rollback history/);
  assert.match(catalogView, /compactShopLayout = false/);
  assert.match(catalogView, /compactShopLayout \? "is-shop-compact" : ""/);
  assert.match(catalogView, /showCategoryTabs \?/);
  assert.match(adminSubmitButton, /useFormStatus/);
  assert.match(adminSubmitButton, /disabled \|\| pending/);
  assert.match(adminNotice, /5500/);
  assert.match(adminNotice, /searchParams\.delete\("saved"\)/);
  assert.match(adminNotice, /searchParams\.delete\("error"\)/);
  assert.match(layout, /robots/);
  assert.doesNotMatch(layout, /stablePreviewAdminUrl/);
  assert.doesNotMatch(nextConfig, /WORKERS_CI_BRANCH|DAWN_BUILD_BRANCH/);
  assert.match(login, /ownerEmailCount > 0/);
  assert.match(auth, /SameSite|sameSite: "strict"/i);
  assert.match(auth, /ADMIN_PASSWORD/);
  assert.match(auth, /subtle\.digest\("SHA-256"/);
  assert.doesNotMatch(auth, /ADMIN_PASSWORD_HASH|PBKDF2/);
  assert.match(auth, /requireAdminAction/);
  assert.match(adminClient, /SHOPIFY_ADMIN_CLIENT_ID/);
  assert.match(adminClient, /SHOPIFY_ADMIN_CLIENT_SECRET/);
  assert.match(adminClient, /grant_type: "client_credentials"/);
  assert.match(adminClient, /\/admin\/oauth\/access_token/);
  assert.match(adminClient, /response\.status === 401/);
  assert.match(adminClient, /requiredScopes/);
  assert.match(adminClient, /Shopify Admin API token is missing required scope/);
  assert.match(adminClient, /pendingAdminAccessToken/);
  assert.match(adminClient, /shopifyAdminErrorMessage/);
  assert.match(adminContent, /metaobjectDefinitionCreate/);
  assert.match(adminContent, /getDawnContentModelStatus/);
  assert.match(adminContent, /getAdminShopPageWorkspace/);
  assert.doesNotMatch(adminContent, /sortKey: "created_at"/);
  assert.doesNotMatch(adminContent, /admin:\s*"MERCHANT_READ_WRITE"/);
  assert.match(adminContent, /const verified = await getDawnContentModelStatus\(\)/);
  assert.match(adminContent, /identifier:\s*\{[\s\S]*?ownerType: PRODUCT/);
  assert.match(adminContent, /seoTitle: metafield\(namespace: "global", key: "title_tag"\)/);
  assert.match(adminContent, /menus\(first: 100\)/);
  assert.match(adminContent, /metafieldsSet/);
  assert.match(adminContent, /DAWN_BADGE_NAMESPACE/);
  assert.match(adminContent, /PRODUCT_CONTENT_METAFIELD_DEFINITIONS/);
  assert.match(adminContent, /list\.single_line_text_field/);
  assert.match(adminContent, /stagedUploadsCreate/);
  assert.match(adminContent, /menuUpdate/);
  assert.match(adminContent, /pageCreate/);
  assert.match(adminContent, /pageDelete/);
  assert.match(adminContent, /metaobjectDelete/);
  assert.match(adminContent, /deleteAdminContentSection/);
  assert.match(adminContent, /revision\.resourceId === existing\.id/);
  assert.match(adminContent, /CONTENT_REVISION_RETENTION = 2/);
  assert.match(adminContent, /Fixed page sections cannot be duplicated/);
  assert.doesNotMatch(adminContent, /collectionCreate|collectionUpdate|collectionDelete|collectionAddProducts|collectionRemoveProducts/);
  assert.match(storefrontContent, /maxWidth: 2400/);
  assert.match(storefrontContent, /preferredContentType: WEBP/);
  assert.match(contentModel, /shopPageLayouts/);
  assert.match(contentModel, /fixedShopPages/);
  assert.match(contentModel, /MAIN_SHOP_PAGE_HANDLE/);
  assert.match(contentModel, /LEGACY_SHOPIFY_FRONTPAGE_HANDLE/);
  assert.match(contentModel, /shopPagePublicPath/);
  assert.match(contentModel, /SHOP_COLLECTION_GROUP_TYPE/);
  assert.match(contentModel, /editorialSectionOptions/);
  assert.match(contentModel, /HOME_SHOWCASE_TYPE/);
  assert.match(contentModel, /after_products/);
  assert.match(contentModel, /"story"/);
  assert.match(contentModel, /Story — Hero banner/);
  assert.match(contentModel, /shop\//);
  assert.match(actions, /saveShopPageAction/);
  assert.match(actions, /revalidatePath\(shopPagePublicPath\(collectionHandle\)\)/);
  assert.match(actions, /restoreShopPageRevisionAction/);
  assert.match(actions, /deleteShopPagePresentationAction/);
  assert.match(actions, /saveShopCollectionGroupAction/);
  assert.match(actions, /deleteShopCollectionGroupAction/);
  assert.match(actions, /deleteContentSectionAction/);
  assert.match(actions, /8\/8 verified/);
  assert.match(actions, /Date\.now\(\)\.toString\(36\)/);
  assert.match(actions, /This fixed page section already exists/);
  assert.match(actions, /revalidatePath\("\/story"\)/);
  assert.match(actions, /encodeHomeShowcaseSortOrder/);
  assert.match(storefrontCatalog, /buildStorefrontCollectionGroups/);
  assert.match(storefrontCatalog, /product\.collections\?\.some/);
  assert.match(storefrontCatalog, /buildStorefrontCollectionGroupsFromShopify/);
  assert.match(storefrontCatalog, /productsByHandle/);
  assert.match(catalogQuery, /badge: metafield\(namespace: "custom", key: "badge"\)/);
  assert.match(catalogQuery, /care: metafield\(namespace: "custom", key: "care"\)/);
  assert.match(catalogQuery, /collections\(first: 12\)/);
  assert.match(actions, /revalidatePath\("\/", "layout"\)/);
  assert.match(catalogView, /catalog-banner-overlay/);
  assert.match(catalogView, /CatalogBannerSlideshow/);
  assert.match(catalogView, /showAllBannerSlideshow/);
  assert.match(catalogView, /catalog-group-heading is-overlay/);
  assert.match(catalogView, /media\.mobile\.url/);
  assert.match(storefront, /home-shop/);
  assert.match(storefront, /\{shop\}/);
  assert.doesNotMatch(storefront, /HomeShowcaseCards/);
  assert.doesNotMatch(storefront, /afterlight-teaser-media/);
  assert.doesNotMatch(storefront, /world-card-large/);
  assert.doesNotMatch(catalogView, /collectionTag/);
  assert.match(afterlightPage, /afterlight-hero-media/);
  assert.match(afterlightPage, /movement\.mobileImage \? <source media="\(max-width: 720px\)" srcSet=\{movement\.mobileImage\}/);
  assert.match(afterlightPage, /section\?\.image\?\.url \|\| section\?\.mobileImage\?\.url \|\| fallback\.image/);
  assert.doesNotMatch(adminContent, /inventoryAdjust|inventorySet|productCreate|productUpdate|productVariantsBulk/);
  assert.doesNotMatch(actions, /inventory|productCreate|productUpdate/i);
});
