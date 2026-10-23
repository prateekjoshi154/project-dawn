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
- [x] Configure customer-facing sender email and authenticate the Zoho domain.
  `dawncares@dawnclothing.in` is authenticated and the recommended customer
  and staff notification tests passed.
- [x] Draft store policies before live checkout. The internal policy pack is
  complete, but publication remains blocked by the final legal, GST and return-
  address fields listed under Phase 2B.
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
- [x] Replace the prototype cart with Shopify Cart API operations.
- [x] Redirect checkout through the current Shopify `checkoutUrl`.
- [x] Add robust empty, loading, unavailable and API-error states.

## 5. Custom content admin

- [x] Implement signed session authentication and server-side owner/editor/viewer
  role checks without Zero Trust; missing secrets fail closed.
- [x] Add CSRF and same-origin checks, login throttling, secure `HttpOnly` /
  `SameSite=Strict` cookies and private admin response headers.
- [x] Create, reorder, duplicate, hide, restore and publish approved sections.
- [x] Create landing/editorial pages from an approved text template.
- [x] Edit page SEO title, description and handle. Social-image selection remains
  a later presentation enhancement rather than a blocker for content-admin v1.
- [x] Add, remove and reorder page/collection links in Shopify navigation.
- [x] Add authenticated storefront preview and Shopify-backed rollback snapshots.
- [x] Ensure the panel cannot modify products, variants, prices, inventory,
  orders, customers, fulfilment or payments.
- [ ] Configure the server-only production/preview secrets, grant the documented
  Shopify Admin and Storefront content scopes, run the owner-only model bootstrap
  and complete external preview QA. No external Shopify mutation has run yet.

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
- [x] Configure Shopify payment provider for India. Razorpay is authorized and
  active; failure, success, fulfillment, cancellation/refund and inventory
  behavior passed in Shopify/Razorpay Test mode on 12 August 2026.
- [x] Keep COD disabled for launch.
- [x] Configure the current India-only shipping rates, taxes, customer-account
  controls and notifications in Shopify. Final GST/policy fields remain part
  of the official launch gate.
- [x] Add legal, privacy, shipping, return and contact pages.
- [ ] Add sitemap, robots, canonical URLs and product structured data.
- [ ] Validate accessibility, mobile performance and reduced-motion behaviour.
- [x] Configure Cloudflare Git builds and preview/production variables.
- [x] Configure Workers Builds watch paths with include `*` and excludes
  `docs/*`, `*.md` and `*.txt`. Documentation-only pushes are skipped while
  every push containing application/configuration files still builds normally.
  This changes no runtime, variable, secret, route, domain or deployment.
- [x] Confirm no existing DAWN Worker/Pages deployment or remote variables need
  to be migrated.
- [x] Declare the private Storefront token as a required Cloudflare secret.
- [x] Test Cloudflare preview without using the in-app browser.
- [x] Promote the owner-approved browse-only release to `main` by normal
  fast-forward and verify Cloudflare's automatic production deployment.
- [x] Export and inventory the complete Hostinger zone without changing DNS.
- [x] Compare the Hostinger export with authoritative public DNS and prepare
  the record-by-record Cloudflare migration plan.
- [x] Obtain owner approval for the migration plan and the DMARC reporting
  address correction.
- [x] Add the inactive Cloudflare zone and import/review the nine transferable
  records before changing nameservers.
- [x] Change the Hostinger nameservers only after the Cloudflare zone and every
  Zoho record pass the pre-cutover comparison.
- [x] Verify Cloudflare zone activation, public delegation and the copied Zoho
  MX/SPF/DKIM/DMARC records through Cloudflare and Google public resolvers.
- [x] Complete a two-way Zoho send/receive smoke test before replacing the
  existing website records.
- [x] Attach the apex Worker Custom Domain.
- [x] Verify apex HTTPS, homepage and storefront/product routes in Chrome.
- [x] Configure and verify the reviewed permanent `www`-to-apex redirect,
  preserving paths and query strings.
- [x] Verify the live redirect returns HTTP 301 through Cloudflare and
  preserves a nested product path and query string.
- [x] Connect `dawnclothing.in` while preserving all Zoho email DNS records.
- [ ] Complete end-to-end test orders before public launch.

## 7. Agreed release sequence

Planning estimate:

