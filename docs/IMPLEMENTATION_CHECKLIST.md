# DAWN implementation checklist

## 1. Recovery and prerequisites

- [x] Confirm local `main` matched GitHub `origin/main`.
- [x] Preserve the original storefront, animations and artwork.
- [x] Create isolated `codex/shopify-headless-migration` branch.
- [x] Verify portable Node.js and npm.
- [x] Install the current OpenNext Cloudflare adapter.
- [x] Replace the obsolete vinext/D1/Access runtime configuration.
- [x] Complete a standard Next.js production build.
- [x] Complete lint and source-integrity tests.
- [x] Commit the clean architecture baseline.

## 2. Shopify foundation

- [x] Create or confirm the DAWN Shopify store and owner access.
- [x] Select and purchase the Shopify plan appropriate for launch.
- [x] Install the official Headless sales channel.
- [x] Create the `Dawn Website` storefront and save minimum Storefront permissions.
- [x] Record the shop domain and public/private tokens securely in ignored
  local environment storage.
- [x] Revalidate public and private Storefront tokens independently without
  displaying their values.
- [x] Rename the Shopify store from the placeholder to `DAWN`.
- [x] Verify India is active and INR, metric units and India time zone are set.
- [x] Verify one active India inventory location exists.
- [ ] Confirm the legal business name and existing address with the owner.
- [ ] Configure customer-facing sender email and authenticate the Zoho domain.
- [ ] Configure store policies before checkout testing.
- [x] Document product categories, options, variants, SKU and inventory rules.

Verified permission set:

- Enabled: product listings, product inventory, content, read/write checkout,
  and metaobjects.
- Disabled: product tags, pickup locations, customer read/write/tags, selling
  plans, bulk read/write, bundles, and Shop Pay instalment pricing.

## 3. Product and content model

- [x] Map the six prototype products to Shopify products and variants.
- [x] Document the six-product Shopify mapping and first-product verification
  gate in `docs/SHOPIFY_PRODUCT_MODEL.md`.
- [x] Record the provisional `230 GSM` T-shirt specification and zero-stock
  prototype status.
- [x] Confirm the final T-shirt size run as `XS`, `S`, `M`, `L`, `XL`, `XXL`.
- [x] Choose a no-SKU launch catalogue using Shopify's automatic Product and
  Variant IDs; reserve `DAWN-{STYLE}-{COLOUR}-{SIZE}` only for a future
  fulfilment or integration requirement.
- [x] Confirm Shopify Admin bulk editing does not require Headless Storefront
  API bulk-operation permissions; keep those permissions disabled.
- [x] Confirm standard Black as the initial **Cycle at Dawn Tee** garment
  colour; add other colours only when physical colourways are defined.
- [x] Replace the older `240 GSM` local copy and size-guide artwork with the
  confirmed `230 GSM` specification before publishing.
- [x] Obtain owner visual approval for the final 230 GSM size-guide asset.
- [x] Prepare and validate a Shopify CSV for five unpublished T-shirt Drafts,
  explicit Black color options and 30 zero-stock color/size variants.
- [x] Prepare a one-product Cycle at Dawn test CSV as the import safety gate.
- [x] Cancel both CSV previews without importing after Shopify ambiguously
  described variant rows as separate products; retain the files only as
  recovery artifacts.
- [x] Create the five T-shirt Drafts through the normal Shopify Admin product
  form, without manually assigned SKUs.
- [x] Create and save **Cycle at Dawn Tee** as the first Draft with five ordered
  media assets, Black/size variants, blank SKUs, zero inventory, reviewed SEO,
  and every publishing channel disabled.
- [x] Prepare numbered five-file upload folders and a consolidated quick-entry
  guide for all five current T-shirts.
- [x] Complete and save the duplicated **Metro Pulse Tee** Draft.
- [x] Verify all five products are Draft and each has one approved standard
  garment colour plus six size variants, zero provisional inventory and no
  invented shipping weight.
- [x] Record that connected Color option values must be selected from
  Shopify's standard category-metafield entries rather than renamed as plain
  text after duplication.
