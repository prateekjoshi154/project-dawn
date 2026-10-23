# DAWN progress log

This is the human-readable activity history. It records pages visited and
operations performed without storing secrets, private addresses, customer
data, or payment data.

## 24 October 2026 - Isolated Razorpay checkout trial

- Created `codex/razorpay-magic-checkout` from main without pushing or deploying.
- Implemented the official headless Shopify cart/order/modal/completion flow,
  signed payment verification, pre-payment native fallback and confirmation
  retry handling. Native remains the default; activation is environment gated.
- Added owner-only `Admin > Checkout` Native/Magic selection backed by private
  hostname-isolated Shopify settings. No live preference or provider setting
  was changed; no payment, order or stock mutation was performed.
- Consulted Razorpay's headless Shopify documentation, Cloudflare Worker best
  practices and Shopify metaobject API references. Cashfree/Fastrr research is
  recorded in the trial setup guide. No authenticated external UI was used.
- Next: link Shopify and Razorpay MID, configure an isolated trial environment,
  then run the acceptance tests in `docs/RAZORPAY_MAGIC_CHECKOUT.md` before any
  production activation. COD/deposit callbacks and recovery remain open gates.
- Owner subsequently authorised pushing this trial branch only. Final local
  Next.js production build/TypeScript, scoped lint and all 17 tests pass. Main
  remains at `83b8eb3`; no merge or production activation is included.

## 30 August 2026 - Source Serif 4 typography and storefront rhythm

- Replaced the storefront and DAWN Admin heading face with approved Source Serif 4
  Medium,
  while retaining Manrope for navigation, product details, prices, options and
  controls. Next's local font pipeline keeps the font subset self-hosted.
- Reduced the shared collection-title scale so current and future `/shop/*`
  collection pages use the same more restrained heading rhythm.
- Tightened the product description-to-choice spacing and added safe vertical
  clearance around horizontal colour swatches so the selected-ring outline is
  never clipped on desktop or mobile.
- Restyled the home moving strip with Marcellus and title case, and changed the
  default home capsule label to title case. No Shopify, inventory, BAG,
  discount, checkout, payment or API logic changed.
- Refined the approved heading treatment to its lighter 400 weight across
  storefront and Admin headings. The product "Other pieces." heading is now
  title case and smaller on desktop and mobile. No commerce behavior changed.
- Corrected the static home design-process copy to `240 GSM heavyweight cotton`.
  Product data, Shopify inventory and commerce behavior were not changed.
- Replaced the tall Instrument Serif heading treatment with Source Serif 4 Medium:
  a more natural-width, compact serif paired with Manrope. All commerce behavior
  remains unchanged.

## 27 July 2026 - Shopify Headless foundation

### Pages visited in Google Chrome

- Shopify Admin home - confirmed store access and paid-plan setup.
- Shopify Headless sales channel - confirmed the `Dawn Website` storefront.
- Headless > Dawn Website > Storefront API - reviewed credentials and edited
  Storefront API permissions.
- Shopify Settings > General - reviewed store defaults and changed only the
  public store name from the placeholder `My Store` to `DAWN`.
- Shopify Settings > Locations - read-only review of active inventory
  locations.
- Shopify Markets - read-only review of the India market.

The Codex in-app browser was not used.

### Shopify operations performed

- Saved the minimum Storefront API permission set.
- Enabled product listings, product inventory, content, read/write checkout,
  and metaobjects.
- Disabled product tags, pickup locations, legacy customer read/write/tags,
  selling plans, bulk operations, bundles, and Shop Pay instalment pricing.
- Securely copied the public and private Storefront tokens directly into
  ignored `.env.local`; neither value was printed or committed.
- Independently validated both tokens with read-only shop identity queries.
- Confirmed the live Shopify catalogue currently contains zero products.
- Renamed the store to `DAWN`.
- Confirmed India is active, INR is configured, units are metric, the time zone
  is India-compatible, and one India inventory location is active.
- Left contact details, legal/business details, the configured address,
  payments, policies, tax settings, and product data unchanged.

### Cloudflare operations performed

- Used Wrangler read-only checks; no Cloudflare dashboard page was required.
- Confirmed Wrangler authentication uses an encrypted OAuth credential
  protected by Windows Credential Manager.
- Confirmed no project-level Cloudflare API token or API key is configured.
- Confirmed neither `dawn-clothing` nor `dawn-clothing-staging` currently
  exists in the authorized account.
- Confirmed the account has zero Cloudflare Pages projects.
- Added a required-secret declaration so a future deployment fails safely if
  `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` is missing.
- Did not deploy, create a Worker, create a Pages project, configure a custom
  domain, or change DNS.

### Local project operations performed

- Preserved the existing Next.js storefront, pages, animations and artwork.
- Added a typed, server-first Shopify Storefront API client.
- Added typed catalogue queries and a safe `npm run shopify:verify` command.
- Added a secure local Shopify configuration helper that never prints copied
  token values and clears the clipboard afterward.
- Added the crash-safe current-state handoff, implementation checklist,
  credential audit and Shopify product model.
- Verified production build, TypeScript, lint and four source-integrity tests.
- Created local recovery commits on
  `codex/shopify-headless-migration`; nothing was pushed or deployed.

### Current stopping point

The next Shopify operation is to create **Cycle at Dawn Tee** as the first
Draft product. It requires confirmation of the SKU convention plus actual
packed weight and stock quantity per size. If those are not final, the product
can remain unpublished with zero stock and weight pending.

### Product-specification clarification

No external page was visited and no Shopify or Cloudflare setting was changed
for this step.

- Recorded that the repository currently contains design prototypes and the
  Shopify catalogue remains empty.
- Recorded the owner-provided `230 GSM` T-shirt direction.
- Inspected the existing local catalogue and size-guide artwork and found that
  both still say `240 GSM`.
- Recorded the provisional size run. The existing project uses `XXL`, while
  the latest owner message used `XLL`; confirmation is required before variant
  creation.
- Recorded that colours and artwork are still being developed, physical stock
  is not confirmed, and Shopify inventory must remain zero meanwhile.
- Clarified that GSM is fabric density, not packed shipping weight.
- Did not change the storefront copy or raster artwork so they cannot become
  inconsistent with each other.

### Size confirmation and SKU explanation

No external page was visited and no Shopify or Cloudflare operation was
performed for this step.

- Confirmed the T-shirt size run as `XS`, `S`, `M`, `L`, `XL`, `XXL`.
- Recorded that the earlier `XLL` entry was a typo.
- Kept Shopify product creation paused until the internal SKU pattern and exact
  starter colour names are understood and approved.

### SKU and catalogue-extension approval

No external account page was opened and no Shopify or Cloudflare data was
changed for this step. Current official Shopify documentation was reviewed
without opening the Codex in-app browser.

- Approved `DAWN-{STYLE}-{COLOUR}-{SIZE}` as the internal SKU structure.
- Approved standard Black with colour code `BLK` for the first product.
- Recorded the first example as `DAWN-CAD-BLK-XS`.
- Confirmed that Draft SKUs can be edited later, while changes after labels,
  orders, or integrations exist require controlled reconciliation.
- Confirmed that `lib/shopify/catalog.server.ts` can be extended with additional
  native Storefront API fields, public-readable metafields, and metaobjects.
- Documented that metafields extend existing Shopify resources, while
  metaobjects store reusable structured content.
- Did not edit catalogue code, create metaobject definitions, or create a
  Shopify product in this step.

### 230 GSM storefront consistency

Pages/files viewed:

- The original local 240 GSM size-guide image was inspected directly.
- The generated edit and final close-up were inspected directly.
- The final local 230 GSM guide was opened in Google Chrome for owner review.
- No Shopify Admin or Cloudflare page was visited.

Operations performed:

- Used the image-editing workflow to generate only the replacement numeral,
  then composited it onto the original artwork rather than accepting a
  regenerated full image.
- Created `public/images/product-guides/tee-230-gsm-size-guide.webp` at the
  original 2253 x 1024 dimensions.
- Preserved the original 240 GSM asset and left it unreferenced.
- Updated the homepage material statement, Studio page, five local T-shirt
  records, size-guide path/label/alt text, and source-integrity test to 230 GSM.
- Confirmed no active application, library, or test reference to 240 GSM
  remains.
- Production build, TypeScript and all four source-integrity tests pass.
- Lint has zero errors and the same 15 known `<img>` optimization warnings.
- The owner visually approved the final 230 GSM guide in Google Chrome.
- No Shopify product, account setting, Cloudflare resource, deployment, or
  secret was changed.

### Five-T-shirt Draft import preparation

Pages visited:

- Shopify Admin > Products > Add product in Google Chrome.
- The form was inspected from the owner's screenshot only.

Operations performed:

- Identified that Shopify defaulted the blank product to Active and All
  channels; instructed the owner not to save it.
- Reviewed Shopify's current official CSV field documentation.
- A direct download of Shopify's sample CSV was blocked by Shopify's connection
  verification page. The attempt was stopped without retrying or bypassing it.
- Prepared `imports/shopify/dawn-tshirts-draft.csv` using documented fields.
- Included five T-shirt Drafts and 30 size variants with unique `BLK` SKUs,
  zero tracked stock, denied overselling, zero placeholder weight, and no media.
- Added an import safety guide and kept the Grid Hoodie excluded.
- No import, product creation, Shopify save, publishing, Cloudflare operation,
  deployment, or secret change occurred.

### Import-preview safety correction and Color/Size model

Pages visited in Google Chrome:

- Shopify Admin > Products > Import products by CSV.
- Shopify's first-product import preview.

Shopify operations performed:

- Uploaded the initial five-product CSV to Shopify's preview stage only.
- Kept publish-to-all-channels disabled.
- Observed that Shopify described the 30 variant rows as approximately 30
  products with 30 SKUs.
- Cancelled the preview without starting the import.
- No product, variant, media, publication, customer data, payment setting or
  other Shopify record was created or changed.

Local operations performed:

- Rebuilt the five-product import with explicit `Color = Black` and `Size`
  options so each color-and-size combination is a normal Shopify variant.
- Preserved exactly five product handles, six sizes per product, 30 unique
  SKUs, Draft status, unpublished state, zero stock, denied overselling and
  zero placeholder shipping weight.
- Added a Cycle at Dawn-only test CSV containing one product and six variants.
- Independently validated the complete file and the test file; the validation
  report has no formula errors.
- Documented that future products, colors, sizes and variant images should
  normally be managed directly in Shopify Admin rather than by creating CSVs.
- Reviewed current official Shopify product, variant and variant-image
  guidance without using the Codex in-app browser.
- No Cloudflare operation, deployment, secret, environment variable, DNS
  record, payment setting, push or remote Git operation occurred.

### SKU-free catalogue and maintenance decision

Official documentation reviewed:

- Shopify Help: **Using SKUs to manage your inventory**.
- Shopify Help: **Product details page** and **Variants**.
- Shopify Help: **Adjusting inventory quantities in bulk**.
- Shopify Dev: **Perform bulk operations with the GraphQL Admin API**.
- Shopify Dev: **Manage the Headless channel** and Storefront API access
  scopes.

Operations and decisions:

- No Shopify Admin, Cloudflare, payment, DNS, customer or secret setting was
  changed.
- Confirmed Shopify SKU is optional for the current manually fulfilled launch.
- Chose Shopify-generated Product IDs and Variant IDs as the commerce
  identifiers used by the headless catalogue, cart, checkout, orders and
  inventory relationships.
- Reserved `DAWN-{STYLE}-{COLOUR}-{SIZE}` only for a future warehouse,
  fulfilment, labelling, accounting or integration requirement.
- Confirmed barcode and custom metafields are not suitable SKU substitutes.
- Confirmed Shopify Admin's bulk editor is separate from API bulk operations.
  The Headless Storefront API bulk read/write permissions remain disabled.
- Updated the root README, current-state handoff, implementation checklist,
  product model and CSV recovery guide so future product management stays
  Shopify-native and low maintenance.
- Saved this documentation checkpoint in a local Git commit. Nothing was
  pushed or deployed.

Exact stopping point:

- The Shopify **Edit SKUs** modal remains open with one unsaved SKU entry.
- Click **Cancel** in that modal. Do not save the product until the remaining
  Cycle at Dawn fields have been reviewed.

### First native Shopify Draft created

Page visited in Google Chrome:

- Shopify Admin > Products > Cycle at Dawn Tee.

Shopify operations performed:

- Cancelled the unsaved Edit SKUs modal and left all six variant SKUs blank.
- Kept the product status as Draft.
- Turned off Online Store, Point of Sale, Dawn Website/Headless and Agentic
  publishing assignments.
- Saved Cycle at Dawn Tee with handle `cycle-at-dawn-tee`, vendor `DAWN`,
  product type `Oversized T-shirt`, ₹1,699 price, Black colour, six sizes
  (`XS` through `XXL`), zero inventory and five ordered media assets.
- Saved the reviewed SEO title and 141-character meta description.
- Shopify confirmed **Added Cycle at Dawn Tee**, displayed the Draft badge, and
  displayed **This product is not published anywhere**.

Local operations performed:

- Updated the actual Shopify handle in the product mapping.
- Updated the current-state handoff and implementation checklist.
- No secret, customer, payment, tax, Cloudflare, DNS or environment setting
  was viewed or changed.
- No product was activated, published or exposed through the Storefront API.
- No push or deployment occurred.

Exact stopping point:

- The saved Cycle at Dawn Tee Draft page is open.
- Next, open **More actions > Duplicate** and stop at the copy-settings dialog
  so the completed structure can seed Metro Pulse Tee with minimum effort.

### Consolidated remaining-catalogue preparation

Pages/files reviewed:

- The existing local product records and gallery paths in `lib/catalog.ts`.
- The product assets under `public/images/products/` and the approved 230 GSM
  size guide.
- The Metro Pulse Tee Draft in Shopify Admin, based on the owner's completion
  updates.

Operations performed:

- Created numbered five-file upload folders under `work/shopify-upload/` for
  Metro Pulse, Night Transit, Skyline Anime and Local Frequency; Cycle at Dawn
  was already prepared.
- Preserved the gallery sequence used by the existing website: model front,
  model back, studio view, artwork and size guide.
- Created `docs/SHOPIFY_CATALOGUE_ENTRY_GUIDE.md` with copy-ready titles,
  descriptions, prices, standard Shopify garment colours, SEO values, handles
  and upload paths.
- Recorded `Beige` as the closest standard Shopify garment colour for Metro
  Pulse because `Cream` was not available in the connected colour taxonomy.
- No product was activated or published. No Cloudflare, DNS, payment, secret,
  environment or customer setting was changed.
- No push or deployment occurred.

Exact stopping point:

- Metro Pulse has its product-specific media, description and ₹1,799 price.
- Change the copied Black option to `Beige`, update Metro-specific SEO, verify
  no publishing channels, and stop before saving.

### Five-product Shopify Draft catalogue completed

Page visited in Google Chrome:

- Shopify Admin > Products.

Shopify operations performed:

- Completed and saved Metro Pulse Tee, Night Transit Tee, Skyline Anime Tee,
  and Local Frequency Tee using the verified Cycle at Dawn structure.
- Kept Cycle at Dawn, Metro Pulse, Night Transit, Skyline Anime, and Local
  Frequency as Drafts with zero publishing channels.
- Used the approved standard garment colours: Black, Beige, Blue, Gray, and
  Red respectively.
- Kept six size variants per product (`XS` through `XXL`), blank manual SKUs
  and zero provisional inventory.
- Corrected Metro Pulse's connected Color option by selecting Shopify's
  standard Beige entry. Shopify had safely rejected an attempted plain-text
  rename because the copied option value remained linked to the Black category
  metafield.
- Shopify Admin's Products overview confirmed five Draft products, six
  variants per product, zero inventory, category `T-Shirts`, product type
  `Oversized T-shirt`, vendor `DAWN`, and zero channels.

Local operations performed:

- Updated the recovery handoff, implementation checklist, product model,
  catalogue-entry guide, and this progress log.
- Recorded the connected category-metafield colour workflow so future
  duplicated products do not repeat the validation error.
- No secret, customer, payment, tax, Cloudflare, DNS or environment setting
  was viewed or changed.
- No product was activated or published. No push or deployment occurred.
- The Codex in-app browser was not used.

Exact stopping point:

- All five T-shirt prototypes are safely saved as unpublished Shopify Drafts.
- Next, audit Cycle at Dawn for preview readiness. Do not change its status or
  publishing channels until the owner explicitly approves the controlled
  Headless-only Storefront API test.

### Cycle at Dawn preview-readiness audit

Page visited in Google Chrome:

- Shopify Admin > Products > Cycle at Dawn Tee.

Read-only checks performed:

- Reconfirmed Draft status and **This product is not published anywhere**.
- Reconfirmed the product title, description, five-item media order, vendor
  `DAWN`, product type `Oversized T-shirt`, and default product template.
- Reconfirmed the connected standard Black Color entry and the six size values
  `XS`, `S`, `M`, `L`, `XL`, and `XXL`.
- Reconfirmed the ₹1,699 price and zero available inventory.
- Reconfirmed handle `cycle-at-dawn-tee`, the reviewed SEO title, and the
  reviewed meta description.
- Observed that optional category suggestions and custom product metafields
  are blank. They are not required for the initial commerce integration test.
- Observed a `Home page` collection association. It was left unchanged for
  intentional collection review before launch.

Operations deliberately not performed:

- No field was edited, no product was activated, and no channel was enabled.
- No secret, environment, customer, payment, tax, Cloudflare or DNS setting
  was viewed or changed.
- No push or deployment occurred. The Codex in-app browser was not used.

Exact stopping point:

- Cycle at Dawn has passed the visible preview-readiness audit.
- Explicit owner approval is required before changing this one zero-stock
  product to Active and publishing it to Dawn Website/Headless only.

### First Headless-only product and runtime catalogue integration

Pages visited in Google Chrome:

- Shopify Admin > Products overview.

Shopify operations performed:

- With explicit owner approval, changed only Cycle at Dawn Tee to Active.
- Assigned Cycle at Dawn to exactly one channel:
  **Dawn Website/Headless**.
- Kept Online Store, Point of Sale and Agentic off.
- Kept all six Cycle variants at zero inventory.
- Kept Metro Pulse, Night Transit, Skyline Anime and Local Frequency as Drafts
  with zero channels.
- Shopify Admin's overview confirmed Cycle as Active with one channel and the
  other four products as Drafts with zero channels.

Read-only verification performed:

- Ran `npm run shopify:verify` without printing either Storefront token.
- Confirmed the DAWN shop returns exactly one product through the Storefront
  API: `cycle-at-dawn-tee`.