| Phase | Estimate | Status |
| --- | ---: | --- |
| Phase 1 — Browse-only soft launch and infrastructure | Complete | Complete |
| Phase 2A — Pre-inventory commerce build and testing | Final release step only | Cart/checkout and stock-race QA complete; `/cart` production promotion pending |
| Phase 2B — Legal and store operations | Complete except launch-deferred courier/return operations | Shopify configuration, matching policy/contact implementation, responsive preview QA and real Contact-email delivery passed |
| Phase 2C — Real-payment setup | Final live release step only | Razorpay approved/active and test-mode payment/order lifecycle passed; one controlled live payment/refund remains a launch gate |
| Phase 3A — Pre-launch hardening and custom content admin | Storefront hardening remains | Content-admin v1 and Admin QA Sets 1–5 passed; Sets 6–7 wait for real products |
| Official-launch gate — Vendor and commerce finalization | 1–2 focused days plus external KYC time | Waiting for vendor and final catalogue |

Canonical remaining roadmap, consolidated into seven owner-selectable topics:

**Current phase summary (16 August 2026):** Phase 2B Shopify/policy/contact
configuration, responsive preview QA and real Contact-email delivery are
complete; courier/return integration remains intentionally deferred. Phase 2C test-mode gateway and
order-lifecycle QA is complete; the controlled live-payment/refund remains a
final launch gate. Phase 3A content admin and Admin QA Sets 1-5 are complete;
the remaining Phase 3A work is storefront UX, accessibility, performance,
technical SEO and analytics. Sets 6-7 wait for the real launch catalogue.

1. **Phase 2A — Production commerce-fix release:** promote the already tested
   `/cart` compatibility behavior to production and smoke-test the exact build.
2. **Phase 2C — Razorpay and real payments:** finish provider approval,
   integrate the All-in-one gateway, verify methods/fees/settlements, retire
   Bogus Gateway at the correct time, and run controlled payment/refund QA.
3. **Phase 2B — Legal, GST, vendor and policies:** finalize professional GST
   advice, legal/invoice fields, vendor return/courier details and matching
   Shopify/headless policy publication.
4. **Phase 3A — Secure content platform:** complete the content-only admin,
   approved Shopify content models, pages, menus, SEO controls, preview and
   rollback while preserving the Shopify commerce boundary.
5. **Phase 3A — Storefront quality and measurement:** finish responsive UX,
   accessibility, reduced motion, performance, technical SEO and analytics/
   marketing tracking in test mode.
6. **Official-launch gate — Final catalogue and operations:** replace all
   provisional product/media data and enter confirmed inventory, weights,
   measurements, origin/HSN, fulfilment, shipping, tax and policy data.
7. **Official-launch gate — End-to-end QA, release and marketing:** repeat the
   full transactional matrix on desktop/mobile, verify real-order links and
   notifications, complete one small real payment/refund, promote the approved
   build and only then enable checkout and official campaigns.

Approved execution order as of 3 August 2026:

1. Start canonical topic `4`, **Phase 3A secure content platform**, immediately
   after the owner provides the admin-panel requirements.
2. Continue topic `5`, **Phase 3A storefront quality and measurement**, as the
   next non-blocked hardening stream.
3. Defer topics `3` and `2`, **Phase 2B legal/GST/vendor/policies** and **Phase
   2C Razorpay/real payments**, until the GST and Razorpay inputs are ready.
4. At the official-launch gate, complete topic `6` final catalogue/operations,
   then topic `1` Phase 2A production promotion and the topic `7` end-to-end
   real-payment/release matrix together. DAWN's implementation work concludes
   after those gates pass and production checkout/marketing can be enabled.

**Exact next action:** wait for the `b11e84f`-or-later test-branch preview and
run Set 1 from `docs/PROJECT_DAWN_PENDING_QA.txt`. Settings 4/4, Product Cards
and initial Shop-page banner QA passed; `main` remains frozen.

Partner-facing summary: `docs/PARTNER_CHECKLIST.md`; rendered one-page PDF:
`output/pdf/project-dawn-partner-checklist.pdf`.

**7 August 2026 status:** Shopify product improvements are verified on the test
preview: per-variant compare-at pricing, public product detail/material/fit/care
fields, exact color swatches/names, tagged color galleries and contain-fitted
main product media. The first remaining Admin check is now Settings 8/8, not
the historical 4/4 model count.

Canonical branch and release workflow approved on 3 August 2026:

- [x] Use `codex/shopify-headless-migration` as the single development and QA
  branch. Its Cloudflare branch preview is the primary environment for Phase
  3A, Razorpay supported test/dummy flows and all pre-launch regression work.
- [x] Keep GitHub `main` frozen during this work. Do not create parallel or
  duplicate implementation commits directly on `main`.