- [x] Complete a read-only Cycle at Dawn preview-readiness audit covering its
  Draft/unpublished state, core copy, media order, price, connected Black
  colour, six sizes, zero availability, handle and SEO.
- [x] Change only Cycle at Dawn to Active and publish it to
  Dawn Website/Headless for the first controlled zero-stock API test.
- [x] Publish the remaining approved preview products to Headless only after
  Cycle integration verification; never use All channels for preview setup.
- [x] Correct Metro Pulse and Local Frequency to their approved ₹1,799 prices
  across all six variants.
- [x] Remove the exact duplicate second set of five media entries from Night
  Transit, Skyline Anime and Local Frequency.
- [x] Pass the expanded catalogue gate: five products, 30 variants, five
  images per product, approved INR prices and zero-stock unavailability.
- [ ] Obtain final production measurements and packed shipping weight.
- [ ] Upload approved product and campaign media to Shopify Files.
- [ ] Define homepage/marketing metaobjects.
- [ ] Define approved section types and validation rules.
- [ ] Create Shopify header and footer menus.
- [ ] Define landing/editorial page data and SEO fields.

## 4. Storefront integration

- [x] Add a typed, server-first Shopify Storefront API client.
- [x] Verify an authenticated, read-only live shop/catalogue query.
- [x] Add a resilient server-side adapter that overlays active Shopify
  commerce data on the preserved local presentation model and falls back
  safely when Shopify is unavailable.
- [x] Route the homepage, shop/category pages, product pages and root commerce
  shell through the shared runtime catalogue.
- [x] Verify Cycle at Dawn maps to ₹1,699, six sizes, five gallery images and
  unavailable status without exposing credentials.
- [x] Visually verify the Shopify-backed Cycle product page in Google Chrome
  and confirm the preserved layout, gallery, price, sizes and animations.
- [x] Prevent the product thumbnail gallery from scrolling the whole document
  down when a product route opens; keep thumbnail movement horizontal-only.
- [x] Confirm in Google Chrome that clicking a product card now opens its
  product page at the top on desktop.
- [x] Fit the homepage Afterlight and sticky-story headlines within a 390px
  viewport and prevent intentional off-canvas animation/drawer elements from
  creating horizontal page scrolling.
- [x] Complete the owner visual check of the corrected homepage, Shop and one
  product route at phone width in Google Chrome.
- [ ] Replace local product data with cached Shopify product/collection queries.
- [x] Preserve every existing page, animation and responsive interaction
  through the browse-only desktop/mobile visual gate.
- [x] Retain static generation with five-minute Shopify catalogue revalidation
  and a tagged cache boundary.
- [ ] Replace the prototype cart with Shopify Cart API operations.
- [ ] Redirect checkout through the current Shopify `checkoutUrl`.
- [ ] Add robust empty, loading, unavailable and API-error states.

## 5. Custom content admin

- [ ] Implement session authentication and role checks without Zero Trust.
- [ ] Add CSRF protection, rate limiting and secure cookie settings.
- [ ] Create, reorder, duplicate, hide and publish approved sections.
- [ ] Create landing/editorial pages from approved templates.
- [ ] Edit SEO title, description, handle and social image.
- [ ] Add/remove pages from Shopify navigation.
- [ ] Add draft preview and safe rollback/version behaviour.
- [ ] Ensure the panel cannot modify products, inventory, orders or payments.

## 6. Launch configuration

- [x] Approve a browse-only soft-launch phase before cart, checkout, payments
  and the custom content panel are ready.
- [x] For the browse-only launch, make every cart/checkout/order action
  unavailable or clearly label it `Coming soon`; do not accept orders.
- [x] Complete a minimum phone-width smoke test before the browse-only launch;
  deeper responsive refinement remains part of the following build phase.
- [x] Connect the GitHub repository to Cloudflare Workers Builds only after the
  recovery branch is reviewed, pushed and selected intentionally.
- [x] Configure production branch `main`, non-production branch builds, the
  reviewed OpenNext build/deploy/upload commands, root directory, public build
  values and encrypted private Storefront token.