- Confirmed six variants, five images and `availableForSale: false`.
- Confirmed the new runtime mapping preserves the stable local Cycle URL while
  applying Shopify's ₹1,699 price, six sizes, five gallery images and
  unavailable status.

Local implementation performed:

- Added `lib/storefront-catalog.server.ts` as the resilient catalogue boundary.
- Extended the existing product model with public Shopify product and variant
  references needed for the later Cart API step.
- Routed the root commerce shell, homepage, shop/category pages and product
  pages through the shared server-side catalogue.
- Preserved DAWN-specific presentation fields, local fallback products,
  existing routes, gallery modes and animation components.
- Added a generic presentation path for future Active Shopify products that do
  not yet have a local prototype.
- Enhanced the safe Shopify verifier to validate full product, variant, image
  and runtime-mapping data without exposing credentials.

Verification results:

- `npm test` passed: production build plus all four source-integrity tests.
- `npm run lint` passed with zero errors and only the already-documented
  `<img>` performance warnings.
- Started the normal local Next.js development server in a hidden background
  process.
- A direct request to the Cycle product route returned HTTP 200 and confirmed
  the rendered HTML contains Shopify CDN media, the Cycle title and ₹1,699
  price.
- Opened the local Cycle product route in Google Chrome for owner visual
  review. The Codex in-app browser was not used.
- No checkout, payment, customer, tax, Cloudflare or DNS operation was
  performed.
- No push or deployment occurred. The Codex in-app browser was not used.

Exact stopping point:

- The first read-only Shopify catalogue integration is complete and running
  locally.
- The Shopify-backed Cycle page is open in Google Chrome. Owner visual
  confirmation is required before activating any other product or implementing
  Shopify Cart API mutations.

### First Shopify-backed product visual gate passed

Page reviewed in Google Chrome:

- Local Cycle at Dawn product page at
  `http://localhost:3000/products/cycle-at-dawn-oversized-tee`.

Result:

- The owner confirmed the Shopify-backed page looks correct.
- The preserved layout, gallery, image framing, ₹1,699 price, six sizes and
  animations passed the first visual checkpoint.
- No Shopify field, publishing channel, inventory value, payment, Cloudflare
  setting, DNS record or secret was changed during this visual review.
- No push or deployment occurred. The Codex in-app browser was not used.

Exact stopping point:

- Cycle at Dawn has passed the Admin, Storefront API, runtime-mapping and local
  visual gates.
- Explicit approval is required before activating the remaining four products
  on Dawn Website/Headless only.

### Browse-only soft-launch decision

Pages and documentation reviewed:

- Reviewed the current DAWN recovery handoff, implementation checklist and
  root README.
- Reviewed the current official Cloudflare Workers Git-integration guidance.
- No Shopify Admin or Cloudflare dashboard page was opened, and the Codex
  in-app browser was not used.

Decision and operations:

- Approved a browse-only soft launch targeted for 28 July 2026.
- The soft launch will expose the preserved storefront and approved Shopify
  catalogue for continuous live review.
- Cart, checkout, payments and order-taking will remain disabled or clearly
  marked `Coming soon`.
- The custom content-admin panel is explicitly not a soft-launch dependency.
- Added a minimum phone-width smoke test before the browse-only release;
  deeper mobile refinement remains in the official-launch hardening phase.
- Confirmed Cloudflare Workers Builds can connect the GitHub repository and
  automatically build/deploy a selected branch, but the connection will be
  made only after branch review, a secret audit and an intentional push.
- No Shopify product, GitHub repository, Cloudflare resource, DNS record,
  payment setting, environment variable or secret was changed.
- No local build, push or deployment occurred.

Exact stopping point:

- The revised release sequence is documented.
- Next, activate the remaining four zero-stock products on
  Dawn Website/Headless only and verify all five through the safe Storefront
  API command.

### Remaining-roadmap documentation synchronization

Files reviewed and updated:

- Root `README.md`
- `PROJECT_PLAN.md`
- `docs/CURRENT_STATE.md`
- `docs/IMPLEMENTATION_CHECKLIST.md`
- `docs/PRODUCTION_ARCHITECTURE.md`
- `docs/PROGRESS_LOG.md`

Operations performed:

- Added the complete 6.5–10.5-day estimate to the summary, roadmap, checklist
  and crash-recovery handoff.
- Recorded that seven focused working days is the aggressive lower bound and
  8–10 days is the safer range.
- Recorded that the existing navigation is sufficient for the browse-only
  preview, while editable Shopify/custom-admin menus follow later.
- Recorded that minimum mobile checks precede the preview, and that production
  domain connection follows preview verification while preserving Zoho DNS.
- Added the browse-only, transactional and domain release gates to the
  production architecture.
- No external page was visited. No Shopify, GitHub, Cloudflare, DNS, payment,
  environment-variable or secret setting was changed.
- No push or deployment occurred, and `tmp/` was not touched.

Exact stopping point:

- The roadmap and estimates are synchronized across every live project,
  recovery and architecture document.
- Next, activate the remaining four products for Dawn Website/Headless only
  and verify the complete catalogue.

### Five-product activation audit and browse-only commerce gate

Shopify verification performed:

- Ran the safe read-only Storefront verifier after the owner activated all five
  products.
- Confirmed five Headless products, 30 variants and zero sellable inventory.
- Confirmed no Shopify token was printed and no Shopify record was changed by
  the verifier.
- Found Metro Pulse at ₹1,699 instead of ₹1,799 and Local Frequency at ₹1,899
  instead of ₹1,799.
- Found ten media entries on Night Transit, Skyline Anime and Local Frequency.
  A read-only Shopify CDN hash comparison confirmed each product's second set
  of five is an exact duplicate of its first set.
- Expanded `npm run shopify:verify` with a fail-closed catalogue gate covering
  the five expected handles, approved prices, INR, six variants, five images
  and zero-stock unavailability.

Local implementation performed:

- Removed the prototype cart from the browse-only storefront.
- Changed product-card and product-detail purchase actions to
  `ORDERS OPENING SOON`.
- Changed the bag into a preview notice explaining that no orders are accepted.
- Changed `/api/checkout` to return HTTP 503 with `Cache-Control: no-store`.
- Updated the announcement content so it makes no unconfigured shipping,
  payment or return promise.

Verification results:

- Production build passed.
- All four source-integrity tests passed.
- Targeted ESLint passed with zero errors and four known `<img>` warnings.
- Homepage, shop, all five product routes, Story, Studio and size guide returned
  HTTP 200 and contained the browse-only messaging.
- `/api/checkout` returned HTTP 503.
- Google Chrome desktop and phone-width screenshots were captured for the
  homepage and Cycle product page; no in-app browser was used.
- No GitHub push, Cloudflare deployment, DNS, payment, customer or secret
  operation occurred.
- `tmp/` was not touched.

Exact stopping point:

- The local storefront is safely browse-only and validated.
- Correct the two Shopify prices and remove the three duplicate media sets,
  then rerun the catalogue gate before GitHub and Cloudflare work.

### Catalogue corrections and final Shopify gate

Shopify verification performed:

- The owner corrected Metro Pulse and Local Frequency to their approved
  ₹1,799 prices across all six variants.
- The owner removed the exact duplicate second set of five media entries from
  Night Transit, Skyline Anime and Local Frequency.
- Ran the safe read-only Storefront verifier with no token values displayed.
- Confirmed five products, 30 variants, exactly five gallery images per
  product, all approved INR prices and zero-stock unavailability.
- Confirmed `catalogueGate.passed` is `true` with no issues.
- No product, customer, payment, DNS, GitHub or Cloudflare record was changed
  by the verifier.
- No push or deployment occurred, and `tmp/` was not touched.

Exact stopping point:

- Shopify catalogue Phase 1 is complete and its automated release gate passes.
- Next, complete the owner visual gate in Google Chrome, then perform the
  Git/secrets audit before any push or Cloudflare preview.

### Product navigation scroll correction

Issue and correction:

- During the Google Chrome visual gate, the owner observed that clicking a
  product card opened the product page partway down.
- Traced the behaviour to the product gallery's first thumbnail calling
  `scrollIntoView()` when `ProductDetail` mounted.
- Replaced document-affecting thumbnail scrolling with horizontal-only
  `scrollTo()` on the thumbnail container.
- Added a source-integrity regression check that requires the horizontal
  scroller and rejects reintroduction of `scrollIntoView()`.

Verification results:

- Targeted ESLint passed with zero errors and two existing `<img>` warnings.
- Production build and TypeScript passed.
- All four source-integrity tests passed.
- No Shopify, GitHub, Cloudflare, DNS, payment or secret setting was changed.
- No in-app browser was used, no push/deployment occurred, and `tmp/` was not
  touched.

Exact stopping point:

- The code-level scroll correction is complete.
- Next, reproduce the original click flow in Google Chrome at desktop and
  phone width and confirm that the product page starts at the top.

### Mobile-width overflow correction

Visual issue and root causes:

- The owner confirmed the product navigation scroll correction on desktop.
- Opened an isolated 430x900 Google Chrome app window for the responsive check;
  no in-app browser was used.
- The owner observed that the homepage Afterlight title was clipped and a
  horizontal page scrollbar appeared.
- A read-only 390px Chrome geometry audit found the unbroken `AFTERLIGHT`
  title forcing its grid track wider than the viewport.
- The audit also found the long `NEW ATMOSPHERES` sticky-story line slightly
  wider than its mobile content area.

Corrections and verification:

- Made the Afterlight grid track shrinkable, constrained its copy width and
  fitted the mobile headline without changing the desktop design.
- Fitted the long sticky-story headline at phone width.
- Applied document-root horizontal clipping for intentional marquees and
  off-canvas drawers, without creating a new scrolling container.
- Moved the stale generated `.next` cache to the recoverable
  `work/next-cache-before-mobile-fix-20260728` backup and restarted only the
  verified Project Dawn dev-server process tree.
- Confirmed localhost serves the new stylesheet.
- Final Chrome geometry: 390px viewport, 390px client width, 390px document
  width; Afterlight content/title width 354px; no real page-content overflow.
- All four source-integrity tests pass and `git diff --check` passes.
- No Shopify, GitHub, Cloudflare, DNS, payment or secret setting was changed;
  no push/deployment occurred and `tmp/` was not touched.

Exact stopping point:

- The mobile overflow correction passes its automated geometry gate.
- Next, complete the owner visual check in a fresh mobile Chrome window.

### Final desktop and mobile visual approval

- Opened the latest localhost storefront in a normal desktop Google Chrome
  window and a separate 430x900 Google Chrome app window.
- Confirmed the rendered product page contains live Shopify CDN media, the
  active Shopify product title, approved price and browse-only `Coming soon`
  safeguard.
- The owner reviewed the corrected homepage, Shop and product flow and gave
  final desktop/mobile approval.
- No in-app browser was used.
- No Shopify, GitHub, Cloudflare, DNS, payment or secret setting was changed;
  no push or deployment occurred and `tmp/` was not touched.

Phase 1 remaining high-level steps:

1. Final production build/tests plus Git and secret-safety audit.
2. Push the reviewed recovery branch to GitHub without `tmp/` or secrets.
3. Connect the selected GitHub branch to Cloudflare Workers Builds and
   configure the preview build/environment safely.
4. Verify the public Cloudflare preview before any custom-domain or production
   automatic-deploy decision.

Exact stopping point:

- The local Shopify-backed browse-only storefront passes catalogue and owner
  visual gates.
- Next, complete the final production and Git/secrets audit.

### Final production and Git/secrets release gate

Pages and services checked:

- No external dashboard page was opened and the Codex in-app browser was not
  used.
- Checked the local homepage over HTTP after a clean development-server
  restart; it returned HTTP 200 and contained the DAWN storefront.
- Queried Shopify only through the read-only Storefront verification command.
- Queried GitHub only with read-only `ls-remote` for `main`; no fetch, pull,
  push, merge or remote change occurred.

Operations performed:

- Stopped only the verified Project Dawn localhost processes before the final
  production build.
- Preserved two generated `.next` cache folders in Windows temporary storage
  outside the repository. These are generated caches, not project source.
- Ran the optimized production build, TypeScript and all four source-integrity
  tests successfully.
- Ran full lint successfully with zero errors and 14 known `<img>`
  optimization warnings retained for later performance work.
- Restarted localhost from a clean development cache and confirmed HTTP 200.
- Re-ran the safe Shopify catalogue verifier: five products, 30 variants, five
  images per product, approved prices and a passing catalogue gate.
- Scanned all 97 tracked files without printing matched values; no secret
  patterns or non-placeholder secret assignments were found.
- Confirmed `.env.local` is ignored and untracked, `.env.example` is the only
  tracked environment filename, nothing is staged, and no `tmp/` file is
  tracked.
- Confirmed GitHub `main` matches local `origin/main`; the reviewed recovery
  branch contains the complete migration work and remains unpushed.
- No push, deployment, Cloudflare configuration, DNS change, payment action or
  secret change occurred. `tmp/` was not touched.

Phase 1 remaining high-level steps:

1. Push the reviewed recovery branch to GitHub without `tmp/` or secrets.
2. Connect that selected GitHub branch to Cloudflare Workers Builds and
   configure the preview environment safely.
3. Verify the public Cloudflare preview before any custom-domain or production
   automatic-deploy decision.

Exact stopping point:

- The complete local release gate now passes.
- Next, with explicit owner approval, push only the reviewed recovery branch
  and verify it remotely; stop before any Cloudflare configuration.

### Reviewed recovery branch published to GitHub

Pages and services checked:

- No GitHub dashboard, Cloudflare dashboard or other external webpage was
  opened. The Codex in-app browser was not used.
- Used the existing GitHub `origin` and configured Git Credential Manager from
  the terminal only.

Operations performed:

- Reconfirmed the intended scope before pushing: no staged files,
  `.env.local` untracked, no tracked `tmp/` files, and the only working-tree
  item was the untouched untracked `tmp/` folder.
- Pushed only `codex/shopify-headless-migration` and set its upstream to
  `origin/codex/shopify-headless-migration`.
- Performed a read-only remote verification and confirmed the local and remote
  branch heads matched exactly with zero commits ahead or behind.
- Did not create a pull request, merge to `main`, pull, fetch, change the
  remote, deploy, configure Cloudflare, change DNS, or touch any payment or
  secret setting.

Phase 1 remaining high-level steps:

1. Connect the selected GitHub branch to Cloudflare Workers Builds and
   configure the preview environment safely.
2. Verify the public Cloudflare preview before any custom-domain or production
   automatic-deploy decision.

Exact stopping point:

- The reviewed recovery branch is safely available on GitHub.
- Next, with explicit owner approval, configure a Cloudflare preview from that
  branch while keeping production deployment and the custom domain disabled.

### Cloudflare Worker bootstrap and GitHub Builds connection

Pages and services checked:

- Used Google Chrome for the Cloudflare dashboard and GitHub authorization;
  the Codex in-app browser was not used.
- Opened the existing `dawn-clothing` Worker's Settings > Build connection
  panel and selected `prateekjoshi154/project-dawn`.
- Used Wrangler and GitHub only for value-safe, read-only verification; no
  token value was displayed.

Operations performed:

- Built and validated the OpenNext Worker locally, including Wrangler dry-run
  and startup checks.
- Bootstrapped the existing `dawn-clothing` Worker from the reviewed recovery
  branch and configured its private Shopify Storefront token as a secret.
- Verified HTTP 200 for the public homepage and one Shopify-backed product
  route. Verified `/api/checkout` remains intentionally closed with HTTP 503.
- Authorized the Cloudflare GitHub app only for `project-dawn`.
- Connected the existing Worker to the repository with `main` as production,
  non-production builds enabled, root `/`, the reviewed OpenNext
  build/deploy/upload commands, three public build variables and the encrypted
  private Storefront token.
- Confirmed `.env.local` is still ignored, only `.env.example` is tracked, and
  the remote Worker exposes only the required secret name.
- Confirmed the already-pushed branch commit received no retroactive build;
  the next recovery-branch push will safely trigger the first preview upload.
- No merge to `main`, custom-domain or DNS change, payment operation, D1
  resource, Pages project or Access policy occurred. `tmp/` was not touched.

Exact stopping point:

- GitHub Builds is connected and configured.
- Next, push this documentation checkpoint on
  `codex/shopify-headless-migration`, inspect the resulting Cloudflare build,
  and verify its preview before any production decision.

### Cloudflare preview approval and main production promotion

Pages and services checked:

- Reviewed the automatic non-production Worker preview in Google Chrome; the
  Codex in-app browser was not used.
- Checked GitHub `main` remotely before promotion and confirmed it still
  matched the expected base commit.
- Inspected Cloudflare Worker versions and deployments through read-only
  Wrangler commands.
- Smoke-tested the public `dawn-clothing.dawnclothing.workers.dev` homepage,
  Cycle product route and intentionally disabled checkout endpoint.

Operations performed:

- Confirmed the recovery branch was 30 commits ahead of and zero commits
  behind `main`, with a clean diff and only the untouched untracked `tmp/`
  folder.
- Ran the final production build, TypeScript, all four source-integrity tests
  and full lint. All passed; lint retained only the 14 documented `<img>`
  performance warnings.
- Fast-forwarded the exact owner-reviewed runtime commit `849e01c` to GitHub
  `main` using a normal non-force push.
- Confirmed Cloudflare's Git build created Worker version
  `c52968b1-71d9-4df6-9663-d1108f2ea55b` and deployed it through deployment
  `027d0fde-5921-4714-96bb-166bf078d7fc` at 100% production traffic.
- Confirmed HTTP 200 for the homepage and Shopify-backed Cycle product route.
  Confirmed `/api/checkout` still fails closed with the intended HTTP 503.
- No custom domain, Hostinger or Cloudflare DNS record, Zoho email record,
  Shopify product, payment setting, secret value or remote configuration was
  changed. `tmp/` was not touched.

Exact stopping point:

- GitHub `main` and the active Cloudflare Worker now contain the reviewed
  browse-only release.
- The site is production-ready at its Worker hostname, but
  `dawnclothing.in` remains deliberately unchanged.
- Next, perform a read-only Hostinger DNS inventory and prepare a
  record-by-record Cloudflare migration plan that preserves all Zoho email
  records before any domain or nameserver change.

### Hostinger DNS inventory and Cloudflare migration plan

Pages and files reviewed:

- Opened Hostinger's `dawnclothing.in` DNS / Nameservers page in Google Chrome;
  the Codex in-app browser was not used.
- Exported and read the complete Hostinger BIND zone file.
- Queried the authoritative Hostinger nameserver and the parent DNS for
  record-count and DNSSEC comparison.