- [ ] Commit and push focused milestones only to the test branch after local
  checks; never include secrets, `.pnpm-store/`, existing `tmp/` or unrelated
  user-owned work.
- [ ] If `origin/main` changes, integrate it into the test branch before the
  final QA freeze and repeat preview verification. Never overwrite either side.
- [ ] After Phase 3A, Phase 2B/2C dependencies, final catalogue/operations and
  supported provider test flows are complete, freeze and verify one exact test-
  branch commit.
- [ ] Fast-forward/merge that exact reviewed commit into `main` once so main
  and the test branch contain identical release code. Push `main` only after
  explicit owner approval and verify Cloudflare's production deployment.
- [x] Promote the reviewed release to `main` and enable
  `SHOPIFY_CART_ENABLED=true` plus `SHOPIFY_CHECKOUT_ENABLED=true` on the
  active Worker. Verified 30 August 2026: live cart returned 200 and checkout
  reached its empty-BAG gate rather than the preview-disabled response.
- [ ] Immediately run one low-value real production order/refund plus inventory,
  order, email and tracking verification. Disable the production flags and fix
  on the test branch if any gate fails; otherwise proceed to launch/marketing.

The current zero-stock catalogue is provisional. Cart and content hardening can
proceed now; controlled checkout tests may use a small temporary QA quantity
only after preview QA and must reset it to zero afterward. Public checkout stays
feature-flagged off. The remaining implementation range is approximately
5.5–8 focused working days; provider approval or KYC may add calendar delay.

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

### Phase 2A — Pre-inventory commerce build and testing

- [x] Implement Shopify Cart API creation/read plus add, update and remove line
  operations.
- [x] Build persistent cart UI, quantity controls, loading, empty, error and
  unavailable-product states.
- [x] Redirect safely to Shopify hosted checkout through Shopify's current
  `checkoutUrl`.
- [x] Publish Shopify's official Hydrogen Redirect Theme with
  `storefront_hostname` set to `dawnclothing.in`, then verify post-purchase
  `Continue shopping` returns to the custom storefront.
- [x] Verify customer-account navigation back to the custom storefront and
  disable Shopify's native `Buy again` button if it continues to enter the
  fallback theme/cart instead of the DAWN cart.
- [x] Keep production checkout behind a feature flag and retain the public
  `Coming soon` state.
- [x] Validate cart and checkout handoff before changing inventory.
- [x] Verify `shop.dawnclothing.in` is connected, globally live, TLS-enabled,
  targeted to Online Store and set as its Primary domain.
- [x] Assign a small temporary QA quantity only to controlled test variants
  after cart QA; do not enable `Continue selling when out of stock`.
- [x] Place one successful Shopify bogus-gateway test order and verify the
  automatic free-shipping discount.
- [x] Test Bogus Gateway card input `2`; verify a clear recoverable decline and
  no second paid order.
- [x] Test Bogus Gateway card input `3`; verify a safe recoverable failure and
  confirm Shopify created no second order.
- [x] Revalidate cart resilience on local or non-production preview, including
  offline failure, unchanged quantity and successful retry after recovery.
- [x] Reset all temporary QA quantities to zero after controlled checkout
  testing.
- [x] Push the validated sold-out safeguards and obtain a new Cloudflare
  non-production version without changing production traffic; verify the
  homepage and `/cart` compatibility redirect over HTTP.
- [x] Run the first deployed stock-race pass: verify normal checkout,
  server-side stale-stock blocking, inventory cleanup and `/cart` return
  compatibility; capture the remaining BAG/availability UX issues.
- [x] Review and push the local live-availability refresh, stock-limit feedback,
  unavailable-line lock/greying, trash control and transient-error cleanup to a
  new non-production version.
- [x] Refine BAG-aware quick add: prefer M, fall through to another stocked
  size, and show **MAXIMUM IN BAG** only when the selected/all stocked variants
  have reached the customer's BAG limit.
- [x] Reconcile stale unavailable Shopify cart lines before later valid cart
  mutations and hide the browser browsing caret without affecting form input.
- [x] Revalidate the focused UX fixes on the new preview, including restored
  stock, different-product add, clean checkout and browsing-caret removal.
- [x] Enter hosted Shopify checkout with one controlled item, zero its inventory
  before payment and submit Bogus Gateway input `1`; Shopify displayed its
  sold-out gate and removed the unavailable line from the shared cart.
- [x] Confirm Shopify Admin created no new order and shows On hand, Available
  and Committed at zero for the controlled variant; the final stock-race Admin
  cleanup was confirmed by the owner on 3 August 2026.