- [ ] Configure Shopify payment provider for India.
- [ ] Keep COD disabled for launch.
- [ ] Configure shipping rates, taxes, returns and notifications in Shopify.
- [ ] Add legal, privacy, shipping, return and contact pages.
- [ ] Add sitemap, robots, canonical URLs and product structured data.
- [ ] Validate accessibility, mobile performance and reduced-motion behaviour.
- [x] Configure Cloudflare Git builds and preview/production variables.
- [x] Confirm no existing DAWN Worker/Pages deployment or remote variables need
  to be migrated.
- [x] Declare the private Storefront token as a required Cloudflare secret.
- [x] Test Cloudflare preview without using the in-app browser.
- [x] Promote the owner-approved browse-only release to `main` by normal
  fast-forward and verify Cloudflare's automatic production deployment.
- [ ] Connect `dawnclothing.in` while preserving all Zoho email DNS records.
- [ ] Complete end-to-end test orders before public launch.

## 7. Agreed release sequence

Planning estimate:

| Remaining phase | Estimate |
| --- | ---: |
| Activate remaining products, verify catalogue, collections and menus | 0.5–1 day |
| Shopify Cart API and hosted checkout | 1–1.5 days |
| Payments, shipping, taxes, policies and Zoho sender email | 1–2 days |
| Cloudflare preview, environment secrets and domain connection | 0.5–1 day |
| Mobile/desktop QA, SEO, performance and test orders | 1–2 days |
| Custom admin v1: sections, pages, navigation, preview and authentication | 2–3 days |

The current navigation is sufficient for the browse-only preview. Shopify- or
custom-admin-managed menus follow in the content/admin phase. Domain connection
follows a successful Cloudflare preview and must preserve Zoho DNS. The total
range is approximately 6.5–10.5 focused working days; seven days is the
aggressive lower-bound target and 8–10 days is safer.

### Browse-only soft launch - target: 28 July 2026

- [x] Activate Metro Pulse, Night Transit, Skyline Anime and Local Frequency
  with zero stock and publish only to Dawn Website/Headless.
- [x] Verify all five products and all 30 variants through the safe Storefront
  API command.
- [x] Hide or replace unfinished cart, checkout and order interactions with a
  clear `Coming soon` state.
- [x] Complete desktop and minimum phone-width smoke tests in Google Chrome.
- [x] Complete the final production build, tests, lint and tracked-file
  secret-safety audit; confirm `.env.local` remains ignored and `tmp/` remains
  untracked and untouched.
- [x] Push the reviewed recovery branch without `tmp/` or any secret files.
- [x] Connect GitHub to the existing `dawn-clothing` Worker with `main`
  reserved as production and non-production builds enabled.
- [x] Trigger and verify the first non-production preview build from
  `codex/shopify-headless-migration`.
- [x] Verify the public preview before any custom-domain or production
  automatic-deploy decision.
- [x] Fast-forward the exact reviewed release to `main` and verify the
  Git-triggered Worker version is serving 100% of production traffic.

### Transactional launch - following two focused days

- [ ] Implement Shopify Cart API operations and redirect to hosted checkout.
- [ ] Complete payment-provider, shipping, tax, policy and notification setup.
- [ ] Test successful, failed, cancelled and unavailable-product checkout
  paths before accepting orders.

### Official-launch hardening - following four focused days

- [ ] Build the first secure custom content-admin release.
- [ ] Complete responsive/mobile refinement, accessibility, performance, SEO,
  analytics and cross-device testing.
- [ ] Connect the production domain while preserving every Zoho email DNS
  record.
- [ ] Start official marketing only after the transactional launch checklist
  and live-domain verification pass.

## Progress protocol

- [x] Maintain `docs/CURRENT_STATE.md` as the crash/restart handoff.
- [x] Maintain `docs/PROGRESS_LOG.md` with pages visited and operations
  performed.
- [ ] Update `docs/CURRENT_STATE.md` after every completed external setup or
  implementation milestone.
- [ ] Append `docs/PROGRESS_LOG.md` after every completed checklist step.
- [ ] Give the owner a brief step summary and one exact next action.
- [ ] Keep secrets and customer/payment data out of documentation and Git.