- Reviewed the current official Cloudflare primary-zone, DNS-import and Worker
  Custom Domain documentation.

Results and local operations:

- Confirmed 12 source records: one Hostinger SOA, two Hostinger apex NS and
  nine transferable website/Zoho records.
- Confirmed the nine transferable records cover the apex website A record,
  all three Zoho MX records, SPF, Zoho verification, DMARC, `www` and Zoho
  DKIM.
- Confirmed the live authoritative DNS answer counts match the export and
  that no parent DS record is active.
- Found that the current DMARC aggregate/forensic reporting addresses use
  `dawnclothin.in`, missing the `g` from `dawnclothing.in`.
- Created `docs/DNS_MIGRATION_PLAN.md` with the no-downtime execution,
  verification and rollback order.
- Created an import-ready nine-record BIND file under ignored `work/dns/`.
  It excludes provider-generated SOA/NS records and will not be committed.
- No DNS record, nameserver, Cloudflare zone/domain, Worker route, Zoho
  setting, Shopify setting, payment setting or secret was changed.
- No commit, push, build or deployment occurred. The existing untracked
  `tmp/` folder was not touched.

Exact stopping point:

- The read-only DNS inventory and migration plan are complete.
- Next, the owner must review the plan and confirm the intended working DMARC
  mailbox before an inactive Cloudflare zone is added. Nameservers remain
  unchanged until a later explicit approval.

### Zoho DMARC correction and Cloudflare import refresh

Pages and files reviewed:

- The owner reviewed the Zoho mailbox aliases and confirmed
  `dmarc@dawnclothing.in` exists.
- The owner regenerated DMARC in Zoho, replaced the existing Hostinger record
  and exported the refreshed Hostinger BIND zone.
- Read the refreshed export without exposing the Zoho verification value or
  full DKIM public key.
- Queried authoritative public DNS for the live `_dmarc` TXT record.
- Reviewed current official Cloudflare primary-zone and BIND-import guidance.
- The Codex in-app browser was not used.

Verification and local operations:

- Confirmed the refreshed export and live DNS each contain one corrected
  DMARC record using `dmarc@dawnclothing.in`.
- Confirmed the old `dawnclothin.in` typo is absent and the safe monitoring
  policy remains `p=none` with `pct=100`.
- Compared the original and refreshed exports value-safely. The corrected
  DMARC address is the only transferable-record change; the SOA serial changed
  normally.
- Updated the ignored Cloudflare BIND import artifact to the corrected DMARC
  value.
- Verified the import artifact contains exactly the nine transferable records,
  matches the refreshed export and contains no Hostinger SOA or apex NS record.
- No Hostinger nameserver, Cloudflare zone/domain, Worker route, Shopify
  setting, payment setting, secret, commit, push, build or deployment changed.
  The existing untracked `tmp/` folder was not touched.

Exact stopping point:

- The live Hostinger zone and the Cloudflare import artifact are now aligned.
- Next, add `dawnclothing.in` as an inactive Cloudflare primary zone and import
  the nine records with imported-record proxying disabled. Stop for comparison
  before changing Hostinger nameservers.

### Cloudflare pending-zone import and pre-cutover review

Pages visited in Google Chrome:

- Cloudflare > Add a site > Connect a domain.
- Cloudflare > DNS file upload.
- Cloudflare > Confirm uploaded records.
- Cloudflare > Nameserver directions.
- The Codex in-app browser was not used.

Cloudflare operations performed:

- Added `dawnclothing.in` as a pending Free-plan primary zone.
- Uploaded the ignored, reviewed BIND import artifact.
- Confirmed exactly nine transferable records: one apex A, one `www` CNAME,
  three Zoho MX and four TXT records.
- Set the apex A and `www` CNAME to DNS-only. MX and TXT records remain
  DNS-only.
- Verified the MX priorities are 10, 20 and 50 and the imported record set
  matches the approved migration inventory.
- Recorded Cloudflare's assigned nameservers:
  `melinda.ns.cloudflare.com` and `michael.ns.cloudflare.com`.

Deliberately unchanged:

- Hostinger still delegates to `lunar.dns-parking.com` and
  `solar.dns-parking.com`; public DNS and Zoho mail therefore remain
  unchanged.
- No Worker Custom Domain, route, Shopify setting, payment setting, secret,
  commit, push, build or deployment changed. `tmp/` was not touched.

Exact stopping point:

- The Cloudflare record import and pre-cutover comparison are complete.
- Next, replace only the two Hostinger nameservers with the two assigned
  Cloudflare nameservers, save, and ask Cloudflare to check activation.

### Hostinger nameserver cutover started

Pages visited in Google Chrome:

- Hostinger > `dawnclothing.in` > DNS / Nameservers.
- Cloudflare > `dawnclothing.in` > Overview.
- The Codex in-app browser was not used.

Operations and verification:

- The owner replaced the two Hostinger nameservers with
  `melinda.ns.cloudflare.com` and `michael.ns.cloudflare.com`.
- Hostinger now correctly states that DNS is managed at another provider.
- Cloudflare is waiting for registrar propagation.
- A read-only public-resolver check still returned the former Hostinger
  delegation immediately after the change, which is expected during
  propagation.
- Direct queries to the assigned Cloudflare nameserver returned three MX
  records at priorities 10/20/50, two apex TXT records, one DMARC and one DKIM
  record.

Deliberately unchanged:

- No Cloudflare record, proxy state, Worker Custom Domain, Worker route, Zoho
  setting, Shopify setting, payment setting or secret changed after the
  nameserver save.
- No commit, push, build or deployment occurred. `tmp/` was not touched.

Exact stopping point:

- Registrar propagation and Cloudflare zone activation are pending.
- Next, ask Cloudflare to check the nameservers and wait for **Active** status;
  do not mutate DNS during propagation.

### Cloudflare zone activated and public DNS verified

Pages reviewed in Google Chrome:

- Cloudflare > `dawnclothing.in` > Overview.
- The owner confirmed that Cloudflare reports the domain as active and
  protected.
- The in-app browser was not used.

Read-only verification:

- Queried Cloudflare's `1.1.1.1` and Google's `8.8.8.8` public resolvers.
- Both return the assigned Cloudflare nameservers, all three Zoho MX records
  at priorities 10/20/50, SPF, DMARC and Zoho DKIM.
- The apex A and `www` CNAME are intentionally DNS-only before the Worker
  Custom Domain cutover; the yellow proxy reminder is expected.

Deliberately unchanged:

- No AI bot, Precursor, Under Attack Mode, Development Mode, client-side
  security, Bot Fight Mode or leaked-credentials toggle was changed.
- No DNS record, proxy status, Worker route, Custom Domain, Zoho, Shopify,
  payment or secret setting was changed.
- No commit, push, build or deployment was performed, and `tmp/` was not
  touched.

Exact stopping point:

- Cloudflare activation and public DNS verification are complete.
- Next, complete a two-way Zoho mail smoke test before attaching the
  `dawn-clothing` Worker Custom Domain.

### Two-way Zoho mail continuity test passed

Page reviewed in Google Chrome:

- Zoho Mail > All messages for the `dawnadmin@dawnclothing.in` mailbox.

Operations confirmed by the owner:

- Sent a message from `dawnadmin@dawnclothing.in` to an external personal
  mailbox.
- Replied from the external mailbox.
- The reply arrived back in Zoho, confirming both outbound and inbound mail
  after the Cloudflare nameserver cutover.

Deliberately unchanged:

- No Cloudflare DNS record, proxy status, Worker route, Custom Domain or
  security toggle was changed.
- No Zoho, Shopify, payment or secret setting was changed.
- No commit, push, build or deployment was performed, and `tmp/` was not
  touched.

Exact stopping point:

- Cloudflare DNS activation, public DNS verification and Zoho mail continuity
  are complete.
- Next, begin adding `dawnclothing.in` to the existing `dawn-clothing` Worker
  as a Custom Domain and pause before the final confirmation.

### Apex Worker Custom Domain attached

Pages reviewed in Google Chrome:

- Cloudflare **DNS > Records**
- Cloudflare **Workers & Pages > dawn-clothing > Domains**
- The Codex in-app browser was not used.

Operations completed:

- Stopped the first root-domain attempt at the DNS conflict instead of
  overriding records blindly.
- Removed only the obsolete apex A record that pointed to `2.57.91.91`.
- Added `dawnclothing.in` as a Custom Domain for the Production environment of
  the existing `dawn-clothing` Worker.
- The final Domains screen now lists `dawnclothing.in`, environment
  `Production`, zone `dawnclothing.in`.

Verification and preserved state:

- Public apex DNS resolves to Cloudflare edge addresses.
- Zoho MX/SPF/DKIM/DMARC records remain in Cloudflare, and the two-way mail
  test passed before this cutover.
- `www` remains deliberately unchanged and DNS-only until the apex HTTPS and
  product-route check passes.
- No Shopify, payment, secret, application-code, Git, build or deploy setting
  changed in this domain-mapping step. Untracked `tmp/` remains untouched.

Exact stopping point:

- In Google Chrome, open `https://dawnclothing.in`, hard-refresh with
  `Ctrl+F5`, verify the homepage and open one product route.
- Do not configure `www` until this check passes.

### Production apex HTTPS and storefront route verification passed

Pages reviewed in Google Chrome:

- `https://dawnclothing.in`
- All owner-reviewed storefront pages and product routes
- The Codex in-app browser was not used.

Operations and verification completed:

- The production apex domain was hard-refreshed with `Ctrl+F5`.
- No certificate warning appeared; the brief blink was a normal page reload.
- The owner confirmed that all reviewed pages work normally.
- No Cloudflare configuration, DNS, Shopify, secret, application-code, Git,
  build or deployment setting changed during this verification.

Exact stopping point:

- The production apex domain, HTTPS and reviewed storefront routes are healthy.
- Next, configure and verify the permanent `www`-to-apex redirect while
  preserving paths and query strings and leaving all Zoho mail DNS records
  unchanged.

### Permanent WWW-to-apex redirect deployed and verified

Pages reviewed in Google Chrome (owner screenshot):

- Cloudflare **Rules > Redirect Rules > Overview**
- Codex in-app browser was not used.

Operations completed:

- The owner deployed the reviewed HTTP 301 `www`-to-apex redirect.
- The existing proxied `www` CNAME and apex Worker route remain in place.
- No Zoho MX or TXT record was changed.

Read-only verification:

- `https://www.dawnclothing.in/products/cycle-at-dawn-tee?source=redirect-check`
  returned HTTP 301 with `Location:
  https://dawnclothing.in/products/cycle-at-dawn-tee?source=redirect-check`.
- The Cloudflare response confirmed path and query-string preservation.

Deliberately unchanged:

- No Shopify, payment, secret, application-code, Git, build or deployment
  setting was changed.
- Only local documentation was updated; no commit, push or deployment was
  performed, and `tmp/` was untouched.

Exact stopping point:

- The browse-only custom-domain launch and DNS/redirect phase is complete.
- Next: implement Shopify Cart API and hosted checkout behind the current
  Coming Soon UI; keep public checkout disabled until all payment, shipping,
  tax, policy and test-order gates pass.

### Roadmap revised with a dedicated storefront-refinement phase

Pages and documents reviewed:

- Local project plan, README, implementation checklist, current-state handoff
  and progress log.

Operations performed:

- Marked Phase 1 browse-only launch and infrastructure as complete.
- Consolidated cart, checkout and commerce configuration into Phase 2.
- Added Phase 3 immediately after transactional commerce for desktop
  refinement, complete mobile flows, and hero/banner/editorial layout, crop and
  safe-zone review.
- Kept custom content admin as Phase 4 and final launch hardening as Phase 5.
- Updated the remaining estimate to approximately 5.5–9 focused working days,
  excluding external payment-provider or KYC waiting time.

Deliberately unchanged:

- No storefront code, Shopify data, Cloudflare settings, DNS, Git branches,
  deployments, environment files or secrets were changed.

Exact stopping point:

- Phase 1 is complete and the live browse-only site remains available.
- Phase 2 is next: Shopify Cart API, cart UX, hosted checkout and transactional
  configuration behind the current `Coming soon` state.
- Phase 3 will follow Phase 2 and includes the requested site, mobile-flow and
  banner/layout refinement.

## 29 July 2026 — Provisional-catalogue commerce roadmap refined

- Reviewed Shopify's official Cart API, test-order and out-of-stock guidance.
- Confirmed that cart creation, line operations, persistent cart UX and hosted
  checkout handoff can be implemented with the current provisional catalogue.
- Split remaining work into Phase 2A pre-inventory commerce, Phase 3A
  hardening/custom content admin and a vendor-dependent official-launch gate.
- Documented the controlled QA policy: keep inventory at zero during cart
  development, add a small temporary quantity only after preview QA, use
  Shopify test mode, reset quantities to zero afterward and never enable
  `Continue selling when out of stock`.
- Kept production checkout feature-flagged off until final products, real
  inventory, fulfilment, tax, policy, payment/KYC and final order tests pass.
- Updated `README.md`, `PROJECT_PLAN.md`, `docs/CURRENT_STATE.md`,
  `docs/IMPLEMENTATION_CHECKLIST.md`, `docs/PRODUCTION_ARCHITECTURE.md` and the
  Shopify catalogue guide.
- No Shopify, Cloudflare, DNS, payment, secret, source-code or Git state was
  changed during this planning step.
- Exact next action: implement Cart API creation/read/add/update/remove and
  persistent cart UX on the recovery branch behind the production checkout
  feature flag, while leaving current stock at zero.

## 1 August 2026 — Checkout return-flow fix prepared

- Confirmed from current official Shopify documentation that an external
  custom storefront should keep its Shopify checkout subdomain pointed to
  Shopify and use Shopify's official Hydrogen Redirect Theme as the Online
  Store fallback redirect layer.
- Accepted the owner's confirmation that `shop.dawnclothing.in` is working.
- Downloaded the untouched official theme ZIP to the ignored local `work/`
  folder and reviewed its redirect logic. SHA-256:
  `3D917AD2C693854804A9C9D8722CD878366DA686EB0F7874FA7EA0AD889CE651`.
- Confirmed the theme preserves paths and query strings, supports discount
  links, and excludes Shopify checkpoint, queue and challenge routes.
- No Shopify setting, theme, source code, Git branch, build, deployment,
  payment configuration, inventory, DNS or secret was changed. Nothing was
  committed or pushed.
- Exact next action: upload the reviewed ZIP to Shopify's Online Store theme
  library and stop before configuration or publication.

## 1 August 2026 — Branded Shopify domain configuration verified

- Reviewed the owner's Shopify Admin domain screenshot in the supplied Google
  Chrome capture; the Codex in-app browser was not used.
- Confirmed `shop.dawnclothing.in` is Connected, its DNS points to Shopify, it
  is live in all reported regions, and Shopify has provisioned TLS.
- Confirmed the domain Target is `Online Store` and its Type is
  `Primary domain`, matching the required hosted-checkout configuration.
- No Shopify, Cloudflare, DNS, theme, code, payment, inventory, secret, Git,
  build or deployment setting was changed.
- Exact next action: open Online Store > Themes and upload the reviewed
  official redirect-theme ZIP without publishing it.

## 1 August 2026 — Official redirect theme uploaded

- The owner uploaded Shopify's official Hydrogen Redirect Theme to the Online
  Store theme library and opened its preview in Google Chrome.
- The preview displayed `Redirect URL not set`, confirming the theme is
  installed but its required storefront hostname has not been configured.
- The theme was not published. No domain, DNS, code, payment, inventory,
  secret, Git, build or deployment setting changed.
- Exact next action: set **Theme settings > Storefront > Storefront hostname**
  to `dawnclothing.in`, save, and stop before publication.

## 1 August 2026 — Redirect-theme preview passed

- The owner set **Storefront hostname** to `dawnclothing.in`, saved the
  uploaded redirect theme, and opened its preview in Google Chrome.
- The preview successfully redirected to the custom DAWN storefront.
- Custom redirects remain blank and customer-account integration remains off.
- The redirect theme has not been published; Horizon remains the active theme
  and is retained as the rollback option.
- No domain, DNS, code, payment, inventory, secret, Git, build or deployment
  setting changed.
- Exact next action: publish the configured redirect theme, then perform one
  focused Shopify-hosted return-flow test.

## 1 August 2026 — Redirect theme published

- The owner published the configured Shopify Hydrogen Redirect Theme.
- Horizon was not deleted and remains available in the theme library for
  rollback.
- No domain, DNS, storefront code, payment, inventory, secret, Git, build or
  Cloudflare deployment setting changed.
- Exact next action: open one representative `shop.dawnclothing.in` product
  path with a query string in Google Chrome and confirm the published theme
  redirects to the same path and query on `dawnclothing.in`.

## 1 August 2026 — Published return fallback probed

- Opened the published Shopify Online Store fallback URL for the Cycle product
  with `?source=return-test` in Google Chrome.
- The final URL was `https://dawnclothing.in/?source=return-test`.
- A read-only request confirmed Shopify served the `shop.` product path as an
  Online Store 404 because the product is published to Headless rather than
  Online Store. The product-path probe therefore was not a valid preservation
  test.
- The published redirect did return to the correct custom-storefront host and
  preserved the query marker, which is the required root fallback behavior for
  **Continue shopping**.
- No Shopify configuration, theme, domain, DNS, code, payment, inventory,
  secret, Git, build or deployment setting changed during this check.
- Exact next action: use existing test order `#1001` to click **Continue
  shopping** once and verify it lands on `dawnclothing.in`; do not create a new
  order.

## 1 August 2026 — Native Buy again incompatibility confirmed

- Reviewed the owner-supplied Google Chrome screenshots of Shopify customer
  account order `#1001` and the resulting DAWN page.
- Shopify's native **Buy again** action now returns to the correct custom host,
  but it targets `https://dawnclothing.in/cart`.
- The custom storefront currently uses a cart drawer and does not implement a
  `/cart` route or Shopify cart-permalink ingestion, so the result is a DAWN
  404 page.
- The smallest supported Phase 2 fix is to turn off Shopify's native **Buy
  again** control. A custom headless reorder flow can be considered later.
- No Shopify configuration, code, payment, inventory, secret, Git, build or
  deployment setting changed during this diagnostic step.
- Exact next action: turn off **Buy again** in the active checkout and accounts
  configuration, save, and change nothing else.

## 1 August 2026 — Customer-account home navigation verified

- From Shopify customer account order `#1001`, the owner clicked the DAWN logo
  in Google Chrome.
- It returned successfully to `https://dawnclothing.in/?country=IN`.
- The `country=IN` parameter is expected Shopify market context; the custom
  storefront loaded successfully.