- [ ] Deactivate the Bogus Gateway only when Razorpay is approved and the
  controlled real-provider test is ready; do not remove the test gateway yet.
- [ ] Promote the reviewed `/cart` compatibility route with the approved
  storefront release so Shopify's production **Return to store** link no longer
  reaches the older production 404.

### Phase 2C — Real-payment setup — provider approval pending

- [x] Create the Razorpay merchant under `dawnadmin@dawnclothing.in` using the
  intended proprietor's matching legal name, PAN, address and settlement bank
  details; submit the supported unregistered-business onboarding without using
  temporary or mismatched identity details.
- [x] Complete Razorpay approval and register the business. The GST certificate
  was added in Razorpay and the merchant is active.
- [x] Install, authorize and activate **All-in-one Razorpay Payment Gateway**
  in Shopify for UPI, cards, wallets and netbanking; do not use the card-only
  Direct/Cards Onsite integration.
- [x] Verify the Shopify provider connection in Razorpay test mode. A Netbanking
  failure remained recoverable; a separate Netbanking success was captured in
  Razorpay Test dashboard and created the matching paid Shopify test order.
- [x] Verify test-mode inventory and order operations: a paid order moved the
  selected variant to Committed, fulfillment with dummy tracking sent the
  shipping notification and updated order status, and cancellation/refund with
  Restock inventory restored available stock. Customer order-confirmation,
  shipping-confirmation, cancellation/refund and order-status flows passed.
- [x] Keep Shopify Bogus Gateway deactivated while Razorpay is the active test
  provider.
- [ ] Before launch, review Razorpay enabled methods, fees, settlement account
  and reconciliation settings in live mode; do not change test-mode state yet.
- [ ] At the final launch gate, enter approved real catalogue data, turn Shopify
  Razorpay Test mode off, then run one explicitly approved low-value real
  payment and refund.

### Phase 2B — Non-blocked store operations — proceed during KYC wait

- [x] Confirm India is the sole active Shopify market. The United States and
  United Kingdom rows are only creation suggestions and remain uncreated.
- [x] Review the current Taxes and duties page and core Checkout settings; the
  owner confirmed both are correct on 3 August 2026. Deferred GST/legal fields
  remain governed by the separate pre-launch gates below.
- [x] Confirm shipping zones, rates and customer-facing delivery estimates.
  The sole default fulfilment location uses the vendor's Gurugram dispatch
  address; Shipping is enabled while physical-store display, local delivery
  and pickup remain disabled. Domestic India offers `Dawn Delivery` at ₹99
  with a 3–5 business-day estimate. The international zone remains inactive.
  The final settings review also confirmed one General profile covering all
  products, one active fulfilment location, two configured zones, one default
  package, no carrier account, and local delivery/pickup off. Shopify's
  separate estimated-delivery-date feature remains off because the custom
  transit estimate is already displayed at checkout.
- [x] Draft replacement/exchange, cancellation, shipping, privacy, terms and
  contact policies; insert final legal identity/tax details only when confirmed.
  Confirmed inputs: customer care is `dawncares@dawnclothing.in`; replacement
  requests must be made within seven calendar days after delivery;
  customer-requested cancellation is unavailable after dispatch; and
  replacement/exchange is the primary post-delivery remedy. Refund wording
  must preserve mandatory consumer-law remedies and allow a refund when an
  eligible replacement/exchange cannot be supplied. The proposed ₹49
  pre-dispatch cancellation deduction requires an equivalent DAWN-side charge
  when DAWN cancels a confirmed order, plus clear disclosure. Launch defaults
  now remove the cancellation deduction, make the customer
  responsible for reverse shipping on a voluntary size exchange, include one
  free DAWN replacement shipment, and make DAWN responsible for wrong/damaged/
  defective-item return shipping. The complete internal draft is in
  `docs/SHOPIFY_POLICY_DRAFTS.md`; the legal operator and individual Grievance
  Officer appear in the About/Legal disclosure and do not need to be repeated
  in every policy. Shopify and the headless storefront use the same approved
  seven-day exchange, no-routine-return and email-only cancellation model.
- [x] Publish the confirmed public identity and support details: `DAWN
  CLOTHING`, proprietor Kajal Joshi, the Shopify-accepted Sarvottam Complex
  Road Adarsh Nagar principal address, `dawncares@dawnclothing.in`, +91 63765
  67432 and Monday–Friday 10:00 AM–5:00 PM IST. No placeholder-bearing policy
  content is published.