- No additional account-menu link is required for basic return navigation.
  The remaining issue is the native **Buy again** action targeting `/cart`.
- No Shopify setting, code, domain, DNS, payment, inventory, secret, Git, build
  or deployment state changed.
- Exact next action: turn off **Buy again** in the active checkout and accounts
  configuration and save without changing other settings.

## 1 August 2026 — Buy again disabled; negative gateway testing resumed

- The owner turned off Shopify's native **Buy again** control and saved the
  active checkout/accounts configuration.
- Customer return navigation remains available through the DAWN logo, which
  was already verified to reach the custom storefront.
- Reviewed Shopify's current contact-method guidance and kept **Email**
  selected. Phone-only contact can limit notifications, account sign-in, Shop
  Pay and abandoned-checkout recovery; the shipping phone requirement will be
  reviewed later with carrier operations.
- No storefront code, domain, DNS, payment provider, inventory, secret, Git,
  build or deployment setting changed.
- Exact next action: run the Bogus Gateway declined-payment scenario using
  card input `2` and stop at the resulting error screen.

## 1 August 2026 — Delivery phone required

- Kept **Email** as the required checkout contact method.
- The owner set **Shipping address phone number** to **Required** for delivery
  operations and saved the checkout configuration.
- Customer sign-in remains optional. This collects both email and a delivery
  phone without relying on limited phone-only Shopify notifications.
- No storefront code, domain, DNS, payment provider, inventory, secret, Git,
  build or deployment setting changed.
- Exact next action: run the Bogus Gateway declined-payment scenario using
  card input `2` and stop at the resulting error screen.

## 1 August 2026 — Declined payment and inventory reservation verified

- Confirmed that the commerce flow under test originates from Cloudflare's
  non-production preview for `codex/shopify-headless-migration`. Shopify hosts
  the shared branded checkout at `shop.dawnclothing.in`; no preview code was
  promoted to `main`.
- Bogus Gateway card input `2` displayed a clear recoverable payment error:
  `There was an issue processing your payment. Try again or use a different
  payment method.`
- The Shopify Admin Orders badge remained at one order. The Inventory screen's
  committed quantities match successful test order `#1001`: Night Transit XS
  1, S 1 and L 2, plus Skyline Anime XS 2.
- Confirmed the intended Shopify-native workflow: placed unfulfilled orders
  automatically move units from Available to Committed; payment status is
  gateway-driven. Fulfillment/tracking is manual for self-shipping or automatic
  when a connected fulfillment/carrier service supplies updates.
- Physical stock receipts, damage/quality holds, corrections and return
  restocking remain operational actions. DAWN must not manually adjust
  Committed to account for ordinary orders.
- No Shopify configuration, inventory quantity, order, payment provider,
  storefront code, domain, DNS, secret, Git, build or deployment state was
  changed during this verification.
- Exact next action: submit Bogus Gateway card input `3` once on the existing
  preview checkout and stop at the resulting error screen.

## 1 August 2026 — Gateway failure UI passed

- Bogus Gateway card input `3` produced Shopify's safe recoverable payment
  message: `There was an issue processing your payment. Try again or use a
  different payment method.`
- Shopify displayed the same customer-facing copy for the simulated decline
  and provider failure. Distinct wording is not required; both states prevent
  checkout completion and offer a retry path.
- No setting, order, inventory quantity, code, domain, DNS, payment provider,
  secret, Git, build or deployment state was changed during this UI check.
- Exact next action: refresh Shopify Admin **Orders** and verify `#1001`
  remains the only order and no `#1002` was created.

## 1 August 2026 — Negative payment gate complete

- Shopify Admin confirmed that successful test order `#1001` remains the only
  order and no `#1002` was created after Bogus Gateway inputs `2` and `3`.
- Both failed scenarios created no payment and no new committed inventory. A
  failed attempt may remain as an abandoned checkout, but it is not an order.
- The Bogus Gateway decline and provider-failure gate is complete.
- No Shopify setting, order, inventory quantity, code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed during the final
  verification.
- Exact next action: return to the Cloudflare branch preview and confirm the
  same browser's DAWN bag retained the Local Frequency S and M lines and their
  quantities; do not modify the bag yet.

## 1 August 2026 — Cart persisted across failed checkout

- Returned to the Cloudflare branch preview in the same Google Chrome browser
  after both failed Bogus Gateway tests.
- The DAWN bag retained both Local Frequency S and M lines with their previous
  quantities; no item was added, removed or changed by checkout failure.
- No Shopify setting, order, inventory quantity, code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed.
- Exact next action: increase the Local Frequency S line from quantity 1 to 2
  and confirm its quantity and the subtotal update; stop after that change.

## 1 August 2026 — Cart quantity increase passed

- On the Cloudflare branch preview, increased Local Frequency size S from
  quantity 1 to 2.
- The cart line quantity and bag subtotal both updated correctly.
- No Shopify setting, order, inventory quantity, code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed.
- Exact next action: decrease the same line from quantity 2 back to 1 and
  confirm its quantity and the subtotal update.

## 1 August 2026 — Cart decrease, removal and multi-product add passed

- Decreased Local Frequency size S from quantity 2 back to 1; its quantity and
  the bag subtotal updated correctly.
- Verified removal of a cart line and adding different products on the
  Cloudflare branch preview.
- No Shopify setting, order, inventory quantity, code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed.
- Exact next action: remove all remaining bag lines and verify the empty-bag
  message, zero item count and unavailable checkout action; stop before adding
  another product.

## 1 August 2026 — Empty-bag state passed

- Removed every remaining cart line on the Cloudflare branch preview.
- The correct empty-bag message appeared, the item count became zero, and
  secure checkout could not be started.
- No Shopify setting, order, inventory quantity, code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed.
- Exact next action: select a non-default available size on a product detail
  page, add it to the empty bag, and verify one line with that size and
  quantity 1.

## 1 August 2026 — Cart resilience gate complete

- On the Cloudflare non-production preview for
  `codex/shopify-headless-migration`, verified a non-default size add, a
  different-product quick add and cart persistence after refresh.
- Chrome DevTools Network Offline mode caused the expected cart request failure
  with `(failed) net::ERR_INTERNET_DISCONNECTED`; the visible error state
  appeared and the requested quantity change was not applied.
- Restored **No throttling**, repeated the update successfully and confirmed
  the error cleared. Together with the already-passed quantity increase,
  decrease, removal and empty-bag checks, cart resilience is complete.
- No Shopify setting, order, inventory quantity, source code, domain, DNS,
  payment provider, secret, Git, build or deployment state changed during this
  verification.
- Exact next action: cancel Shopify test order `#1001` individually with
  inventory restocking enabled and customer notification disabled; do not
  delete it until the returned inventory is verified.

## 1 August 2026 — Test order canceled and inventory released

- The owner canceled Bogus Gateway test order `#1001` with inventory
  restocking enabled.
- Shopify released all six committed units. **Products > Inventory** now shows
  Available `10` again for every T-shirt variant, confirming cancellation and
  restocking behaved correctly.
- Test order `#1001` was not deleted. No source code, domain, DNS, payment
  provider, secret, Git, build or deployment state changed.
- Exact next action: bulk-set every temporary QA Available quantity from `10`
  to `0`, while keeping inventory tracking enabled and **Continue selling when
  out of stock** disabled.

## 1 August 2026 — Temporary QA inventory reset to zero

- In Shopify's bulk variant editor, the owner set **DAWN Fulfilment — On hand**
  from `10` to `0` for all 30 provisional catalogue variants and saved.
- Shopify correspondingly changed Available to `0`. Inventory tracking remains
  enabled, and **Continue selling when out of stock** remains disabled.
- The temporary QA inventory cleanup checklist item is complete.
- Recorded the intended post-delivery replacement/exchange-only model. Because
  Shopify native self-service cannot expose exchange-only requests, it remains
  off for now; requests will be reviewed by support and processed in Admin.
- No source code, domain, DNS, payment provider, secret, Git, build or
  deployment state changed.
- Exact next action: hard-refresh a product-listing page on the Cloudflare
  branch preview and verify a representative card shows **CURRENTLY
  UNAVAILABLE** with quick add disabled.

## 1 August 2026 — Zero-stock probe exposed and fixed stale-cart safeguards

- The owner refreshed the existing Cloudflare branch preview after all 30
  provisional variants were set to zero. The bag initially retained its old
  total, and a product page still exposed **Add to bag** from cached catalogue
  availability.
- Shopify correctly rejected the stale add using cart warnings and returned
  quantity-`0` lines. The drawer rendered two zero-quantity ghost lines, showed
  a zero subtotal and incorrectly left secure checkout enabled.
- Updated the branch locally to fetch catalogue availability with `no-store`,
  handle Shopify out-of-stock/not-enough-stock/location warnings as a clear
  customer error, normalize zero-quantity lines out of the cart view, and
  block empty or unavailable carts in both the drawer and checkout API.
- The owner also confirmed Shopify's sold-out checkout **Return to store** link
  targets `https://dawnclothing.in/cart`. Added the supported headless
  compatibility route so `/cart` returns to the DAWN homepage and opens the BAG
  drawer instead of displaying a 404.
- Repaired missing local dependency links from the existing offline npm cache;
  `package.json` and `package-lock.json` did not change.
- Verification: Next.js production build passed; five source tests passed;
  ESLint completed with zero errors and 16 existing warnings.
- After explicit owner approval, committed the eight scoped application/test
  files as `c8be7fa` (`Guard sold-out carts and restore cart returns`) and
  pushed `codex/shopify-headless-migration` successfully.
- Cloudflare's branch integration created non-production version
  `7a612dee-3a00-4e60-97ae-16769a846e51`. A direct read-only check returned
  HTTP 200 for the preview homepage and HTTP 307 with `Location: /?bag=open`
  for `/cart`.
- Production `main`, the production deployment and production traffic were not
  changed.
- Exact next action: use only two controlled variants for the refreshed and
  not-refreshed zero-stock cart tests on the new preview, then reset both
  variants to On hand `0`.

## 1 August 2026 — First deployed stock-race retest and local BAG UX follow-up

- The new preview passed empty-BAG cleanup, normal in-stock cart behavior,
  valid Shopify checkout handoff, the checkout API's no-refresh stale-stock
  block and `/cart` return compatibility.
- The owner confirmed all controlled Shopify quantities were reset to zero.
  The BAG still retained unavailable lines, which is valid cart state but
  needed a clearer unavailable presentation.
- The pass exposed follow-up UX gaps: the visible `+` control gave no feedback
  at the available-stock ceiling; product and quick-add availability could look
  stale after checkout/back; unavailable lines still looked interactive; text
  REMOVE controls were less clear than a standard trash icon; and an operation
  error could remain over an empty BAG.
- Added a no-store `/api/catalog/availability` route backed directly by the
  Storefront catalogue query. The client refreshes live variant availability
  on initial load, page return, tab resume and cart/checkout 409 responses.
  Product cards and product details now use the live map and fail closed if the
  refresh itself fails.
- Added deterministic maximum-quantity feedback for BAG `+` clicks. Unavailable
  lines are greyed, marked **CURRENTLY UNAVAILABLE**, and have both quantity
  controls locked while retaining a per-size trash control. Replaced REMOVE
  text with an accessible trash icon beside the quantity control.
- Cart operation errors now expire after six seconds; successful cart actions
  still clear them immediately. Persistent unavailable-line guidance remains
  until the unavailable line is deleted, which is intentional.
- Verification: production build passed; all five source tests passed; ESLint
  completed with zero errors and 15 existing image warnings. The package and
  lock files were unchanged.
- After explicit owner approval, staged only the seven scoped application/test
  files and committed them as `595667b` (`Refresh live stock and refine bag
  states`). All unrelated working-tree and documentation changes remained
  excluded from the commit.
- Pushed `codex/shopify-headless-migration` successfully. No pull request or
  production merge was created.
- Cloudflare created non-production version
  `23800ebe-9156-463d-85b1-3bb7f17373ae`. Read-only checks returned HTTP 200
  for the homepage and `/api/catalog/availability`, and HTTP 307 with
  `Location: /?bag=open` for `/cart`. The expected secret name and public
  bindings are present; no secret value was read.
- Production `main`, production traffic, DNS, payment and inventory were not
  changed by this publish step.
- Exact next action: run the focused UI retest on the new preview, including a
  Shopify-hosted checkout inventory race with Bogus Gateway input `1`, then
  reset all controlled inventory to zero and confirm no new order exists.

## 1 August 2026 — BAG-aware quick-add refinement published

- Preserved the validated listing-card behavior that prefers M when stocked and
  automatically falls through to another stocked size when M is unavailable.
- Added BAG awareness: a maxed M is skipped in favour of another stocked size.
  Listing cards show **MAXIMUM IN BAG** only when every stocked size has reached
  the customer's BAG limit; physically sold-out products still show
  **CURRENTLY UNAVAILABLE**.
- Product details now disable their add action and show **MAXIMUM IN BAG** when
  the selected variant has reached its live available quantity in that BAG.
- Verification: production build passed, all five source tests passed and
  ESLint completed with zero errors and 15 existing image warnings.
- Staged only `app/ProductCard.tsx`, `app/ProductDetail.tsx` and
  `tests/rendered-html.test.mjs`; committed as `c65adef` (`Refine quick add
  around cart limits`) and pushed the existing test branch. No PR or production
  merge was created.
- Cloudflare created non-production version
  `35a78afb-b05d-4fbe-8213-44fc067f555b`. Its homepage and live-availability
  endpoint both return HTTP 200 with the expected Shopify bindings.
- Exact next action: run the complete final commerce test on this newest
  preview, including the hosted-checkout inventory race with Bogus Gateway `1`.

## 1 August 2026 â€” Stale Shopify cart recovery published

- The focused preview pass confirmed stock-limit and unavailable-line styling,
  then exposed a serious recovery edge case: an old unavailable Shopify cart
  line could survive an inventory restore and cause later valid adds/checkouts
  to report the same availability error, including for a different product.
- Added server-side reconciliation before add/update operations and batched
  stale-line cleanup during deletion. Shopify's documented non-blocking
  availability warnings are accepted only when line removal is the recovery
  operation; create/add/update stock protections remain active.
- Added a display-content caret guard for the browser's site-wide browsing
  cursor and preserved normal typing carets for input, textarea and editable
  fields.
- Verification: TypeScript passed, all five source tests passed, the production
  build passed and ESLint completed with zero errors and 15 existing image
  warnings.
- Staged only four scoped code/test files, committed as `1df3663` (`Reconcile
  stale Shopify cart lines`) and pushed the existing test branch. No PR,
  production merge, DNS, payment or inventory change occurred.
- Cloudflare Workers Builds completed successfully and created non-production
  version `af95c88e-f92f-43b6-a19e-e69737d7c055`, with branch preview alias
  `https://codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev`.
  Read-only checks returned HTTP 200 for the homepage, live availability and
  cart APIs, and HTTP 307 with `Location: /?bag=open` for `/cart`.
- Exact next action: re-test a controlled variant through in-stock, zero-stock
  and restored-stock states; add a different stocked product and verify clean
  checkout. Then run the hosted-checkout zero-stock race with Bogus Gateway
  input `1` and reset all QA inventory to zero.

## 2 August 2026 â€” Focused stale-cart recovery retest passed

- The owner confirmed every focused case passed on Cloudflare version
  `af95c88e-f92f-43b6-a19e-e69737d7c055`: restored-stock recovery, adding a
  different stocked product, clean checkout access and removal of the visible
  browsing caret.
- No additional code, commit, push, production deployment, DNS, payment or
  inventory operation was performed by Codex for this confirmation.
- Exact next action: run the final hosted-checkout stock race with Bogus
  Gateway input `1`, confirm Shopify creates no new order, inspect Available and
  Committed, then clear the BAG and reset every controlled QA variant to zero.

## 2 August 2026 â€” Hosted-checkout stock race functionally passed

- The owner opened Shopify checkout with Night Transit L in stock, changed its
  inventory to zero before payment and submitted Bogus Gateway input `1`.
- Shopify displayed the **Out of stock** blocking dialog and removed the sold-
  out line from the shared cart. The DAWN BAG was consequently empty on return;
  this is expected Shopify cart synchronization.
- Shopify's **Return to store** button targeted
  `https://dawnclothing.in/cart`, which still returned 404 because production
  has not received the already-tested `/cart` compatibility route from the
  preview branch. No Shopify domain/theme change is needed for this observation.
- No code, commit, push, production deployment, DNS, payment or inventory
  operation was performed by Codex.
- Exact next action: confirm no new Shopify order and zero Committed/Available/
  On hand for the controlled variant, reset every QA variant to zero, and then
  choose the approved production-promotion point for the reviewed branch.

## 2 August 2026 — Remaining phase order changed

- The owner chose to complete Phase 2C real-payment setup next, followed by
  Phase 2B store operations and Phase 3A hardening/admin.
- Current official Razorpay guidance identifies **All-in-one Razorpay Payment
  Gateway** as the full Shopify integration for UPI, cards, wallets and
  netbanking. Razorpay Direct/Cards Onsite is card-only and is not the intended
  DAWN configuration.
- Legal identity, address, bank and KYC details may be completed early only as
  required for provider activation; the remaining shipping, tax and policy
  work stays in Phase 2B.
- No payment app, account, provider, checkout or production setting was changed
  by Codex in this planning step.
- Exact next action: establish whether the Razorpay owner account is already
  activated, under review or not yet created before changing Shopify Payments.

## 2 August 2026 — Phase 2C paused for proprietor documentation

- The intended proprietor will obtain the GST/business documentation selected
  for Razorpay onboarding; the expected wait is one to two days.
- Official Razorpay onboarding supports registered and unregistered business
  paths, and the precise GST/document requirement depends on the selected
  business type. The owner will follow their chosen compliant structure and
  will not submit temporary or mismatched KYC details.
- Revised execution order during the wait: complete non-dependent Phase 2B
  shipping, policy-draft and Zoho-notification work, then begin Phase 3A on the
  non-production preview. Resume Phase 2C when the legal/KYC documents are
  ready, and finalize Shopify legal/tax details before launch.
- No Razorpay KYC, GST, Shopify legal, payment-provider or production setting
  was changed by Codex.
- Exact next action: close the Razorpay signup without submitting KYC, confirm
  the final Phase 2A Admin cleanup, and start the Shopify shipping-zone review.

## 2 August 2026 — Razorpay Video KYC submitted

- Created the Razorpay merchant under `dawnadmin@dawnclothing.in` using the
  intended proprietor's matching legal name, PAN, address and settlement bank
  details.