- [x] Before live policy publication/orders, add the actual legal e-commerce
  operator and a named Grievance Officer (the same customer-care email and
  numbers may be used) on one clear Contact/Legal Notice disclosure. They do
  not need to be repeated in every policy. The About page now carries the
  proprietor, principal office, customer-care and Grievance Officer details.
- [ ] Confirm the vendor-approved Gurugram return address and verify the full
  vendor fulfilment/dispatch address in Shopify Locations, the General shipping
  profile, the policy pack and the eventual courier account before launch.
- [x] Record the issued GSTIN for the finalized proprietor structure in the
  applicable Shopify billing/business configuration and Razorpay verification.
  Do not expose the number in storefront copy unless the final tax/invoice
  review requires it.
- [ ] Before accepting live pan-India orders, obtain written CA/GST-practitioner
  confirmation of the required GST registration and correct State/place-of-
  business treatment for inventory dispatched by the Gurugram vendor. Treat
  inter-State taxable clothing shipments as blocked until this is resolved;
  Razorpay's unregistered-merchant approval is not a GST exemption.
- [x] Add matching customer-facing policy/contact routes to the headless
  storefront and link them in the footer after the final text is approved.
  Shopify checkout policies and `dawnclothing.in` must show the same text;
  never publish bracketed placeholders. About, Privacy, Terms, Return /
  Exchange, Shipping and Contact routes are implemented and linked.
- [x] Add a production contact form posting only to the same-origin Worker
  endpoint. It validates required fields, uses a honeypot, sends through the
  verified `forms.dawnclothing.in` Resend domain to
  `dawncares@dawnclothing.in`, and sets Reply-To to the customer email. The API
  credential is a Cloudflare secret named `RESEND_API_KEY` and is never stored
  in source or Wrangler text variables.
- [x] Owner-verify the complete Phase 2B storefront release on desktop and
  mobile. All six legal/contact pages, bold title-case headings, balanced
  desktop footer, centered mobile links/social icons, Contact validation,
  one-time success response and Resend inbox/Reply-To flow passed on
  16 August 2026. The success response promises a reply within 1–2 business
  days. Public support phone lines were removed from Contact and the About
  customer-care block while the required Grievance contact phone remains.
- [x] Owner-verify the Afterlight and repeatable homepage showcase alignment on
  desktop and mobile. Section copy is centered consistently and long headings
  wrap without overflow.
- [x] Configure the Zoho sender/order-notification address and verify test-mail
  delivery without exposing credentials. Shopify email-domain authentication
  is now complete for `dawncares@dawnclothing.in`; all six additive CNAME
  records and the existing single relaxed-alignment DMARC record resolve
  publicly. The five recommended staff-notification settings are confirmed;
  the Order confirmation, Shipping confirmation, Order cancelled, Order refund
  and staff New order tests were sent and verified. The sample `#9999` View
  order link correctly cannot resolve because no such checkout exists; Visit
  our store correctly returns to `dawnclothing.in`.
- [ ] On the final real order email, verify **View your order** opens the correct
  Shopify order-status page, **Track order with Shop** opens the expected Shop
  flow, and **Visit our store** returns to `dawnclothing.in`. Do not treat the
  sample `#9999` template links as the final link test.
- [x] Reconfirm **Self-serve returns and cancellations** is off under Settings >
  Customer accounts, and **Buy again** is off in the active checkout/accounts
  editor configuration. These controls must remain off for DAWN's supported
  replacement-by-support flow and headless storefront.
- [x] Keep Shopify Default return rules and cancellation rules off. DAWN uses
  email-only support: no customer self-serve return/cancellation controls,
  no cancellation after dispatch, and manual approved replacement/exchange.
- [x] Publish matching policy rules in Shopify and the headless storefront:
  no routine change-of-mind returns; 7-calendar-day size-exchange requests by
  email; replacement/remedy for eligible wrong, damaged or defective items;
  refund only when an approved replacement cannot be supplied or law requires;
  and cancellation requests only within 24 hours or before dispatch, whichever
  is earlier. Keep Shopify self-serve returns and cancellations off.
- [x] Keep Shopify Store credit enabled in Customer accounts. It creates no
  customer balance automatically and affects checkout only after DAWN
  deliberately issues credit; do not use it instead of a legally required
  monetary refund, and review Shopify transaction fees before issuing credit.
- [x] Add final Shopify legal business, principal address, GST billing and tax
  configuration for the confirmed proprietor structure. Final real-order
  invoice output remains part of the launch transaction check.

### Phase 3A — Pre-launch hardening and custom content admin

- [x] Fix the listing-card reveal regression found during live-inventory QA:
  availability re-renders now preserve revealed state across initial checks,
  `pageshow` and tab resume. Slightly strengthen the sold-out card-only grey
  treatment without changing product pages or commerce logic.
- [x] Owner re-ran and passed the corrected zero-inventory, cart and checkout
  preview tests.
- [x] Create, scope, release and install the DAWN Content Admin Dev Dashboard
  app without inventory, order, customer, fulfilment or payment access.
- [x] Support Shopify's short-lived client-credential Admin API tokens with
  expiry-aware reuse, automatic renewal and one `401` retry.
- [x] Preserve Cloudflare dashboard-managed runtime variables during Wrangler
  preview uploads with `keep_vars: true`; credentials remain outside Git.
- [x] Declare only genuine sensitive bindings as required encrypted secrets:
  Storefront private token, Shopify Admin client secret, admin session secret
  and actual admin password. Keep Client ID and email lists plaintext.
- [x] Audit the complete Worker configuration contract: public storefront
  constants are source-controlled, private bindings are required secrets, and
  optional commerce flags persist while defaulting safely off in production.
- [x] Re-check both latest Cloudflare admin URLs, remove the unnecessary host
  redirect/build metadata and password-hash workflow, and simplify login to one
  encrypted `ADMIN_PASSWORD` with constant-time digest comparison.
- [x] Correct the Shopify Admin GraphQL 2026-07 signatures found during the
  first live QA pass: metafield-definition identifier, Page SEO reads and Admin
  menu lookup. Add explicit page edit/owner-only delete, immediate card-image
  guidance and self-clearing notices locally.
- [x] Build secure session authentication and role checks without Zero Trust.
- [x] Support create, reorder, duplicate, hide and restore for approved content
  sections.
- [x] Support editable pages, navigation, SEO fields, draft preview and
  rollback.
- [x] Keep editorial/legal `/pages/[handle]` content separate from collection
  storefronts.
- [x] Add a generic `/shop/[handle]` route backed by an existing published
  Shopify collection. Collection products remain assigned only in Shopify and
  appear automatically.
- [x] Prefer the dedicated published Shopify `new-drop` collection on `/shop`
  and Home, retaining the prior all-product fallback only until that collection
  exists; membership remains Shopify-only.
- [x] Add a focused **Shop pages** Admin section for optional desktop/mobile
  Shopify Files banners, heading/introduction, full-banner/split/text-only
  layouts, publish/hide preview and rollback without a new model or scope.
- [x] Prefer dedicated Shopify `t-shirts` and `hoodies` collections on their
  fixed routes, retaining the prior product-type fallbacks until those handles
  exist, while keeping presentation-only Admin controls.
- [x] Add owner-confirmed removal of a custom Shop page presentation without
  deleting its Shopify collection, products, inventory or uploaded Files.
- [x] Add ordered, presentation-only Shopify collection sections to any Shop
  page, with optional responsive banners; fetch every selected collection
  independently so it need not also belong to the parent page collection.
- [x] Remove collection/group-title tags from product cards; retain only each
  product's intentional Shopify-backed badge.
- [x] Add the Storefront-readable `custom.badge` product metafield and edit it
  beside card-image selection without exposing product or inventory controls.
- [x] Add Shopify-driven compare-at pricing to listing cards and product pages;
  only a variant whose compare-at price is greater than its current price shows
  a struck-through original price.
- [x] Add Storefront-readable Shopify product fields for Product Details,
  Material, Fit and Care, with existing presentation fallbacks until a merchant
  enters values; normal product editing remains Shopify-only.
- [x] Render exact Shopify Color option swatches and names, select the matching
  color-and-size variant, and switch to that color's tagged gallery while
  retaining tagged shared images.
- [x] Keep the main product viewer in contain mode so newly uploaded Shopify
  media is fully visible rather than zoomed/cropped.
- [x] Re-run the Settings bootstrap after the product-field addition and confirm
  all eight definitions are Ready and idempotent. The previous 4/4 Settings
  pass remains historical; the expanded 8/8 check passed on 9 August 2026.
- [x] Add repeatable Home showcase cards with editable image, copy and link,
  owner removal, ordering and six semantic homepage positions (including
  directly below Products) while preventing duplicate fixed page slots.
- [x] Align the three DAWN Worlds cards to equal desktop columns, image ratios
  and copy baselines while preserving their links and mobile stacking.
- [x] Limit each content record to its two newest rollback snapshots and delete
  older private revision metaobjects after the next successful edit.