- Completed the supported unregistered-business onboarding and Video KYC.
  Razorpay provider approval is pending; no Shopify payment provider has been
  connected yet.
- Confirmed the intended future path: the same proprietor and PAN will receive
  GSTIN, the certificate will be added to the existing MID, and Razorpay
  Support will be asked to change the entity type to registered sole
  proprietorship. A second MID is only a provider-directed fallback.
- No source code, Shopify setting, payment provider, Bogus Gateway, inventory,
  domain, DNS, secret, Git commit, push or deployment was changed.
- Exact next action: perform a read-only review of Shopify **Settings > Shipping
  and delivery**, then report the active general profile, zones, `Dawn
  Delivery` rate and delivery estimate before editing.

## 2 August 2026 — Fulfilment origin moved to Gurugram

- Updated the existing sole default Shopify location `DAWN Fulfilment` from
  the proprietor's residential address to the vendor's Gurugram dispatch
  address, matching the physical inventory, packing and shipping origin.
- Confirmed Shipping is enabled. Physical-store visibility, local delivery and
  pickup in store remain disabled.
- The proprietor's Udaipur legal/business/KYC address was not changed. No
  inventory quantity, payment provider, tax, policy, source code, domain, DNS,
  secret, Git commit, push or deployment was changed.
- Exact next action: return to the General shipping profile and confirm the
  Gurugram location, Domestic India zone, ₹99 `Dawn Delivery` rate and 3–5
  business-day estimate after the address update.

## 2 August 2026 — Phase 2B shipping configuration confirmed

- Rechecked the General shipping profile after the fulfilment-address update.
- `DAWN Fulfilment` remains the sole default origin and now points to the
  vendor's Gurugram dispatch location.
- Domestic India continues to offer `Dawn Delivery` at ₹99 with a 3–5
  business-day estimate. The international zone remains inactive.
- Phase 2B shipping configuration is complete for the current India-only
  launch plan. No inventory quantity, payment provider, policy, tax, source
  code, domain, DNS, secret, Git commit, push or deployment was changed.
- Exact next action: finalize the four customer-policy decisions needed for
  policy drafting while Razorpay approval is pending.

## 2 August 2026 — Core customer-policy inputs recorded

- Confirmed customer care at `dawncares@dawnclothing.in`, already created in
  Zoho.
- Confirmed a five-calendar-day post-delivery replacement-request window, no
  customer cancellation after dispatch, and replacement/exchange as the
  primary remedy. Refund wording will preserve mandatory consumer-law rights
  and cover cases where an eligible replacement/exchange cannot be supplied.
- Reviewed the official Consumer Protection (E-Commerce) Rules, 2020. The
  proposed ₹49 pre-dispatch cancellation deduction cannot be one-sided; a
  similar charge must be borne by DAWN when DAWN unilaterally cancels a
  confirmed order.
- No Shopify setting, policy, Zoho setting, payment provider, inventory,
  source code, domain, DNS, secret, Git commit, push or deployment was changed.
- Exact next action: decide size-exchange return-shipping responsibility and
  whether to remove the ₹49 cancellation deduction or implement the required
  reciprocal DAWN-side charge, then draft the Shopify policy text.

## 2 August 2026 — Complete Shopify policy pack drafted

- Approved the recommended launch defaults: no pre-dispatch cancellation fee;
  customer-paid tracked reverse shipping for a voluntary size exchange; one
  DAWN-paid replacement shipment within India; and DAWN-paid reasonable,
  pre-approved return shipping for wrong, damaged or defective items.
- Created `docs/SHOPIFY_POLICY_DRAFTS.md` with customer-facing drafts for
  return/replacement/exchange/refund, cancellation, shipping, privacy, terms,
  contact and grievance redressal, and legal notice.
- Preserved statutory consumer remedies and marked all unpublished legal,
  phone, grievance-officer, return-address, jurisdiction and GST fields as
  placeholders. The draft includes an internal Shopify publication map and
  official Government of India, MeitY and Shopify source references.
- Recorded that the headless storefront needs matching policy/contact routes
  before policy links are activated; otherwise Shopify's redirected policy
  paths could land on missing main-site routes.
- No policy was published. No Shopify, Zoho, payment, inventory, source-code,
  domain, DNS, secret, Git commit, push or deployment setting was changed.
- Exact next action: complete and verify every bracketed publication field in
  the draft, then obtain final review before entering the text in Shopify or
  exposing it on the headless storefront.

## 2 August 2026 — Policy effective date confirmed

- Set every customer-facing policy effective date to the unambiguous format
  `3 August 2026`, corresponding to the owner's `03/08/2026` instruction.
- No policy was published. No Shopify, Zoho, payment, inventory, source-code,
  domain, DNS, secret, Git commit, push or deployment setting was changed.
- Exact next action: complete the remaining legal/contact/grievance/return-
  address placeholders in `docs/SHOPIFY_POLICY_DRAFTS.md`.

## 2 August 2026 — Partial policy contact fields reviewed

- Carried the owner's confirmed DAWN CLOTHING trade name, two public customer-
  care mobile numbers and 10:00 AM–6:00 PM IST hours through the internal
  policy draft. Customer-care service days remain open.
- Removed the chosen-jurisdiction placeholder and omitted GSTIN until it is
  issued and applicable. No PAN or bank detail is included.
- Kept the vendor-approved return address marked TBD. Confirmed that the legal
  proprietor's name/principal geographic address and a named Grievance Officer
  with designation/contact cannot be skipped before publication under the
  applicable Indian e-commerce disclosure and grievance rules.
- No policy was published. No Shopify, Zoho, payment, inventory, source-code,
  domain, DNS, secret, Git commit, push or deployment setting was changed.
- Exact next action: identify the Grievance Officer and complete the legal
  proprietor/principal-address fields; confirm customer-care service days.

## 2 August 2026 — Policy address, hours and grievance contact updated

- Set the public principal address to Sector-4, Hiran Magri, Udaipur,
  Rajasthan 313002, India, subject to final completeness/accuracy review.
- Set customer-care hours to Monday–Friday, 10:00 AM–5:00 PM IST and reused
  the two confirmed public customer-care mobiles for the Grievance Officer.
- Kept the individual Grievance Officer name and legal e-commerce entity name
  as required pre-publication blockers instead of removing required statutory
  disclosures. DAWN CLOTHING remains the customer-facing trade name.
- Added explicit checklist gates for the vendor-approved return address,
  cross-system fulfilment/dispatch-address verification and later GSTIN updates
  across policies, Shopify tax/invoice configuration and the existing Razorpay
  MID.
- No policy was published. No Shopify, Zoho, payment, inventory, source-code,
  domain, DNS, secret, Git commit, push or deployment setting was changed.
- Exact next action: provide the legal e-commerce entity name and individual
  Grievance Officer name, then finalize and review the policy pack.

## 2 August 2026 — Unregistered-stage disclosure requirements re-audited

- Rechecked the current Consumer Protection (E-Commerce) Rules, including the
  2021 Rule 4(1) amendment, official PIB explanations, official GST materials
  and Shopify's current store-details guidance.
- Confirmed that Razorpay's `Unregistered` onboarding category does not exempt
  DAWN's own inventory storefront from public legal-name, principal-address or
  Grievance Officer disclosure duties. Simplified the draft so legal-operator
  and Grievance Officer identity appears only on Contact/Legal Notice rather
  than being repeated throughout every policy.
- Confirmed that a sole proprietorship is not legally separate from its owner;
  Government GST material treats the proprietor's PAN name as the legal name
  and the brand as a distinct trade name. GST registration does not itself
  turn DAWN CLOTHING into a separate legal entity.
- GSTIN remains omitted during testing. Added a launch gate for written CA/GST-
  practitioner confirmation because official GST sources identify inter-State
  taxable supplies as a compulsory-registration trigger and DAWN plans pan-
  India shipping from the Gurugram fulfilment arrangement.
- The vendor return address remains deferred until finalized. No policy was
  published, and no Shopify, Zoho, Razorpay, inventory, source-code, domain,
  DNS, secret, Git commit, push or deployment setting was changed.
- Exact next action: inspect Shopify Settings > Notifications and report the
  current sender-email/domain-authentication state before editing.

## 2 August 2026 — Preview-stage policy scope minimized

- Reconfirmed from official sources that Razorpay's `Unregistered` merchant
  option is an onboarding/KYC category, not an exemption from consumer or GST
  requirements.
- Limited the current preview-stage public details to the DAWN CLOTHING brand,
  confirmed customer-care email/numbers and support hours.
- Deferred the unconfirmed return address and nonexistent GSTIN, and kept all
  placeholder-bearing policies unpublished.
- Preserved separate pre-live gates for the actual legal operator, named
  Grievance Officer, return address and professional GST review.

## 3 August 2026 — Final stock cleanup confirmed; notification authentication opened

- The owner confirmed the final Shopify Admin/order and zero-inventory cleanup
  passed: no new order was created by the hosted-checkout stock-race test and
  the controlled inventory state is clear.
- Opened Shopify **Settings > Notifications > Email domain authentication**.
  Shopify reports `Needs setup` and presents six additive CNAME records plus
  its supported Cloudflare **Authenticate automatically** path.
- No DNS record, notification template, sender address, Shopify payment method,
  policy, source code, commit, push or deployment was changed in this step.
- Exact next action: use Shopify's Cloudflare automatic authentication, wait
  for its DNS recheck, then confirm the domain status before testing emails.

## 3 August 2026 — Shopify sender-domain DNS authentication installed

- Completed Shopify's supported Cloudflare automatic email-domain
  authentication. Shopify now reports `Propagating` for
  `dawncares@dawnclothing.in`.
- Read-only public DNS checks through `1.1.1.1` confirmed all six requested
  Shopify CNAME records resolve to the exact Shopify targets.
- Confirmed the existing single DMARC record remains published with `p=none`,
  `adkim=r` and `aspf=r`; no duplicate DMARC record was created and Zoho email
  records were not intentionally changed.
- Customer and staff notification settings were reviewed. No notification
  template, fulfillment-service email or webhook was created or edited.
- Exact next action: apply the minimal staff/email-branding settings, wait for
  Shopify to report `Authenticated`, then send test customer notifications.

## 3 August 2026 — Shopify sender authentication and staff alerts confirmed

- The owner confirmed Shopify now reports the sender domain authenticated for
  `dawncares@dawnclothing.in`.
- Confirmed the five recommended staff-notification settings, with
  `dawnadmin@dawnclothing.in` retained as the sole internal order recipient.
- No fulfillment-request notification or webhook was configured.
- Exact next action: send and verify four customer-template tests plus the
  staff New order test.

## 3 August 2026 — Order-confirmation email delivery passed

- The Shopify sample Order confirmation reached
  `dawnadmin@dawnclothing.in` through Zoho.
- Zoho displayed its external-image blocking banner and consequently hid both
  the DAWN email logo and Shopify Shop icon. The Shopify preview renders the
  DAWN logo correctly, so the 140 px setting is retained pending a recheck
  after allowing images.
- Added final real-order checks for View your order, Track order with Shop and
  Visit our store; sample order `#9999` is not treated as authoritative link
  validation.
- Exact next action: allow external images from the authenticated DAWN sender,
  recheck the logo, then send the remaining customer and staff template tests.

## 3 August 2026 — Shopify Notifications pass completed

- Sent and verified Order confirmation, Shipping confirmation, Order cancelled,
  Order refund and staff New order test emails.
- The sample order `#9999` View your order link reached Shopify's expected
  nonexistent-checkout page because no real order exists. This is not a DAWN
  return-flow defect. Visit our store correctly returned to
  `dawnclothing.in`.
- Retained View your order and Track order with Shop as final real-order tests.
- Fulfillment request notification and Webhooks remain unused and unchanged.
- Exact next action: close the Settings panel, open **Markets** from Shopify's
  main admin navigation (or `Ctrl+K` search), and confirm India is the only
  active market.

## 3 August 2026 — Markets, taxes and core checkout review passed

- Confirmed India is the sole active Shopify market. The United States and
  United Kingdom entries are creation suggestions, not active markets.
- The owner confirmed the current Taxes and duties page and core Checkout
  settings are correct.
- Located the remaining account controls in Shopify's current interface:
  **Self-serve returns and cancellations** is under Settings > Customer
  accounts; **Buy again** is under Settings > Checkout > active configuration
  > Customize > Settings icon.
- Exact next action: confirm both account actions remain off for DAWN's
  replacement-by-support policy and headless `/cart` compatibility.

## 3 August 2026 — Customer accounts and shipping/location review passed

- Reconfirmed self-serve returns/cancellations and Buy again are off.
- Kept Store credit enabled. It creates no balance automatically and affects
  checkout only after DAWN deliberately issues credit; transaction fees and
  mandatory-refund obligations must be considered before using it.
- Confirmed one General shipping profile covers all products through one active
  `DAWN Fulfilment` location in Gurugram. The two zones remain Domestic India
  plus inactive International; the custom 3–5-business-day estimate remains.
- Confirmed one package, no carrier account, and local delivery/pickup off.
  Shopify's separate estimated delivery date feature remains off.
- Exact next action: begin Phase 3A preview-only hardening while Razorpay
  approval, the vendor return address and GST advice remain pending.

## 3 August 2026 — Remaining roadmap and portable handoff synchronized

- Consolidated all remaining work into seven owner-selectable topics covering
  the Phase 2A production commerce-fix release, Phase 2C Razorpay, Phase 2B
  legal/vendor/policies, two Phase 3A workstreams, final catalogue/operations,
  and final QA/release/marketing.
- Corrected stale statements that still described Cart API, hosted checkout,
  negative gateway cases or stock-race testing as future work.
- Synchronized `README.md`, `PROJECT_PLAN.md`, both project master prompts,
  `docs/PRODUCTION_ARCHITECTURE.md`, `docs/IMPLEMENTATION_CHECKLIST.md` and
  `docs/CURRENT_STATE.md` for a fresh Codex task or machine handoff.
- Recorded that the documentation synchronization is local only and that the
  dirty worktree and existing untracked `tmp/`/other files must be preserved.
- No commit, push, Shopify/Cloudflare change or deployment occurred.
- Exact next action: wait for the owner to select canonical topic `1`–`7`, then
  execute only its first bounded step.

## 3 August 2026 — Phase order approved and partner checklist created

- The owner selected Phase 3A secure admin/content platform as the immediate
  next workstream and will provide requirements before implementation starts.
- Phase 3A storefront hardening remains the next non-blocked stream. Phase 2B
  legal/GST/vendor/policy work and Phase 2C Razorpay activation wait for their
  external inputs.
- The official launch now groups final catalogue/operations first, followed by
  the Phase 2A production promotion and the complete real-payment/end-to-end
  release matrix. DAWN implementation concludes after this gate passes.
- Added `docs/PARTNER_CHECKLIST.md` and generated the visually verified one-page
  `output/pdf/project-dawn-partner-checklist.pdf` with explicit DONE and TO BE
  DONE tags.
- PDF metadata and one-page A4 geometry were checked with Poppler; the rendered
  PNG was inspected and the footer was corrected to remove overlap.
- Synchronized the implementation checklist, current-state handoff, both master
  prompts, project plan and README with the approved order.
- No commit, push, Shopify/Cloudflare change or deployment occurred.
- Exact next action: receive the owner's Phase 3A admin-panel requirements.

## 3 August 2026 — Final frozen-main release workflow approved

- Approved one canonical release path: keep production branch `main` frozen
  while all remaining development and QA continue on
  `codex/shopify-headless-migration` and its Cloudflare branch preview.
- This includes Phase 3A, supported Razorpay test/dummy flows, final catalogue
  and operations work, and the complete preview regression matrix.
- After the test branch passes, promote its exact reviewed commit to `main`
  once so production receives the same code without parallel or conflicting
  commits.
- First smoke-test production with commerce flags off. Then deliberately set
  `SHOPIFY_CART_ENABLED=true` and `SHOPIFY_CHECKOUT_ENABLED=true` for the
  controlled low-value real order, payment, notification, inventory,
  fulfilment, cancellation/refund and return-flow checks.
- If production validation fails, turn the commerce flags off, fix and retest
  on the test branch, then repeat the controlled promotion. If it passes,
  proceed to official launch and marketing.
- Read-only Git verification recorded test-branch HEAD `1df3663`, matching its
  upstream at `0 0`; `origin/main` is `ba4cfcc` and is an ancestor six commits
  behind. Local `main` is stale at `eb100c4` and must not be treated as the
  remote production state.
- Synchronized the canonical checklist, current state, project plan, README,
  production architecture, partner checklist source and both master handoff
  prompts. Per the owner's instruction, the existing partner PDF was not
  regenerated in this step.
- No source implementation, commit, push, deployment or external Shopify,
  Cloudflare, Razorpay or DNS setting was changed.
- Exact next action: begin a fresh task, audit the project and Git state, then
  receive and structure the owner's Phase 3A admin-panel requirements before
  any implementation.

## 3 August 2026 — Phase 3A content-admin v1 implemented locally

- Re-verified branch `codex/shopify-headless-migration` at `1df3663` with its
  upstream at `0 ahead / 0 behind`; `origin/main` remains `ba4cfcc`, six commits
  behind, and local `main` remains stale at `eb100c4`.
- Preserved the pre-existing modified and untracked workspace files. No reset,
  clean, pull, merge, stage, commit, push or deployment was performed.
- Removed the local-only Grid Hoodie and made successful Shopify catalogue
  responses authoritative. Added subtle sold-out listing-card treatment while
  retaining clickable product pages and existing availability text.
- Did not modify the live availability endpoint, product-page size logic,
  M-first/next-stocked quick add, Shopify cart mutations, stale-cart recovery or
  checkout validation.
- Added a server-only Shopify Admin client and content operations for Files,
  approved section/revision metaobjects, the presentation-only
  `dawn.card_image` metafield, Pages, menus and collection lookup. There are no
  product, inventory, order or payment mutations.
- Replaced the local-only admin shell with signed allowlisted sessions,
  owner/editor/viewer roles, CSRF/origin enforcement, secure cookies, login
  throttling and private security headers.
- Added lightweight content, product-card image, page, navigation and settings
  workspaces, plus authenticated preview, duplicate/hide/restore and rollback.
- Connected cached Shopify content, menu and page reads to the existing Home,
  Studio and Afterlight structures with repository fallbacks. Added generic
  Shopify collection and editorial page routes.
- Added `docs/ADMIN_CONTENT_PLATFORM.md` with secrets, scopes, storage,
  bootstrap, role and test instructions.
- Verification passed: optimized `next build`; all five source safeguard tests;
  ESLint with zero errors and image-element warnings only.