- [x] Hide View Piece and reduce badge sizing on two-column mobile product cards.
- [x] Make authenticated Shop-page previews render saved draft collection
  sections while the normal public Storefront API path continues to exclude
  unpublished/hidden records.
- [x] Restrict editorial Content forms to named page/section combinations and
  generate internal handles automatically.
- [x] Prevent repeat Admin mutations by disabling submit controls while their
  server action is pending; add owner-confirmed permanent Content-section
  deletion and remove its private rollback snapshots without deleting Files.
- [x] Render editable hero copy over responsive desktop/mobile media for
  full-width Shop and collection-group banners, Home Promotion and Afterlight
  Hero; keep intentional card and split layouts unchanged.
- [x] Keep custom content administration completely separate from Shopify
  commerce operations.
- [x] Keep public discount management Shopify-only: active discounts tagged
  `storefront` feed public offer cards through server-only `read_discounts`;
  untagged DAWN Exclusive/influencer discounts remain private, and the DAWN
  Content Admin contains no discount-entry workflow.
- [ ] Configure and initialize the Shopify-backed platform on the test-branch
  preview, then complete authenticated role/upload/content/card-image/page/menu/
  rollback QA. Dev Dashboard installation and runtime configuration are
  complete; owner login and Settings checks 1–3 pass. The bootstrap access error
  is corrected locally by omitting app-only Admin access from merchant-owned
  definitions and adding live 3/3 verification. Admin links no longer prefetch
  unopened Shopify-backed pages. Commit `cee1fe1` is deployed and the complete
  Settings/model-bootstrap plus repeated idempotency check passed. Product
  Cards and Pages also passed, including a newly created Shopify product and
  permanent temporary-page cleanup. The Shop pages extension is owner-approved
  and pushed to the test branch. The zero-collection live state is now handled
  explicitly and the Admin read/auth path is reduced; focused live QA remains
  pending after the follow-up preview deploys. Desktop and mobile draft banners
  render correctly; the Admin editor now labels both saved thumbnails. A local
  follow-up adds the same labels to Content, T-Shirts/Hoodies presentation
  controls, safe custom-presentation removal, ordered collection sections and
  editable card badges; commit `ed4b71e` is pushed and Settings 4/4 plus Product
  Cards passed. Content/Shop QA exposed duplicate slow-click creation and
  below-image full-banner copy. Pushed commit `b11e84f` adds pending submit
  locks, owner-only Content cleanup with revision deletion and responsive hero
  overlays. Admin QA Sets 1-5 passed after the scoped corrections. Sets 6-7
  are intentionally deferred until the real launch catalogue is entered. Build,
  TypeScript, all five safeguards and lint pass.
- [x] Remove the legacy category-count strip from `/shop` and every current or
  future `/shop/{handle}` catalogue. Compact all Shop hero modes and optional
  group banners on desktop/mobile so products enter the first viewport; keep
  Home, Studio, Afterlight, product and non-Shop collection layouts unchanged.
- [x] Add compact swatch-only multi-colour card selection without per-click
  network requests. Preserve M-first/next-size fallback, per-colour bag limits,
  live availability, BAG mutations and both checkout stock validations.
- [ ] Review and refine desktop hierarchy, spacing, navigation, product and
  cart UX.
- [x] Standardize the product gallery viewport to a portrait 4:5 ratio on
  desktop, tablet and mobile; rebalance the desktop gallery/buy-panel columns
  and product heading, price and description spacing without changing product,
  variant, inventory, BAG, checkout or Admin behavior.
- [x] Remove the unused Home manifesto statement and compact the responsive
  marquee-to-products and product-accordions-to-related-products spacing.
- [x] Apply the owner-approved DM Serif Display heading / Manrope interface
  typography across storefront and Admin, reduce responsive display sizes,
  remove the product breadcrumb/drop rows and compact the product purchase
  panel without changing commerce or Admin actions. Shopify-hosted checkout
  branding remains a launch/settings task outside the headless stylesheet.
- [x] Add compact Shopify-cart discount code application/removal, authoritative
  applied/automatic discount totals, Shopify-managed public offer cards on
  product pages and BAG, and one-row circular size controls. Preserve live
  inventory limits and both checkout stock validations.
- [ ] Test and refine complete mobile flows: home, navigation, shop/search,
  product, size selection, cart, checkout handoff, return/back and scroll.
- [ ] Review every hero, banner and editorial block at desktop, tablet and
  phone widths, including crop, focal point, text safe zones and CTA placement.