- No Shopify Admin mutation or other external operation was run. Required Admin
  token/session/password configuration, Shopify scopes, one-time model bootstrap
  and Cloudflare preview QA remain pending owner review.
- Exact next action: owner reviews the local milestone, then approves preview
  configuration/bootstrap and the zero-inventory plus admin QA pass before any
  push or deployment.

## 3 August 2026 — Phase 3A storefront/admin code published to test preview

- The owner confirmed the grey-card interpretation and authorized publishing
  the reviewed milestone to `codex/shopify-headless-migration`.
- Final production `next build` passed against the exact staged code. TypeScript
  and all five source safeguards passed; the prior lint run had zero errors.
- Committed `a1d7557` (`Add secure Shopify content platform`) and pushed it to
  `origin/codex/shopify-headless-migration`. Upstream was `0/0` before the push.
- Cloudflare's Git build created non-production Worker version
  `780e0c39-360a-49ad-af62-1704bae2b29c` and activated it on
  `https://codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev`.
- Read-only deployed checks passed: `/` HTTP 200 with Grid Hoodie absent;
  `/api/catalog/availability` HTTP 200 with `Cache-Control: no-store`; `/cart`
  HTTP 307 to `/?bag=open`; `/admin/login` HTTP 200 with the expected closed-
  configuration notice.
- Production `main`, production Worker traffic, Shopify data, inventory and
  commerce flags were not changed. No Shopify Admin mutation or content-model
  bootstrap ran.
- Unrelated pre-existing `.pnpm-store`, `tmp`, `output`, import recovery note
  and untracked policy/DNS/partner artifacts remained unstaged and untouched.
- Exact next action: owner tests the zero-inventory grey card and repeats the
  previous live availability, M-size fallback, maximum-in-BAG, product page,
  BAG and checkout scenarios. After confirmation, provide the full admin setup
  and test sequence.

## 3 August 2026 — Product-card disappearance regression fixed

- Investigated the owner's preview report that unavailable products faded away
  after inventory refreshes or merely leaving and returning to the browser tab.
- Confirmed products were neither filtered nor removed. The shared reveal effect
  added `is-visible` directly to the DOM, while a live availability re-render
  rewrote the product card's React-managed `className`; that discarded
  `is-visible` and restored the reveal CSS's zero-opacity state.
- Replaced the reveal class mutation with a `data-revealed="true"` marker that
  survives sold-out class updates. The shared fix applies to Home, New Drop,
  T-shirts and all other reveal elements.
- Increased sold-out listing-card greying by a small amount. Product pages,
  listing clickability and existing availability text remain unchanged.
- Verified that physical sold-out state still requires live ready state plus
  zero available variants. **MAXIMUM IN BAG** remains a separate cart-limit
  state and does not grey the card. No Shopify catalogue, availability, cart,
  BAG or checkout logic was modified.
- Added regression safeguards against restoring the fragile `is-visible` class
  mutation. TypeScript, all five source safeguards and optimized `next build`
  passed. Local build-time Shopify requests used the existing fallback when the
  sandbox could not reach Shopify.
- Committed the code fix as `d7604bd` (`Keep product cards visible after stock
  refresh`) for the test branch. Unrelated modified/untracked workspace files
  remain unstaged and untouched; production `main` remains frozen.
- Exact next action: once the latest test-branch Cloudflare deployment is active,
  owner repeats tab-switch/page-return and the full sold-out/maximum-in-BAG/
  M-fallback/product/BAG/checkout regression set.

## 4 August 2026 — Storefront QA passed and Shopify admin app installed

- The owner confirmed the corrected all-sizes-zero card state, cart and checkout
  regression tests pass on the test-branch preview.
- Created, released and installed **DAWN Content Admin** through Shopify's new
  Dev Dashboard flow. Required scopes are limited to products, metaobject
  entries/definitions, Files, content and online-store navigation. No inventory,
  order, customer, fulfilment or payment scope was granted.
- Confirmed the current flow uses a client ID/secret to obtain 24-hour Admin API
  tokens rather than generating a permanent custom-app token.
- Updated the server-only Admin client to acquire and safely reuse short-lived
  tokens, refresh shortly before expiry, retry once after `401`, fail closed on
  incomplete credentials and retain an optional legacy-token fallback.
- Updated admin readiness labels, environment placeholders and safeguards.
  Storefront catalogue, live inventory, product details, BAG and checkout files
  were not changed.
- Verification passed: TypeScript, five source safeguards, optimized production
  build and ESLint with zero errors (14 existing image warnings).
- Committed the implementation as `a53e20c` (`Support Shopify client credential
  tokens`). No secret value was printed or written to Git; unrelated workspace
  files remain untouched.
- Exact next action: publish the compatibility commit to the test branch, then
  configure encrypted Cloudflare preview credentials and bootstrap the content
  models once as the owner.

## 4 August 2026 — Preserve admin runtime configuration in previews

- The owner added the six approved Admin API/login values through Cloudflare's
  dashboard without placing secrets in Git.
- The subsequent preview correctly stayed fail closed, showing that at least
  one required dashboard-managed plaintext value was absent from that version.
- Added `keep_vars: true` to `wrangler.jsonc`, the supported Wrangler control for
  preserving dashboard-managed runtime variables across uploads. Encrypted
  secrets remain encrypted and no value entered source or documentation.
- The login warning was intentionally retained as a security diagnostic. No
  storefront, Shopify inventory, BAG, checkout or authorization code changed.
- Wrangler `--dry-run` validated the effective Worker configuration outside the
  restricted filesystem sandbox, and all five source safeguards passed.
- Exact next action: push the fix, wait for the test-branch build, sign in on
  the stable branch preview and bootstrap the Shopify content models.

## 4 August 2026 — Add a required-binding deployment gate

- Audited all runtime environment reads, Wrangler source-of-truth behavior,
  Cloudflare preview uploads, commerce defaults and admin fail-closed paths.
- Retained `keep_vars: true` to preserve dashboard-managed optional variables,
  including deliberate production commerce flags.
- Expanded `secrets.required` from the Storefront private token to include the
  Shopify Admin client ID/secret, admin session secret, password hash, allowed
  emails and owner emails. Wrangler now rejects uploads when any required name
  is absent instead of activating an incomplete version.
- Strengthened login readiness so at least one owner must be configured before
  sign-in can open; missing configuration remains visible and fail closed.
- TypeScript, all five source safeguards and the optimized production build
  pass after the hardening changes; Wrangler dry-run also accepts the effective
  Worker configuration.
- No catalogue, availability, product-card, product-page, BAG, checkout or
  Shopify inventory code changed.
- Exact next action: configure the three missing values as Cloudflare Secrets,
  retry the latest preview build, sign in and bootstrap the content models.

## 4 August 2026 — Audit the full Worker configuration contract

- Reviewed every runtime environment read used by the storefront, Shopify
  clients, admin authentication and commerce feature flags.
- Confirmed the public site URL, Shopify domain and Storefront API version are
  intentionally plaintext and source-controlled in `wrangler.jsonc`, so they
  are recreated by every upload.
- Confirmed the Storefront private token and six admin/login bindings are now
  required encrypted secrets; missing names block upload before activation.
- Confirmed cart/checkout flags are optional, preserved by `keep_vars`, and
  safely disabled in production unless explicitly equal to `true`; preview
  hostname behavior is independent.
- Added source safeguards for the exact public constants and commerce flag
  dependency/default structure. No runtime storefront or commerce code changed.
- Exact next action: convert the three re-added admin values to Secret type,
  deploy once, retry the latest branch build and sign in.

## 4 August 2026 — Diagnose and harden admin login across preview versions

- Reproduced the Windows `dawn.cmd` password argument path and confirmed single
  quotes plus `@` preserve the exact password; shell argument handling was not
  the fault.
- Identified the owner's `cb246f2b-dawn-clothing...` address as an immutable
  Cloudflare versioned preview. Official Cloudflare documentation confirms
  version URLs are static snapshots, while the branch alias tracks the latest
  branch build. A read-only live request confirmed the stable test-branch login
  is HTTP 200 and currently reports no missing-configuration notice.
- Moved password creation and checking to one shared PBKDF2-SHA256 module. The
  generator now self-verifies its output, the Worker tolerates accidental outer
  quotes/whitespace, and malformed configured hashes fail readiness.
- Added non-secret Workers Builds branch metadata and an admin-only redirect
  from new non-production version snapshots to the stable branch alias. The
  guard is inactive for `main` and does not run on storefront routes.
- TypeScript, six safeguards and ESLint pass; lint has zero errors and the same
  14 image-element warnings. The optimized production build passes with local
  Shopify fallback under restricted network access.
- No secret value, Shopify record, inventory, BAG, checkout, production branch
  or production deployment changed. Existing unrelated local files remain
  untouched.
- Exact next action: push this fix, let Cloudflare build it, close the old
  versioned tab and open the stable test-branch `/admin`; sign in and run
  **Create or verify models** once.

## 4 August 2026 — Simplify admin password configuration locally

- Confirmed by read-only HTTP checks that the stable branch `/admin` and the
  owner-provided latest `007cee86-.../admin/login` reach the same configured
  login build. The version URL redirects to the stable alias, so link selection
  did not explain the remaining invalid-credential result.
- Removed the locally added preview-host redirect and `DAWN_BUILD_BRANCH` /
  `WORKERS_CI_BRANCH` build metadata.
- Replaced `ADMIN_PASSWORD_HASH` plus its generator/shared PBKDF2 module with
  one encrypted `ADMIN_PASSWORD`. The Worker SHA-256 digests the supplied and
  configured values and compares the fixed-length digests in constant time.
- Retained signed sessions, secure cookies, roles, allowlists, owner checks,
  CSRF/origin enforcement and login throttling.
- Reduced `secrets.required` to the Storefront private token, Shopify Admin
  client secret, admin session secret and admin password. Client ID and admin
  email lists are plaintext configuration; `keep_vars: true` remains.
- TypeScript, all five safeguards and ESLint pass. No storefront, Shopify
  catalogue, inventory, BAG or checkout file changed.
- No staging, commit, push, Cloudflare deployment or Shopify mutation occurred
  during the implementation/validation step. Existing unrelated local changes
  remain untouched.
- The owner subsequently reported that `ADMIN_PASSWORD` is configured as a
  Cloudflare Secret containing the exact login password and explicitly approved
  the focused test-branch commit/push.
- Exact next action after the Cloudflare build succeeds: sign in at the stable
  branch `/admin` and run **Create or verify models** once.

## 4 August 2026 — First live admin QA fixes prepared locally

- Owner confirmed sign-in success and supplied screenshots from Settings,
  Content, Product cards, Pages and Navigation.
- Identified three current Shopify Admin GraphQL schema mismatches: metafield
  definition owner type placement, unsupported Page `seo` field and Admin
  `menu(handle:)` usage. Corrected them to the current identifier, Page global
  SEO metafields and `menus` connection respectively.
- Confirmed that the failed public card-image definition allowed an Admin write
  but prevented Storefront visibility. Corrected bootstrap plus full layout
  revalidation makes card selection immediate without a publish step.
- Added explicit page editing labels, owner-only permanent page deletion with
  browser confirmation, clearer preview/publish help and 5.5-second self-
  clearing saved/error notices across Admin including login.
- Shopify Pages remain the content backend while `/pages/...` renders on DAWN;
  this is what permits no-code/no-redeploy edits. Products, variants, inventory,
  BAG, checkout and product-page logic were not changed.
- Restored ignored local dependencies after an incorrect checker shim moved
  packages into its ignored quarantine; no tracked source or user file was
  affected.
- TypeScript, all five safeguards, lint (zero errors; 14 existing image
  warnings) and the optimized production build pass. The expected local build
  warning/fallback reflects absent local Cloudflare secrets and restricted
  Shopify access, not a source failure.
- No external Shopify mutation occurred. Existing unrelated changes remain
  untouched.
- The owner reviewed the bounded fix summary and approved its focused
  test-branch commit/push.
- Exact next action after the Cloudflare build: test only Settings/model
  bootstrap, stop on any failure, then proceed one admin subset at a time.

### 4 August 2026 — Subset 1 model-access failure isolated locally

- Owner confirmed login, Overview and Settings configuration checks passed on
  `08de61a`; **Create or verify models** returned Shopify's app-reserved Admin
  access error.
- The named section-definition mutation was rejected before creation. Because
  bootstrap runs section, revision and card-image setup sequentially, repeated
  clicks did not create duplicates or reach the later two definitions.
- Confirmed from Shopify's current merchant-owned definition contract that
  only storefront access belongs in these GraphQL-created CMS models;
  `access.admin` is for `$app:` definitions.
- Removed that invalid field from the content and storefront-private revision
  inputs. Added live Ready/Missing status for all three models and a final 3/3
  re-query so success cannot be reported from an unverified partial setup.
- TypeScript and all five safeguards pass. Storefront, products, inventory,
  BAG and checkout were not changed. No staging, commit, push or deployment
  occurred; unrelated local files remain untouched.
- Re-scanned every Admin GraphQL operation against the 2026-07 contract; no
  second instance of the merchant/app-owned access mistake was found.
- Explicitly disabled Next.js prefetch on Admin navigation, overview and
  preview links so visible links cannot load unopened Shopify-backed routes in
  the background. This adds no cache, service or runtime setting.
- Read-only checks after the reported brief outage returned HTTP 200 for Home
  and the expected unauthenticated 307 redirect for Admin. Four bootstrap
  clicks are not a plausible memory-load event; Cloudflare invocation metrics
  remain the source of truth for the earlier transient failure.
- The owner confirmed that the single post-create 3/3 verification query is
  acceptably simple and approved the bounded test-branch commit/push.
- Exact next action: commit/push the focused files, wait for Cloudflare, then
  repeat only Settings/model bootstrap.

### 5 August 2026 — Admin QA Subset 1 passed

- Test-branch commit `cee1fe1` deployed successfully.
- Owner confirmed login, configuration, all three live model statuses, 3/3
  bootstrap verification, notice dismissal/refresh persistence and the repeated
  idempotency check all passed without duplicate models or errors.
- `main`, production and commerce configuration remain unchanged.
- Exact next action: run only the Product Cards subset and stop on the first
  mismatch.

### 5 August 2026 — Admin QA Subset 2 passed

- Owner confirmed Product Cards loaded current Shopify products and media with
  no Admin error.
- Changing, persisting and restoring a card image passed across Home, Shop and
  T-shirts; the success notice cleared automatically.
- Product-detail galleries, sizes, inventory, quick-add and unavailable logic
  remained unchanged.
- The owner added a new product in Shopify and confirmed it appeared
  automatically in both DAWN Admin and the storefront. Its product-card image
  control also passed.
- No Git, Cloudflare or commerce setting was changed during this test.
- Exact next action: run only the Pages subset and stop on the first mismatch.

### 5 August 2026 — Pages passed and Shop pages pushed for QA

- Owner completed the Shopify Pages workflow, including draft/public rendering,
  editing and confirmed permanent deletion of the temporary test page.
- Clarified that future clothing destinations such as Joggers must use
  `/shop/joggers`, load products from an existing Shopify collection and allow
  presentation editing without product or inventory controls.
- Added generic `/shop/[handle]` rendering backed by Shopify collection title,
  description, SEO and products.
- Added `/admin/shop-pages`. Existing Shopify collections appear automatically;
  editors can upload desktop/mobile banners directly to Shopify Files, set
  heading/introduction, choose full-banner, split or text-only presentation,
  publish/hide the custom presentation, preview it and restore recent versions.
- Reused the already-verified `dawn_content_section` and revision models. No
  fourth model, new scope, secret, database or cache layer was added.
- Navigation collection references now show `/shop/[handle]`. Creating,
  publishing and populating collections remains Shopify-only.
- Added presentation-only Joggers/Pants and Polos category mapping for future
  product breadcrumbs. Existing T-shirt/Hoodie routing and all live inventory,
  product-card, product-page, BAG and checkout operations are untouched.
- Checked Shopify's current 2026-07 collection, Storefront collection and staged
  Files upload contracts against official Shopify documentation.
- Shopify content banners request a maximum 2400px WebP CDN delivery variant;
  Shopify keeps the uploaded original in Files.
- TypeScript, optimized Next production build, all five safeguards and lint
  pass. Lint reports zero errors and only non-blocking image-element warnings.
- The owner approved the focused scope. Only the implementation, safeguards and
  synchronized project records were committed and pushed to the test branch;
  unrelated local files remained unstaged and untouched.
- Exact next action: wait for the Cloudflare preview, then run only the focused
  Shop pages QA subset.

### 5 August 2026 — Zero-collection state and Admin latency follow-up

- The first deployed Shop pages check returned no collection cards and no API
  error. The store currently has no Shopify collections; collection creation,
  publication and product assignment correctly remain Shopify-only.
- Replaced the weak blank state with explicit Shopify-first instructions.
- Combined collections, Shop page presentations and revisions into one Admin
  GraphQL query instead of three.
- Deduplicated concurrent client-credential exchanges during Worker cold starts
  for all Admin sections; no new cache or storage layer was introduced.
- Changed revision retrieval to Shopify's supported `updated_at` metaobject
  sort key and retained local `created_at` ordering.
- Authenticated Admin pages now surface safe Shopify API error details instead
  of hiding every failure behind a generic scope message.
- Shopify's current 2026-07 collection and metaobject query contracts were
  rechecked. No collection/product/inventory mutation or new scope was added.
- TypeScript, all five safeguards and lint pass with zero errors; existing
  image-element warnings remain non-blocking.
- Only this focused implementation and synchronized project records were
  committed and pushed. Unrelated local files remained unstaged and `main`
  remained frozen.
- Exact next action: wait for the Cloudflare preview, confirm the explicit
  empty state, then create one temporary Shopify collection for focused QA.

### 5 August 2026 — Responsive Shop banner draft passed

- A temporary Shopify collection appeared automatically in Shop pages Admin.
- Draft desktop and mobile banners both rendered correctly in storefront
  preview, including Chrome mobile emulation.
- Corrected the Admin editor to show separate labelled saved thumbnails for
  desktop and mobile media. This is display-only; upload, Shopify Files storage
  and storefront responsive selection were already working.
- Exact next action: deploy the thumbnail follow-up, publish the temporary
  presentation and verify the normal `/shop/{handle}` route.

### 5 August 2026 — Existing category banners and safe test cleanup prepared

- Confirmed the responsive storefront already selects the mobile Shop page
  banner correctly; the missing item was only its saved Admin thumbnail.