- [ ] Refine motion and transitions and provide appropriate reduced-motion
  behaviour.
- [x] Add storefront keyboard accessibility foundations: a visible skip link,
  consistent focus-visible treatment, inert closed drawers, modal dialog
  semantics, focus trapping, Escape close and focus restoration for BAG and
  mobile navigation. Cart mutations and checkout safeguards are unchanged.
- [ ] Fix responsive overflow, touch targets, accessibility and performance
  issues found during the pass.
- [x] Add and locally verify generated sitemap and robots routes, canonical
  URLs for public static/dynamic pages and Shopify-backed Product/Offer JSON-LD.
- [ ] Verify keyboard drawer behavior, canonical tags, robots, sitemap and
  product structured data on the Cloudflare test-branch preview.
- [ ] Configure analytics and marketing tracking in debug/test mode. The
  existing Meta Pixel `2580549695712701` is now deployed once on the headless
  storefront with deduplicated route PageView, product ViewContent and
  successful AddToCart events. Shopify-formatted India catalogue item IDs and
  INR value/quantity payloads are used; checkout events remain Shopify-only.
  Authenticated Meta Test Events confirmation is still pending.
- [x] Connect the Dawn Clothing GA4 property through Shopify Google & YouTube
  and add its tag once to the headless public storefront shell. Exclude direct
  `/admin` visits; leave Shopify checkout tracking to the official channel.
  Owner reports page views on navigation; production build and 10 source
  safeguards pass. Browser-trace performance and deployed-main verification
  remain pending. Repository-wide lint has one pre-existing ProductDetail
  effect error; changed GA4 files and the regression test lint cleanly.
- [x] Implement a custom headless Judge.me review experience on
  `test_review_rating`: product rating badge, manual-moderated text reviews,
  star distribution, in-place sorting/pagination, existing review-photo display
  and accessible centered lightbox. Keep Judge.me's Shopify theme embed/widget
  disabled; the server-only private API token is a required Worker secret.
- [x] Complete the headless review release: submit the Judge.me private token
  as `api_token` in the server-side review POST; keep manual moderation on;
  upload optional JPG/PNG review photos (up to 5 MB) to the `REVIEW_IMAGES` R2
  binding; serve them through same-origin routes; and preserve a centered,
  accessible review-photo lightbox.
- [x] Make review titles optional end-to-end and omit an empty title from the
  rendered review card.
- [x] Add and merge the responsive floating product Add to Bag bar. It follows
  normal-button visibility with `IntersectionObserver`, renders through a body
  portal so transformed route containers cannot trap `position: fixed`, uses
  the selected colour's first product image, and delegates to the existing
  inventory-safe add-to-bag action.
- [x] Hide the floating Add to Bag bar whenever the BAG drawer is open, on
  desktop and mobile, so it cannot cover checkout controls. Keep checkout busy
  state separate from the floating button's `ADDING...` label.
- [x] Complete the current technical SEO pass, Meta Pixel setup and Google
  Search Console setup; owner confirms paid ads are running.
- [ ] Improvement: add homepage SEO title, description, search/social image and
  favicon controls to DAWN Admin so these signals can be updated without a code
  release. Preserve safe defaults and Google recrawl guidance.

### Official-launch gate — Vendor and commerce finalization

- [ ] Replace provisional names, designs, media, colours, variants and prices
  with the approved vendor catalogue.
- [ ] Enter confirmed inventory, weights, origin/HSN data and final fulfilment
  details.
- [ ] Configure final shipping profiles/rates, taxes and customer policies.
- [ ] Complete payment-provider/KYC configuration and Zoho sender/order
  notifications.
- [ ] Repeat successful, declined/error and cancelled checkout tests on
  desktop and mobile with final products, shipping, tax and email behaviour.
- [ ] Complete one small real payment and refund after test mode is disabled.
- [x] Connect the production domain while preserving every Zoho email DNS
  record.
- [x] Enable production cart and checkout on the verified Worker release.
- [ ] Start official marketing only after the remaining live payment/refund and
  final transactional release gates pass.

## Progress protocol

- [x] Maintain `docs/CURRENT_STATE.md` as the crash/restart handoff.
- [x] Maintain `docs/PROGRESS_LOG.md` with pages visited and operations
  performed.
- [ ] Update `docs/CURRENT_STATE.md` after every completed external setup or
  implementation milestone.
- [ ] Append `docs/PROGRESS_LOG.md` after every completed checklist step.
- [ ] Give the owner a brief step summary and one exact next action.
- [ ] Keep secrets and customer/payment data out of documentation and Git.