- Added labelled saved desktop/mobile thumbnails to both Shop pages and Content.
- Added fixed T-Shirts and Hoodies cards to Shop pages. Their current Shopify
  product-category filtering is unchanged; only copy, layout and responsive
  presentation can be managed.
- Added owner-confirmed removal of only the custom DAWN Shop presentation. It
  uses Shopify's current `metaobjectDelete` contract and the existing
  `write_metaobjects` scope; no collection, product, inventory or File is
  deleted.
- The safe temporary cleanup order is: remove custom presentation in DAWN
  Admin, then delete the temporary collection in Shopify Admin.
- TypeScript, the optimized production build, all five safeguards and lint
  pass. Lint has zero errors and only image-element warnings. No staging,
  commit or push occurred; owner review remains the next gate.

### 6 August 2026 — Ordered collection sections and editable badges completed locally

- Added ordered Shopify collection sections to Shop pages using the existing
  content/revision metaobjects. Products are grouped from their current Shopify
  collection memberships and are never copied or mutated.
- Added optional group desktop/mobile Shopify Files, headings, copy, visibility,
  ordering, rollback and owner-confirmed presentation-only removal.
- Added matching collection labels to home product cards and public
  `custom.badge` reads/writes beside the existing card-image control. Settings
  now verifies four definitions.
- Simplified Content Admin to named supported page-section combinations with
  generated internal handles and server-side combination validation.
- Fixed Shop page presentation lookup so a collection-group record cannot be
  mistaken for the page banner/layout record.
- Final stale-path review also made new collection-group record handles unique,
  preventing a reassigned group's former collection from colliding if it is
  added again later.
- Preserved live availability, zero-stock grey state, M-size fallback,
  maximum-in-bag, product pages, BAG and checkout logic. No commerce mutation,
  new secret, scope, database or cache was added.
- TypeScript, optimized production build, all five focused safeguards, lint
  with zero errors and final whitespace review pass. Existing image-element
  warnings remain non-blocking; no push or deployment occurred.
- Exact next action: keep the local commit unpushed until owner approval, then
  push only the test branch and run focused 4/4/badge/grouping preview QA.

### 6 August 2026 — Admin duplicate and responsive banner hardening completed locally

- Confirmed live Settings 4/4 and Product Cards QA passed after `ed4b71e` was
  pushed. Content/Shop QA then exposed duplicate creation after repeated clicks
  on a slow mutation and full-width Shop copy positioned below its image.
- Added a shared pending-state submit control across Admin mutations so the
  clicked action disables immediately and cannot be submitted twice while its
  server action is running.
- Added owner-confirmed permanent Content-section deletion. It validates the
  record/page, deletes matching private rollback snapshots and then deletes the
  presentation record. Shopify Files remain intact because other content may
  reuse them.
- Added editable responsive copy overlays for full-width Shop banners and
  collection-group banners. Home Promotion and Afterlight Hero now consume
  saved desktop/mobile Admin media under their existing copy; Studio Hero also
  honors its saved mobile asset. Card and split layouts remain intentional.
- Preserved product, inventory, availability, size fallback, maximum-in-bag,
  product-page, BAG and checkout code. Production build, TypeScript and all five
  safeguards pass.
- No staging, commit, push or deploy occurred for this hardening. Exact next
  action: owner review, one test-branch push, duplicate cleanup, then resume
  Content/Shop desktop and mobile QA while `main` remains frozen.

### 6 August 2026 — Admin hardening pushed and cross-account handoff synchronized

- Re-ran the optimized production build, TypeScript, five focused safeguards,
  lint and whitespace checks. All pass; lint has zero errors and existing
  image-element warnings only. No commerce-flow file changed.
- Staged only the reviewed milestone files, preserving all user-owned modified
  and untracked files. Committed `b11e84f` (`Harden admin mutations and
  responsive banners`) and pushed only `codex/shopify-headless-migration`.
- Fetched only the remote refs for verification; no pull or merge occurred.
  After the implementation push, HEAD/upstream were `b11e84f` at 0/0;
  `origin/main` remained `ba4cfcc`; the test branch was 24 commits ahead and 0
  behind; local `main` remained stale at `eb100c4`.
- Added `docs/PROJECT_DAWN_PENDING_QA.txt`, separating passed checks from seven
  compact pending Admin/storefront subsets with direct example data and cleanup.
- Added `PROJECT_DAWN_NEW_CHAT_PROMPT.txt` and refreshed the canonical handoff,
  master prompt, current state, checklist, plan, README and architecture/admin
  documentation for a new OpenAI account.
- Recorded the remaining NEW DROP gap: `/shop` still returns all Storefront
  products and must be changed before launch to a dedicated Shopify collection
  such as `new-drop`; membership remains Shopify-only.
- Exact next action: wait for the latest Cloudflare branch preview, then run QA
  Set 1 and continue one subset at a time. Keep `main` frozen.

### 7 August 2026 - Shopify product improvements and storefront fixes verified

- Implemented and pushed `25d8c02` on the test branch: Shopify compare-at
  pricing, Shopify-managed product detail/material/fit/care fields, exact
  Shopify Color swatches/names and tagged color-gallery selection.
- Implemented and pushed `b1026ec`: the main product viewer now contains every
  Shopify image on desktop/mobile so color media is not zoomed or cropped.
- The owner added color-media alt markers in Shopify and verified the gallery,
  pricing and product-content changes on the Cloudflare test preview.
- Ran the optimized production build and five safeguard tests for the image-fit
  fix; both passed. No Admin, inventory, checkout, DNS or production changes
  were made.
- Expanded the expected Settings bootstrap from 4/4 to 8/8 definitions by
  adding public product content fields: material, fit, care and product
  details. The 8/8 idempotent confirmation is the first remaining Admin QA
  check.
- Exact next action: owner runs Set 1 from
  `docs/PROJECT_DAWN_PENDING_QA.txt`, then reports only the first mismatch or
  the completed set. Keep `main` frozen.

### 9 August 2026 - Admin QA Sets 2 and 4 fixes completed locally

- Recorded owner PASS for Admin QA Sets 1 and 3.
- Added repeatable linked Home showcase cards with image/copy/link editing,
  ordering, six semantic homepage positions and owner removal; fixed single
  slots now reject duplicate creation while existing records remain editable.
- Added the requested Below Products position and aligned the three DAWN Worlds
  cards without changing their existing links.
- Capped rollback retention at two previous versions per content record, with
  best-effort deletion of older private revision metaobjects after edits.
- Changed Shop-page groups to fetch selected Shopify collections independently
  of parent-page membership and removed collection/group-title product tags.
- Made Home and `/shop` prefer `new-drop`, and fixed T-Shirts/Hoodies routes
  prefer their same-named Shopify collections, with safe compatibility fallbacks
  until those collections are created.
- Hid View Piece and reduced the Shopify badge footprint on mobile cards.
- Verified TypeScript, optimized build, five safeguards and lint: all passed;
  lint has zero errors and existing image-element warnings only.
- No commit, push, deployment, Shopify mutation or production change occurred.
  `main` stayed frozen.
- Exact next action: review/push the scoped test-branch patch, then run focused
  QA Set 2 before Set 4.

### 9 August 2026 - Sets 1–5 passed; authenticated draft-group preview corrected

- Recorded owner PASS for Admin QA Sets 1–5; Sets 6–7 wait for real products.
- Traced the final draft-group mismatch to the collection builder receiving a
  saved `visible: false` record from the authenticated preview loader.
- The authenticated `dawn-preview=1` path now renders its saved draft records;
  unauthenticated/public requests remain on the Storefront API path, where
  draft and hidden records are excluded.
- No product, collection membership, public publish state, inventory, BAG,
  checkout or production setting changed.
- Exact next action: push the scoped fix and confirm one unpublished collection
  section appears only in the signed Preview Page.

### 9 August 2026 - Shop catalogue headers compacted for final QA

- Removed the legacy ALL/T-SHIRTS/HOODIES count strip from `/shop`, fixed Shop
  routes and dynamic `/shop/{handle}` routes.
- Added a Shop-only compact layout for text, banner and split heroes plus group
  banners on desktop/mobile, allowing product cards into the first viewport.
- Kept the shared catalogue defaults intact for `/collections/{handle}` and did
  not change Home, Studio, Afterlight, product, commerce or Admin behavior.
- Added route and CSS regression safeguards; TypeScript, five safeguards and
  scoped lint passed locally.
- `main` remained frozen and unrelated user files were preserved.
- Exact next action: push the test branch and run the Final Shop Catalogue
  Layout Confirmation in `docs/PROJECT_DAWN_PENDING_QA.txt`.

### 9 August 2026 - Multi-colour card quick-add prepared locally

- Added a compact, accessible swatch-only selector for multi-colour product
  cards in a slim row below the image; no visible colour-name labels cover the
  product photo.
- Reused the existing batched live variants locally, with automatic selection
  when only one colour remains in stock and disabled sold-out swatches.
- Preserved M-first then next-size fallback and scoped Maximum in Bag to the
  chosen colour. The untouched card keeps its Admin image; colour selection
  switches to the selected Shopify variant/BAG image without fetching.
- Left availability refresh, BAG APIs, checkout revalidation, Shopify hosted
  checkout and one-colour card behavior unchanged.
- Optimized build, TypeScript, five safeguards and full lint passed; lint has
  zero errors and existing image-element advisories only.
- No production or Shopify mutation occurred; `main` stayed frozen and
  unrelated files remain untouched.
- Exact next action: run the multi-colour quick-add confirmation in the pending
  QA file on the latest test-branch preview.

### 12 August 2026 - Razorpay test-mode payment and order-lifecycle pass

- Recorded the owner-completed Razorpay Shopify test: recoverable Netbanking
  failure, captured Netbanking success in Razorpay Test dashboard, matching paid
  Shopify order and correctly committed inventory.
- Recorded separate fulfillment QA with dummy tracking/carrier, automated
  shipping confirmation, paid/fulfilled customer order status, and cancellation/
  refund QA with restock and customer notification. No real money moved.
- Confirmed email-only exchange/replacement operations: Shopify self-serve
  returns/cancellations and Default return/cancellation rules remain off; Bogus
  Gateway remains deactivated while Razorpay is the active test provider.
- Updated the phase checklist and deferred remaining real-product and real-mode
  testing to the final launch gate. No code, Cloudflare setting, Shopify product
  data, commit, push or production deployment was changed. `main` remains frozen.
- Exact next action: begin Phase 3A storefront hardening (responsive UX,
  accessibility, performance, SEO and analytics planning).

### 14 August 2026 - Phase 2B storefront policies and Contact release ready

- Synchronized the website legal address with the completed Shopify business
  configuration and finalized the seven-day exchange, no-routine-return,
  email-only cancellation and India-only shipping copy.
- Added responsive, bold title-case policy/About/Contact pages and a balanced
  six-link footer with centered Instagram/Facebook links on desktop and mobile.
- Wired the polished Contact form to a same-origin Worker endpoint and Resend;
  messages go to Dawn Cares and use the customer's email as Reply-To. The API
  key remains a Cloudflare secret and is not committed.
- Added focused regression safeguards. TypeScript, six safeguards, optimized
  Next production build and full OpenNext Cloudflare bundle passed locally.
- `main` remained frozen and unrelated user-owned files were not staged.
- Exact next action: verify the branch preview on desktop/mobile and submit one
  real Contact message to confirm inbox delivery and Reply-To.

### 16 August 2026 - Phase 2B preview and Contact-email QA passed

- Recorded the owner-confirmed desktop/mobile pass for all six legal/contact
  pages, bold title-case headings, footer alignment and centered social links.
- Recorded successful Contact validation, one-time success messaging, Resend
  delivery to Dawn Cares and customer Reply-To verification. The public message
  now sets a 1–2-business-day response expectation.
- Confirmed public support phone removal from Contact and About customer care;
  retained the required Grievance contact phone.
- Confirmed Afterlight and repeatable homepage showcase content is centered on
  desktop/mobile with safe long-title wrapping.
- Code checkpoint `8b06f16` is pushed on `codex/shopify-headless-migration`;
  `main` remains frozen and unrelated user files remain untouched.
- Exact next action: begin the Phase 3A read-only storefront hardening baseline
  audit, then address one confirmed issue at a time on the test branch.

### 16 August 2026 - Workers Builds documentation exclusions confirmed

- Owner configured the `dawn-clothing` build trigger with include `*` and
  excludes `docs/*`, `*.md` and `*.txt`.
- Confirmed the setting only skips pushes containing documentation/text changes;
  mixed or application/configuration pushes continue to build.
- Production branch `main`, non-production branch builds, runtime configuration,
  variables, secrets, API token, routes, domains and deployments were not
  changed. Old versions were deliberately retained for rollback.
- Exact next action: start Phase 3A with the documented read-only storefront
  hardening baseline audit.

## Step-completion reporting format

At the end of every future checklist step:

1. Update `docs/IMPLEMENTATION_CHECKLIST.md`.
2. Update `docs/CURRENT_STATE.md` with the exact stopping point.
3. Append this log with pages visited and operations performed.
4. Report verification results and anything deliberately left unchanged.
5. State whether a local commit, push or deployment occurred.
6. Give one exact next action.

### 16 August 2026 - Keyboard accessibility and technical SEO completed locally

- Audited global navigation, BAG/mobile drawers, reduced-motion behavior,
  metadata, canonical coverage, crawl routes and product structured data.
- Added a skip-to-content link and consistent keyboard focus indicators.
- Made closed BAG/mobile drawers inert and open drawers modal: focus enters and
  remains inside, Escape closes them, and focus returns to the opening control.
- Added generated robots and sitemap routes, public-route canonical URLs and
  Shopify-backed Product/Offer JSON-LD using INR price and variant availability.
- Kept `/admin`, `/api` and `/cart` out of crawl rules. No product, inventory,
  BAG mutation, checkout, payment or Shopify Admin behavior changed.
- TypeScript, seven source safeguards, lint and optimized production build pass.
  The build generated `/robots.txt` and `/sitemap.xml`; local Shopify fallback
  and missing Cloudflare-only secret warnings are expected in this environment.
- No commit, push, deployment, browser or external service operation occurred.
  `main` remains frozen and unrelated user-owned files remain untouched.
- Exact next action: include this milestone in the later combined hardening
  preview, then owner-test keyboard drawer behavior and inspect one product's
  canonical/structured data before the final hardening push.

### 16 August 2026 - Product detail 4:5 layout completed locally

- Replaced the mismatched desktop/mobile product gallery heights with one 4:5
  portrait ratio at every breakpoint while retaining non-cropping `contain`
  rendering.
- Rebalanced the desktop product page to a capped 760px gallery and 520px buy
  panel, and refined breadcrumb, heading, price and description spacing.
- Created three exact 1600x2000 WebP Local Frequency examples for Shopify test
  upload in `output/shopify-product-examples/`.
- Added a source safeguard for the 4:5 ratio, non-cropping media and desktop
  column boundary. TypeScript, seven safeguards, lint and optimized build pass.
- Product/variant state, colour and size selection, inventory protection, BAG,
  checkout and Admin/Shopify code were not changed. No commit, push, deployment
  or external mutation occurred; `main` remains frozen.
- Exact next action: complete the remaining Phase 3A performance hardening,
  then push one combined checkpoint and QA the product layout with a 1600x2000
  Shopify image on desktop and mobile.

### 16 August 2026 - Homepage and product spacing refinement ready to push

- Removed the Home-only manifesto statement from storefront rendering while
  leaving the Admin content model and Afterlight manifesto untouched.
- Reduced marquee-to-products spacing to 56px desktop / 48px mobile and
  product-accordions-to-related spacing to 64px desktop / 52px mobile.
- Added regression assertions for the removed copy and responsive spacing.
- TypeScript, seven safeguards, lint and optimized build pass. Product,
  inventory, BAG, checkout and Admin behavior remain unchanged.
- Exact next action: push the combined hardening checkpoint, then owner-QA Home
  and one product page on desktop and mobile.

### 16 August 2026 - Combined Phase 3A checkpoint pushed

- Committed the approved accessibility, SEO, 4:5 product layout and final
  spacing refinements as `0943f2f`.
- Pushed only to `codex/shopify-headless-migration`; `main` stayed frozen.
- Kept user-owned Shopify import notes, archives, temporary files and local
  1600x2000 test examples unstaged and unpushed.
- Exact next action: after the preview build completes, owner-QA Home and one
  product page on desktop and mobile.

### 16 August 2026 - Typography and product-density refinement complete locally

- Added DM Serif Display for headings/product names and Manrope for navigation,
  prices, descriptions, options, buttons and Admin supporting text.
- Reduced responsive display sizes across page families; removed the product
  breadcrumb/drop rows and compacted mobile gallery/purchase-panel spacing.
- Changed no variant, inventory, BAG, checkout, payment, Shopify or Admin action
  logic. Shopify-hosted checkout branding remains controlled in Shopify.
- TypeScript, seven safeguards, lint and production build pass. No commit,
  push, deployment, browser or external mutation occurred.
- Exact next action: owner-review Home, one product page and Admin on desktop
  and mobile, then approve the combined test-branch push.

### 16 August 2026 - Typography checkpoint pushed

- Pushed verified code commit `3fb9a3c` only to
  `codex/shopify-headless-migration`; remote `main` remains `ba4cfcc`.
- User-owned files remain unstaged and unpushed.
- Exact next action: after preview deployment, owner-QA Home, one product page
  and Admin on desktop and mobile.

### 16 August 2026 - Shopify discount and public-offer flow ready to push

- Added Shopify Cart API code apply/remove with invalid-code rollback,
  deduplication, temporary status messaging and Shopify-calculated totals.
- Added Shopify-backed Public Promotions to Admin Content, compact product/BAG
  offer cards, product Copy and BAG Apply actions, and automatic-offer display.
- Replaced product size pills with responsive one-row circular controls.
- Preserved product variants, quantity limits, inventory recovery, checkout
  stock validation and hosted checkout ownership.
- TypeScript, seven safeguards, lint and production build pass.
- Exact next action: push the test branch and run focused discount preview QA.

### 16 August 2026 - Discount/offer checkpoint pushed

- Pushed verified code commit `8336fc3` only to
  `codex/shopify-headless-migration`; remote `main` remains `ba4cfcc`.
- User-owned files remain unstaged and unpushed.
- Exact next action: run empty-offer, single-code and automatic-discount QA on
  the completed branch preview.

### 16 August 2026 - Shopify-only offer management and compact totals complete

- Replaced DAWN Admin Public Promotions with active Shopify Discounts tagged
  `storefront`, read server-side using minimum `read_discounts` access.
- Kept untagged DAWN Exclusive and influencer discounts private while retaining
  Shopify code validation, automatic discounting and checkout authority.
- Converted the BAG code field to a collapsed +/close control above Bag Total,
  Coupon Discount and Grand Total rows.
- Reduced Home Drop 001 and product Other Pieces heading sizes and surrounding
  whitespace; removed the obsolete first-drop explanatory line.
- Left old offer content records untouched but removed their Admin creation/edit
  UI and storefront dependency.
- TypeScript, seven safeguards, lint and optimized production build pass. No
  inventory, variant, BAG mutation or checkout safeguard changed.
- Exact next action: push the test branch, approve `read_discounts` on the
  installed Shopify app, then run the focused tag/discount/layout QA.

### 16 August 2026 - Shopify-only discount/layout checkpoint pushed

- Pushed verified commit `e04d928` only to
  `codex/shopify-headless-migration`.
- Remote `main` remains frozen at `ba4cfcc`; user-owned files remain unstaged
  and unpushed.
- Exact next action: approve `read_discounts` for the installed DAWN Shopify
  app, tag SUPER10 with `storefront`, then QA public offers and BAG totals.

### 17 August 2026 - Shopify offer query and BAG separators corrected

- Fixed the Shopify Admin GraphQL offer query: automatic Buy X Get Y uses
  `summary`, aliased to the shared `shortSummary` response shape. The previous
  invalid field caused Shopify to reject the whole query and the safety path to
  hide every tagged offer.
- Simplified public discovery to one Shopify query rule: active discounts with
  exact tag `storefront` are displayed. Duplicate local tag/status checks were
  removed; untagged codes remain available only through manual BAG entry.
- Removed internal BAG drawer separators and retained one divider immediately
  above Grand Total. No cart mutation, inventory, discount application or
  hosted-checkout logic changed.
- TypeScript, seven safeguards, lint (zero errors; 18 existing image warnings)
  and the optimized Cloudflare production build pass.
- Exact next action: push this scoped checkpoint, then verify SUPER10 appears
  on one product page and in BAG before quantity/applicability QA.

### 17 August 2026 - Applied-offer state refined

- Tagged Shopify offers now compare against the live Shopify cart discount
  allocations on product pages and in BAG. A successfully applied code or
  automatic offer receives a subtle green applied state.
- Automatic offers are labelled `APPLIES AUTOMATICALLY` and cannot be applied
  like coupon codes. Entering the exact title of an already-applied automatic
  offer now returns a clear success notice without sending a redundant Shopify
  mutation.
- Inventory, line mutation, discount validation and hosted-checkout authority
  remain unchanged.
- Exact next action: verify the Cloudflare runtime has the Shopify Admin client
  ID, encrypted client secret and Admin API version, redeploy, then confirm the
  tagged SUPER10 card appears and turns green with two eligible items.

### 17 August 2026 - Public-offer Admin token scope retry

- Public Shopify offer discovery now requires `read_discounts` on its existing
  server-only Admin API request. The Worker checks the scope returned with a
  client-credentials token and renews that token once if Shopify returns a
  scope/authentication denial.
- This changes neither Storefront Cart API discount application nor inventory,
  BAG line mutations, checkout validation, payment or DAWN Admin content
  operations. The extra token request occurs only after an authentication or
  required-scope failure.
- Exact next action: deploy this scoped branch checkpoint, hard-refresh the
  preview and confirm tagged SUPER10/SUPER20 appear in product and BAG offers.

### 17 August 2026 - Public offer filtering and free-shipping BAG display refined

- Changed public-offer discovery to retrieve active Shopify discounts once and
  apply the exact `storefront` tag rule locally. This keeps untagged DAWN
  Exclusive and influencer offers out of product and BAG offer cards without a
  second DAWN Admin promotion system.
- BAG price details now omit `SHIPPING_LINE` discount allocations. DAWN
  Exclusive free shipping remains Shopify-owned and continues to apply and show
  at hosted Shopify checkout; product and code discounts remain in the BAG.
- No inventory, cart-line, discount-application, checkout or payment behavior
  changed.
- Exact next action: deploy this scoped branch checkpoint, hard-refresh the
  preview, confirm only tagged offers show as cards, then confirm DAWN Exclusive
  appears only at Shopify checkout.

### 17 August 2026 - Protected Shopify offer diagnostic prepared

- Added the signed-in DAWN Admin-only `/admin/discount-diagnostic` page. It
  performs a read-only live check of the existing Shopify Admin token,
  `read_discounts` scope, active-discount count, exact `storefront` tag result
  and safe upstream error text.
- It returns neither client credentials nor access tokens and does not create,
  edit, apply or remove any Shopify discount. Inventory, BAG, checkout and
  payment flows remain unchanged.
- Exact next action: deploy the diagnostic, open it while signed in as a DAWN
  Admin user, record its five displayed values, then make only the indicated
  public-offer fix.

### 17 August 2026 - Public offer query fault isolated

- The protected diagnostic proved that the live Shopify Admin token is ready,
  reports scopes and has `read_discounts`. It isolated one schema-validation
  fault: `DiscountCodeBxgy` does not expose `shortSummary`; its supported
  `summary` field is now aliased to the shared public-offer shape.
- The failure had made Shopify reject the entire mixed discount query, which is
  why no public offer cards were returned. No Shopify configuration, inventory,
  BAG mutation, checkout or payment behavior was changed.
- Corrected the BAG display calculation so Bag Total is always the sum of the
  current item prices before discounts, while Grand Total remains Shopify's
  final cart total. This makes automatic and manual discounts display
  consistently without changing Shopify's authoritative calculations.
- Exact next action: deploy this one-field query correction and re-open the
  diagnostic; active and tagged counts must populate before storefront UI QA.

### 17 August 2026 - Storefront offer copy and BAG scrolling refined

- Public `storefront` offer cards now read Shopify's structured minimum rule,
  rather than showing its technical summary. Quantity rules display as
  `Minimum quantity of N`; subtotal rules display as `Minimum purchase of ₹N`.
  Shopify remains the sole discount authority and no Admin content setting was
  introduced.
- Removed the extra product-offer section dividers and made the BAG a single
  natural scroll surface. Header, items, discount controls, offers, totals and
  checkout now travel together for longer BAGs on desktop and mobile.
- No inventory, line-item, discount application, cart total, checkout, payment
  or Shopify mutation logic changed.
- Verification: TypeScript, seven rendered safeguard tests and ESLint pass;
  ESLint retains 18 pre-existing image optimisation warnings and no errors.

### 18 August 2026 - Shopify gallery labels and ordering made metadata-driven

- Added optional `[order:NN]` image-alt metadata for deterministic product
  gallery ordering, independently within each selected colour gallery. Shared
  images participate in the same order sequence.
- Colour/order-tagged Shopify images now use the remaining clean alt text as
  their visible gallery label, so `[colour:Rose gold][order:01] Front` renders
  as `Front` instead of a positional `View 6` fallback.
- The change is opt-in: galleries without order metadata retain their current
  Shopify sequence, and untagged image labels retain existing DAWN fallbacks.
  No extra request, client work, layout change, inventory, variant, BAG,
  checkout or payment behavior was introduced.

### 23 August 2026 - Afterlight movement mobile images connected

- Fixed the Afterlight movement storefront renderer so the optional mobile
  image already saved by DAWN Admin is selected at widths up to 720px.
- Desktop images remain unchanged; when only a mobile image exists it also
  serves as the safe desktop fallback, followed by the existing bundled image.
- Added a focused rendered safeguard for responsive movement media and the
  fallback chain. No Admin mutation, Shopify, inventory, BAG, checkout or
  payment behavior changed.

### 23 August 2026 - Responsive takeover and Story hero Admin slot

- Connected Home Feature Takeover mobile media to its existing Admin upload,
  with desktop, mobile-only and bundled-image fallbacks.
- Added a fixed Story Hero banner section to Content Admin, including desktop
  and mobile images, alt text, hero copy and authenticated Story preview.
- The Story page keeps its current design and copy when no Admin section is
  saved. Shopify commerce, inventory, BAG, checkout and payment logic remain
  unchanged.

### 23 August 2026 - Main Shop editor and legacy frontpage redirect

- Confirmed `/shop/frontpage` was exposing Shopify's legacy default `frontpage`
  collection as a normal dynamic collection route. It now redirects to the
  canonical `/shop` page instead of presenting a duplicate "Home page" shop.
- Added a dedicated Main Shop entry in Admin → Shop pages. Its heading, copy,
  layout and responsive desktop/mobile hero media now drive `/shop`, while the
  existing `/shop` defaults remain unchanged until an owner saves a custom
  presentation.
- The legacy `frontpage` collection is hidden only from DAWN's shop-page editor;
  genuine Shopify collections and all Shopify product membership remain intact.
  No inventory, BAG, discount, checkout or payment behavior changed.

### 23 August 2026 - Product size guide modal

- Product-page Size Guide now opens an in-page responsive dialog instead of
  navigating customers away. It closes by its close control, backdrop click or
  Escape, traps keyboard focus while open and restores focus to its trigger.
- Added Inches/CM tabs using the latest S–XXL 240 GSM chart for chest, front
  length and shoulder measurements; centimetres are calculated from the inch
  source at 2.54 cm per inch. The full Help size guide uses the same shared data.
- Added a final `View more details` link to `/help/size-guide`. No product,
  variant, inventory, BAG, checkout or payment logic changed.

### 23 August 2026 - Shopify variant sizes control product-page size buttons

- Product-page size buttons are now derived from the actual Shopify variants returned with the existing catalogue request.
- Adding or removing a Shopify Size value therefore adds or removes that size button without another API call.
- Preserved Shopify order while de-duplicating repeated sizes across colour variants.
- Left product-card quick add, live variant availability refresh, BAG limits, colour selection and checkout logic unchanged.

### 23 August 2026 - Announcement ticker refinement

- Replaced the four preview-era ticker messages with current launch and product benefits.
- Changed the lime strip to midnight navy with warm-white DM Serif Display text
  and dusty-terracotta star separators.
- Kept the existing marquee behaviour and reduced-motion safeguard unchanged.

### 23 August 2026 - Size guide viewport-centering correction

- Portalled the product Size Guide dialog to the document body so the animated
  product route can no longer make it position against a page section. It now
  opens in the viewport centre at every page scroll position.
- Reduced the desktop and mobile dialog footprint, made its main content
  internally scrollable and kept `View more details` in a persistent footer.
- Preserved backdrop, close-button and Escape dismissal, keyboard focus trap,
  trigger-focus restoration and body scroll lock. No product, variant,
  inventory, BAG, discount, checkout or payment logic changed.

### 24 August 2026 - Full product gallery retrieval

- Added a focused Shopify product-detail query that reads up to 50 product
  images, allowing later colour-tagged media to reach the product gallery.
- Kept catalogue, collection and product-card queries capped at 12 images so
  home and listing payloads do not grow.
- Preserved the existing variant, live inventory, quick-add, BAG, checkout and
  optional `dawn.card_image` Admin/Shopify product-card paths unchanged.

### 29 August 2026 - Shopify Home page collection ordering

- Pointed the storefront home page and `/shop` at Shopify's existing
  `frontpage` ("Home page") collection, so its Manual sort order controls the
  displayed product-card order.
- Retained `new-drop` and newest-product fallbacks for continuity if the Home
  page collection is unavailable. Product cards, inventory, BAG and checkout
  logic are unchanged.
# 2026-08-29 — Newsreader typography and compact product purchase panel

- Replaced DM Serif Display with the approved Newsreader heading font across the storefront and DAWN admin while retaining Manrope for navigation, prices, descriptions, options and buttons.
- Reduced product-title sizing and kept product names on one line on desktop and mobile.
- Removed the colour/size section dividers and tightened vertical spacing without reducing option-label text.
- Kept colour choices in one horizontally scrollable row and retained Shopify-driven sizes, variant availability, BAG and checkout behavior unchanged.

### 30 August 2026 — Production promotion and commerce activation

- Promoted the reviewed storefront release from
  `codex/shopify-headless-migration` to remote `main` at `f103736` after a
  passing production build, TypeScript check, seven rendered safeguards and
  zero ESLint errors (existing image optimisation warnings only).
- Identified that preview URLs enable commerce by hostname while the live
  domain requires explicit flags. Added and promoted `b13db46`, setting
  `SHOPIFY_CART_ENABLED=true` and `SHOPIFY_CHECKOUT_ENABLED=true` in the
  source-controlled Wrangler configuration.
- Deployed the verified OpenNext bundle directly while preserving all existing
  Cloudflare variables and secrets. Active Worker version:
  `b3f07983-8945-4d39-9870-7334630c7460`.
- Verified the active version retains all required Shopify/Admin/Resend secrets
  and Admin bindings. Live cart returned HTTP 200; live checkout returned the
  expected empty-BAG HTTP 400 gate, proving it is enabled rather than in its
  preview-only state.
- No Shopify catalogue, collection, inventory, customer, payment, fulfilment
  or DAWN Admin content mutation occurred. Unrelated local files were restored
  and remain uncommitted.

**Exact next action:** complete only owner-approved post-launch refinements;
the controlled real payment/refund and final live catalogue smoke remain
operational release checks.

## 5 September 2026 - Meta Pixel headless-storefront release

- Added the existing Meta Pixel `2580549695712701` exactly once to public
  storefront routes; `/admin` remains excluded.
- Added full-URL route PageView deduplication so Meta test codes, `fbclid` and
  UTM parameters remain in the browser URL used by the Pixel.
- Added one product-load ViewContent and successful-mutation-only AddToCart.
  Both use selected Shopify variant data, product name, quantity, INR value and
  `shopify_IN_<product-id>_<variant-id>` catalogue identifiers.
- Added no InitiateCheckout, AddPaymentInfo or Purchase tracking; the official
  Shopify Facebook & Instagram integration remains authoritative for checkout.
- TypeScript, production build, lint (zero errors, 16 existing image warnings),
  eight safeguards and the direct catalogue-ID formatter check pass.
- Pushed commit `8d7baa4` to the test branch and `main`, then deployed Worker
  version `57b904ea-2cf7-4895-aa4a-77ecb9f8b117` with existing bindings
  preserved. Live homepage and cart health checks return HTTP 200.
- No product, inventory, payment, checkout or Admin-content mutation occurred.

**Exact next action:** complete authenticated Meta Test Events verification for
PageView → ViewContent → AddToCart → InitiateCheckout in Google Chrome.

### 6 September 2026 - Storefront cleanup, signup and search presentation

- Removed stale navigation/support/placeholder content, compacted excess page
  spacing and refined heading sizes across responsive storefront pages.
- Added Resend-backed Get the Signal contact storage and dawncares notification
  without adding a secret or changing commerce flows.
- Replaced temporary homepage metadata, pointed search/social previews to the
  homepage hero and selected the approved DAWN Chrome PNG/SVG favicons.
- Kept standard Meta PageView tracking (`fbq('track', 'PageView')`) and added a
  regression check that rejects `trackCustom`.
- Added DAWN Admin SEO/preview-image/favicon controls to the future improvement
  checklist. Production build, eight safeguards and lint completed successfully.
- No Shopify catalogue, inventory, payments, checkout or Admin content changed.

**Exact next action:** push the reviewed batch once to `main`, wait for the
Git-connected Worker build, then run focused production verification.

### 20 September 2026 — Headless Judge.me review branch ready

- Created `test_review_rating` from verified `origin/main` and implemented the
  custom product-review UI without changing Shopify commerce or DAWN Admin.
- Added server-only Judge.me review retrieval/submission, manual-moderation
  messaging, client-side sorting and in-place pagination (five reviews per
  page), review-photo thumbnails and centered accessible lightbox controls.
- Registered `JUDGEME_PRIVATE_API_TOKEN` only as a required encrypted Worker
  secret; no token value was stored in source, Git or this log.
- The owner configured Judge.me Free manual moderation and email requests and
  added the encrypted Worker secret through Cloudflare. The Shopify theme embed
  and Judge.me widget remain disabled because the storefront is headless.
- Local lint completed with zero errors, source-integrity tests passed 9/9 and
  the production Next.js build compiled successfully. Existing image warnings
  remain non-blocking.

**Exact next action:** push the reviewed `test_review_rating` branch, wait for
the non-production Worker build, then submit and approve one test review.

### 21 September 2026 — Reviews, floating purchase bar and launch handoff

- Merged the reviewed headless Judge.me release and product-page refinements to
  `main` at `98ae1a3`. The server-side review POST must include the private
  token as `api_token`; otherwise submissions may appear successful locally
  but never enter Judge.me moderation.
- Optional customer review photos are stored in Cloudflare R2 and served only
  through same-origin Worker routes. The R2 bucket remains private; no public
  bucket endpoint is needed. Judge.me receives the resulting image URL.
- Review titles are optional and empty titles do not render a blank heading.
  The photo viewer is body-portal centered to avoid opening at document top.
- The responsive floating Add to Bag bar is body-portal rendered because a
  transformed route container traps CSS fixed positioning. It uses
  `IntersectionObserver` and the existing inventory-safe add-to-bag function;
  it must never duplicate cart logic.
- Owner confirmed: ads are running, Meta Pixel is complete, Google Search
  Console is complete, and the current SEO pass is complete.
- Documentation was synchronized. No secrets, customer data or R2 object URLs
  were recorded.

**Exact next action:** begin only the next owner-approved refinement from a
fresh preview branch; preserve unrelated local assets and temporary files.

### 21 September 2026 — Floating purchase bar/BAG overlap corrected

- Tied floating-bar visibility to the BAG drawer state, so opening BAG hides
  the bar immediately at every scroll position on desktop and mobile.
- Confirmed checkout and add-to-bag use separate actions but share the cart's
  global busy lock. The prior label treated every busy action as an add; it now
  shows `ADDING...` only when `busy === "add"`. Hiding the bar does not affect
  cart, inventory, bag-limit or checkout behavior.

# 24 October 2026 — GA4 storefront diagnostic and release preparation

- Confirmed the Dawn Clothing GA4 measurement ID is used once in the public
  `AppShell` branch; direct `/admin` visits do not render the tag.
- Checked the code path: no new Worker endpoint/subrequest, R2 operation,
  inventory fetch, cart mutation or checkout integration was introduced.
- Owner reports page-view data during page navigation. Browser timing and
  production deployment still need independent verification.
- Added a GA4 admin-exclusion regression test. Next.js production build and
  10 source-integrity tests pass; changed-file lint passes. Repository-wide
  lint retains one pre-existing `ProductDetail.tsx` effect error and existing
  image warnings. Local build used Shopify fallback without production secrets.
- Updated the README, architecture, checklist and recovery handoff before
  the owner-approved `main` promotion. Untracked user files were untouched.
