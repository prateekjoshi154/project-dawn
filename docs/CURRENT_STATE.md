# DAWN current state and recovery handoff

Last updated: 24 October 2026 (IST)

This file is the first place to read after a restart, crash, laptop transfer, or
new Codex task. It records completed work, the exact stopping point, and the
next safe action. It must never contain tokens, passwords, customer data, or
other secrets.

## Razorpay trial — 24 October 2026

- Active work: isolated `codex/razorpay-magic-checkout` branch. The owner has
  authorised pushing this trial branch only. Main and the live deployment have
  not been changed by this work. Preserve unrelated untracked user assets;
  do not merge into main or enable production checkout during the trial.
- Opt-in headless Shopify/Razorpay implementation plus `Admin > Checkout`
  owner-only Native/Magic selector. Preferences are private and isolated by
  website host, so preview selection cannot change the live-domain preference.
- Missing runtime flag, credentials or saved Magic selection preserves native
  Shopify checkout. No provider SDK loads during browsing.
- Provider app/MID linking, authenticated endpoint checks, prepaid/COD order QA,
  inventory/race/refund tests, durable recovery and purchase attribution remain
  activation gates. COD and partial-COD callbacks are not yet verified.
- See `docs/RAZORPAY_MAGIC_CHECKOUT.md` for setup, boundaries and test plan.
- Local production build/TypeScript and focused lint passed. All 17 existing
  source-integrity and mocked checkout/security tests pass. Real
  provider/API, authenticated Admin-save and payment tests remain pending;
  production secrets are not installed in this local environment.

## Latest GA4 handoff — 24 October 2026

- Shopify Google & YouTube is connected to the Dawn Clothing GA4 property,
  measurement ID `G-HQN684QX76`. The old, separately supplied measurement ID
  is not used in the storefront.
- The GA4 tag is in the public branch of `app/AppShell.tsx`, not the root
  layout. A direct `/admin` visit returns before the tag renders. `next/script`
  loads it after hydration; the browser talks directly to Google.
- The owner reports GA4 data while clicking pages. This is owner-observed;
  a controlled production Realtime/network check after main promotion remains.
- Production Next.js build and 10 source-integrity tests pass. Scoped lint for
  the GA4 files and regression test passes. Full lint still reports one
  existing `ProductDetail.tsx` effect error unrelated to this branch, plus
  existing image warnings. Local build used the catalogue fallback because
  production secrets were not available locally.
- No Worker fetch, R2 access, Shopify inventory/catalogue read, cart or
  checkout logic was changed. Additional browser-side Google requests have
  an unmeasured performance cost; Chrome trace tooling was unavailable.
- Preserve all unrelated untracked local assets. Do not treat the historical
  September snapshot below as the current Git checkpoint.

**Exact next action after promotion:** verify the Git-connected Cloudflare
deployment and GA4 Realtime on home, shop and product pages while confirming
direct `/admin` remains untracked.

## Current delivery snapshot — 21 September 2026

- `main` and `origin/main` are at `98ae1a3` (`Fix floating bar text clipping`).
  The reviewed product-page work is merged; do not treat the old
  `test_review_rating` checkpoint below as the active release branch.
- Production commerce remains enabled. The normal Add to Bag flow remains the
  single inventory, bag-limit and checkout-validation path. The floating bar
  invokes that same path; it is presentation only.
- The floating bar is hidden whenever the BAG drawer is open, regardless of
  scroll position. Checkout and add-to-bag share the cart's global mutation
  lock, but only the `add` operation may display `ADDING...`; checkout does not
  add quantity.
- Custom Judge.me reviews are live without the Shopify widget. The Worker keeps
  the Judge.me private token server-side, sends it as `api_token` in review
  submission requests, and Judge.me processes submitted reviews asynchronously.
  Manual moderation remains on.
- Customer photos are stored in the `REVIEW_IMAGES` Cloudflare R2 binding and
  served through same-origin `/api/reviews/images/...` routes. Their public URL
  is then attached to the Judge.me review. No R2 public bucket URL is required.
- Review title is optional. Blank titles are submitted as blank and omitted
  from the storefront review card. Review media opens in a centered portal
  lightbox rather than at document top.
- Owner-confirmed operational status: ads running; Meta Pixel complete; Google
  Search Console complete; current SEO work complete. Treat future marketing
  changes as a new, scoped task.

**Exact next action:** start the next owner-approved refinement from `main`;
first run a read-only Git assessment and preserve untracked user assets.

## Resume in this order

1. Read this file.
2. Read `PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md` and
   `PROJECT_DAWN_MASTER_PROMPT.md`.
3. Read `docs/IMPLEMENTATION_CHECKLIST.md`,
   `docs/PROJECT_DAWN_PENDING_QA.txt` and `docs/PRODUCTION_ARCHITECTURE.md`.
4. Run `git status --short --branch` and verify HEAD/upstream/origin/main.
5. Continue only the final **Exact next action** at the end; earlier entries are
   historical milestones.

## Current live release — verified 5 September 2026

- Remote `main` and `codex/shopify-headless-migration` were promoted together;
  both contain the live commerce-configuration commit `b13db46`.
- Cloudflare Worker `dawn-clothing` active version is
  `b3f07983-8945-4d39-9870-7334630c7460`, built with OpenNext, compatibility
  date `2026-07-27` and `nodejs_compat`.
- The active version retains all required Shopify/Admin/Resend secrets plus
  Admin email bindings. No secret values were viewed or changed.
- Production `SHOPIFY_CART_ENABLED` and `SHOPIFY_CHECKOUT_ENABLED` are both
  explicitly `true`, source-controlled in `wrangler.jsonc` and confirmed on
  the active Worker.
- Live probes passed: `GET https://dawnclothing.in/api/cart` returned 200 with
  an empty cart, and a same-origin checkout request returned the expected 400
  “Your bag is empty” gate instead of the preview-disabled response.
- Existing Shopify product/collection membership, inventory, DAWN Admin
  content, customer data, BAG rules, checkout handoff and payment settings
  were not changed during promotion.

**Exact next action:** work on only one owner-approved post-launch refinement;
before any change, check the live store and preserve the release safeguards.

## Pending review-ratings branch — 20 September 2026

- Branch `test_review_rating` starts exactly at verified `origin/main`
  commit `669faad7e70fe5e22b4d8beb7a90c8eb5282b70f`.
- It adds a custom, responsive Judge.me-backed product review experience:
  rating badge, moderated submission form, breakdown, in-place sorting and
  pagination, review photos and an accessible centered photo lightbox.
- The review route uses the server-only `JUDGEME_PRIVATE_API_TOKEN`; it is
  declared as a required encrypted Worker secret and is never exposed to the
  browser, Git or this document.
- Judge.me Free is configured with manual moderation and email review requests.
  Do not enable its Shopify theme embed or review widget: this storefront is
  headless and renders its own review UI.
- No Shopify catalogue, inventory, checkout, payment, customer, order or DAWN
  Admin content setting was changed by the implementation.

**Exact next action:** push only the reviewed files on `test_review_rating`,
wait for its non-production Worker build, then run one approved review test.

## Non-negotiable operating rules

- Never use the Codex in-app browser for this project. Use Google Chrome.
- Do not reveal or paste private tokens, admin tokens, credentials, or payment
  data into chat, documentation, Git, screenshots, or command output.
- Do not deploy, push, merge, change DNS, run migrations, or configure payments
  without an explicit checkpoint and user approval.
- Preserve the existing storefront design, pages, responsive behaviour,
  animations, artwork, and source assets.
- Work one verified checklist step at a time and update this handoff after each
  completed milestone.
- At the end of every step, update the checklist, this handoff and
  `docs/PROGRESS_LOG.md`, then give the user a brief page/operation summary and
  one exact next action.

## Git checkpoint

- Repository: `prateekjoshi154/project-dawn`
- Current branch: `codex/shopify-headless-migration`
- Current branch tip is the source of truth; run `git log -1 --oneline` for
  its exact hash.
- Completed recovery commits include:

  - `1098f32` — `Migrate storefront foundation to Shopify headless architecture`
  - `93dc81a` — `Connect secure Shopify Storefront foundation`

- This branch is pushed to `origin/codex/shopify-headless-migration`.
- Verified after the 6 August implementation push: committed `HEAD` and its
  upstream both point to `b11e84f` (`Harden admin mutations and responsive
  banners`), with ahead/behind `0/0`.
- `origin/main` points to `ba4cfcc`; the test branch is 24 commits ahead and 0
  behind. Local `main` is older (`eb100c4`); never use it as the final merge
  base without fetching/verifying `origin/main` first.
- The automatic non-production build from this branch passed public and owner
  visual review.
- Reviewed runtime commit `849e01c` was promoted by a normal fast-forward to
  GitHub `main`; no force push or merge commit was used.
- Cloudflare automatically built and deployed that `main` commit to the active
  `dawn-clothing` Worker.
- `tmp/` is an existing untracked transferred preview folder. Do not delete,
  clean, add, or commit it without a separate review.
- The final 6 August handoff synchronization is expected to add one
  documentation-only commit above `b11e84f`. The worktree also contains
  pre-existing modified/untracked user files; a fresh task must run
  `git status --short`, preserve unrelated work and never bulk-stage it.

## Architecture checkpoint

- Next.js 16 + React 19 storefront and animations are preserved.
- Cloudflare Workers will host Next.js through OpenNext.
- Shopify is the commerce source of truth for products, variants, inventory,
  cart, checkout, payments, customers, and orders.
- Shopify also stores editable content through pages, menus, Files, and
  metaobjects.
- Shopify native admin handles commerce.
- The future DAWN `/admin` panel handles only approved content, sections, pages,
  navigation, preview, and publishing.
- The custom content panel is not required for the first release. The agreed
  first release is a browse-only soft launch with products visible and all
  order/cart/checkout actions disabled or clearly marked `Coming soon`.
- Cloudflare D1, Cloudflare Access/Zero Trust, ImageKit, and a separate custom
  commerce database are not part of the final architecture.
- The original master brief referred to Cloudflare Pages. Current Cloudflare
  guidance and the verified adapter require a Cloudflare Worker deployment for
  full-stack Next.js through OpenNext. The minimal Worker is only the Next.js
  runtime; it is not the retired custom D1/Access backend.

## Verified local baseline

- Portable Node.js and npm are available through `dawn.cmd`.
- `npm run build` passes.
- Source-integrity tests pass.
- Lint passes with no errors; the remaining image warnings are documented and
  intentional until Shopify CDN image handling is connected.
- OpenNext and Wrangler are installed and configured. The reviewed branch
  passed the OpenNext build, Wrangler dry-run and startup checks.
- A typed, server-first Shopify Storefront API client is implemented.
- `npm run shopify:verify` passes against the live store without printing
  credentials.
- `lib/storefront-catalog.server.ts` now merges active Shopify catalogue data
  into the existing `Product` presentation model. Shopify supplies live title,
  price, media, option values, SEO, product/variant IDs and availability;
  DAWN-specific presentation fields and unpublished prototypes retain their
  local fallback values.
- Stable local URLs and cart IDs are preserved during this read-only phase.
  New active Shopify products without a local prototype receive a safe generic
  presentation rather than requiring an immediate code change.
- Homepage, shop/category pages, root commerce shell and product routes now use
  this resilient server-side catalogue. The Shopify query is cached for five
  minutes and falls back locally if Shopify is temporarily unavailable.
- The prototype cart has been removed from the browse-only release. Product
  cards and product pages show `ORDERS OPENING SOON`, the bag opens an
  explanatory preview panel, and `/api/checkout` fails closed with HTTP 503.
  This describes the currently deployed browse-only production baseline. The
  Shopify Cart API and hosted-checkout implementation is now complete and
  tested on `codex/shopify-headless-migration`; its production promotion is a
  separate owner-selectable roadmap topic.
- The standard local development server is running in a hidden background
  process. A direct request to
  `http://localhost:3000/products/cycle-at-dawn-oversized-tee` returned HTTP
  200 and the rendered HTML contains Shopify CDN media, the Cycle title and
  ₹1,699 price.
- The owner visually reviewed the Shopify-backed Cycle product page in Google
  Chrome and confirmed it looks correct. The preserved page layout, gallery,
  image framing, price, sizes and animations passed this first visual gate.
- During the final visual gate, the owner found that client-side navigation to
  a product opened partway down the page. The cause was the first gallery
  thumbnail calling `scrollIntoView()` on mount. `ProductDetail` now scrolls
  only the horizontal thumbnail container, so it cannot move the document
  vertically. The owner confirmed this correction on desktop.
- The first forced mobile-width visual check exposed a clipped Afterlight
  headline and horizontal page scrollbar. The Afterlight grid now uses a
  shrinkable track, its copy has explicit width constraints, its mobile title
  scales to fit, and the long sticky-story headline also scales safely.
  Intentional marquees and off-canvas drawers are clipped at the document
  root. A 390px Chrome geometry audit now reports equal viewport, client and
  document widths, with the Afterlight title fitting its 354px content column.
  The owner completed the final desktop and mobile Google Chrome review and
  approved the browse-only storefront.

## Shopify checkpoint

- Shopify store owner access is confirmed.
- A paid Shopify plan has been purchased.
- The official Headless sales channel is installed.
- The headless storefront is named **Dawn Website**.
- Store domain: `18f0ev-51.myshopify.com`.
- The public and private Storefront tokens are configured in ignored local
  environment storage. Their values are not documented or committed.
- The authenticated Storefront API probe succeeds.
- The Shopify catalogue contains all five current T-shirt prototypes:
  **Cycle at Dawn Tee**, **Metro Pulse Tee**, **Night Transit Tee**,
  **Skyline Anime Tee**, and **Local Frequency Tee**.
- Shopify Admin's Products overview initially confirmed all five as Drafts,
  each with six variants, zero inventory, category `T-Shirts`, product type
  `Oversized T-shirt`, vendor `DAWN`, and zero publishing channels.
- The owner activated all five products for the Headless preview. The
  Storefront API now returns all five products and 30 variants, all
  unavailable for sale at zero stock.
- The owner corrected the two price mismatches and removed the exact duplicate
  media sets. The safe Storefront verifier now passes its fail-closed catalogue
  gate with five products, 30 variants, exactly five images per product,
  approved INR prices and zero-stock unavailability.
- The current repository assets are design prototypes. Colours and final
  artwork are still being developed, and there is no confirmed sellable
  inventory yet.
- The owner has specified `230 GSM` for the current T-shirt direction. All
  active homepage, Studio, catalogue, product-detail, alt-text and test
  references now use 230 GSM.
- A new 2253 x 1024 `tee-230-gsm-size-guide.webp` preserves the original size
  table and XXL label while changing only the GSM heading. The original
  unreferenced 240 GSM asset remains preserved locally.
- The owner visually approved the final 230 GSM guide in Google Chrome.
- The confirmed T-shirt size run is `XS`, `S`, `M`, `L`, `XL`, `XXL`. The
  earlier `XLL` entry was a typo.
- The launch catalogue deliberately uses no manually assigned SKUs. Shopify's
  automatic Product IDs and Variant IDs are the machine identifiers used by
  the Storefront API, cart, checkout, orders and inventory relationships.
- `DAWN-{STYLE}-{COLOUR}-{SIZE}` remains only a reserved future SKU format.
  Standard Black would use `BLK`, but no SKU should be entered unless a future
  warehouse, fulfilment, accounting, labelling or integration requirement
  justifies the extra maintenance.
- Each product has one standard Shopify garment-colour entry: Cycle at Dawn
  `Black`, Metro Pulse `Beige`, Night Transit `Blue`, Skyline Anime `Gray`,
  and Local Frequency `Red`. Additional physical colourways can be added later
  through normal Shopify product editing.
- Do not substitute barcodes or metafields for SKUs. Barcodes are for genuine
  GTIN/UPC/EAN values; metafields store additional content.
- Shopify Admin's native bulk editor does not depend on the Headless
  Storefront API `bulk operations` permissions. Those permissions remain
  disabled.
- The owner approved creating all five current T-shirt prototypes as Drafts
  for integration testing. The Grid Hoodie remains excluded.
- The files under `imports/shopify/` are retained only as reviewed recovery
  artifacts. They contain the earlier optional SKU proposal and are not the
  current product-creation workflow.
- An initial upload reached Shopify's preview only. The preview described the
  30 variant rows as approximately 30 products, so the import was cancelled;
  no Shopify product was created.
- A later one-product CSV preview described six variant rows as approximately
  six products, so it was also cancelled. Product creation now uses the normal
  Shopify Admin product form.
- Cycle at Dawn is saved with handle `cycle-at-dawn-tee`, title and description,
  five ordered media assets, the T-shirt category, product type
  `Oversized T-shirt`, vendor `DAWN`, ₹1,699 price, Black colour and six sizes
  (`XS` through `XXL`), with zero inventory and blank SKUs.
- Its SEO title is `Cycle at Dawn Oversized T-Shirt - 230 GSM | DAWN`; its
  141-character meta description records the 230 GSM oversized unisex Black
  T-shirt and original front-and-back street-photography artwork.
- All Online Store, Point of Sale, Dawn Website/Headless and Agentic publishing
  assignments were turned off before the Draft was saved.
- Before activation, a read-only Google Chrome audit reconfirmed Cycle at
  Dawn's Draft/unpublished state, title, description, five-item media order,
  vendor, product type, Black connected Color entry, six sizes, ₹1,699 price,
  zero availability, automatic handle and reviewed SEO.
- Its optional category suggestions and custom product metafields remain blank.
  They are not required for the first Storefront API, cart or checkout test and
  can be completed in a later consolidated metadata pass.
- A `Home page` collection association is visible in Shopify Admin. It was not
  changed during the audit. It does not publish a Draft or expose it through
  another channel; collections will be reviewed intentionally before launch.
- With explicit owner approval, Cycle at Dawn was changed from Draft to Active
  and assigned only to Dawn Website/Headless. Online Store, Point of Sale and
  Agentic remain off. Shopify Admin's overview confirms Active, one channel,
  six variants and zero inventory.
- The safe read-only Storefront verifier returns exactly one product:
  `cycle-at-dawn-tee`, with six variants, five images and
  `availableForSale: false`. It did not print tokens or change Shopify data.
- The other four products were created from the verified Cycle at Dawn
  structure with product-specific titles, descriptions, prices, media,
  standard garment colours and SEO. Each was saved as a Draft with no
  publishing channels.
- Shopify rejected the first attempted Metro Pulse save because the copied
  `Black` option was manually renamed while still linked to the standard Color
  category metafield. The safe workflow is to select the replacement standard
  colour entry through the connected Color option; never rename a linked
  option value as plain text. The corrected `Beige` entry saved successfully.
- Numbered five-file upload folders now exist under
  `work/shopify-upload/` for all five T-shirts.
- `docs/SHOPIFY_CATALOGUE_ENTRY_GUIDE.md` records every remaining title,
  description, price, standard garment colour, SEO value, expected handle and
  upload folder.
- Draft products will not appear in Storefront API queries. Only after media
  and first-product verification should approved preview products become
  Active and be published to Headless only for Cloudflare testing.
- `230 GSM` is fabric density and does not replace the still-pending packed
  shipping weight.
- The store name is now **DAWN**.
- India is active; INR, metric units and an India-compatible time zone are
  configured.
- One active India inventory location exists.
- The existing address was not printed or changed. Its legal/business details
  still require owner confirmation before payment and tax setup.
- Storefront permissions were saved and manually verified:

  - Enabled: product listings, product inventory, content, read checkout, write
    checkout, and metaobjects.
  - Disabled: product tags, pickup locations, customer read/write/tags, selling
    plans, bulk read/write, bundles, and Shop Pay instalment pricing.

Customer accounts are optional for the first release. If added later, use
Shopify's Customer Account API rather than the legacy Storefront customer
permissions.

## Secret/configuration status

- `.env.local` is ignored by Git.
- It contains the previously configured allowed-admin-email setting, the
  Shopify store domain, and the public/private Storefront tokens.
- No Shopify Admin API token is configured.
- Never copy environment values into this handoff. Record only whether each
  variable is configured.
- `scripts/configure-shopify-local.ps1` safely updates Shopify values from the
  clipboard without printing them and clears copied tokens afterward.

## Credential and environment audit

Last verified: 28 July 2026 (IST)

- The public Storefront token passes a separate read-only Shopify query.
- The private Storefront token passes a separate read-only Shopify query.
- Neither token value was printed, documented, staged, or committed.
- `.env.local`, `.dev.vars`, and their environment-specific variants are
  ignored. Git currently tracks zero secret environment files.
- `SHOPIFY_ADMIN_API_TOKEN` is not configured because no Admin API operation
  has been implemented yet.
- `ADMIN_SESSION_SECRET` is not configured because the custom content-panel
  authentication has not been implemented yet.
- Wrangler is authenticated through an encrypted OAuth credential protected by
  Windows Credential Manager. No `CLOUDFLARE_API_TOKEN`, API key, or account ID
  is stored in the project environment.
- The existing `dawn-clothing` Worker now exists and serves the reviewed
  browse-only build at its `workers.dev` hostname. The retired
  `dawn-clothing-staging` Worker does not exist.
- The Cloudflare account currently has zero Pages projects. Therefore there are
  no Pages variables or deployments to reconcile.
- `wrangler.jsonc` declares `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` as a required
  production secret. A read-only Wrangler check confirms that secret name is
  present on the remote Worker; its value was never displayed.

## Cloudflare Worker and Git-build checkpoint

- Existing Worker: `dawn-clothing`.
- The current `workers.dev` deployment returns HTTP 200 for the homepage and a
  Shopify-backed product page. `/api/checkout` returns the intended HTTP 503
  browse-only safeguard.
- No custom domain, route, DNS record, D1 database, Pages project, payment
  setting or Cloudflare Access policy was created or changed.
- A transferred local `.wrangler/deploy/config.json` still referenced the
  retired backend and redirected Wrangler incorrectly. It was moved intact to
  Windows temporary storage, not deleted. Current deployments use the tracked
  root `wrangler.jsonc`.
- The Cloudflare GitHub app is authorized only for
  `prateekjoshi154/project-dawn`.
- The existing Worker is connected to that repository through Workers Builds.
- Production branch: `main`.
- Non-production branch builds: enabled.
- Root directory: `/`.
- Build command: `npm run build:cloudflare`.
- Production deploy command: `npm run deploy:cloudflare`.
- Non-production deploy command: `npm run upload:cloudflare`. This uploads a
  testable Worker version without replacing the active production deployment.
- Build variables contain the public site URL, Shopify store domain and
  Storefront API version `2026-07`. The private Storefront token is encrypted.
- The first automatic non-production build completed successfully and exposed
  a branch preview for owner review.
- After owner approval, the normal fast-forward to `main` created the first
  Git-triggered production version and deployed it to 100% of traffic.
- The later documentation synchronization also completed through the same
  Git-to-Cloudflare automation. Cloudflare version/deployment UUIDs are
  transient audit records; use `wrangler deployments list` to identify the
  active deployment rather than treating a recorded UUID as permanent.
- Public smoke checks pass for the homepage and Cycle product route. Checkout
  correctly remains closed with HTTP 503.
- At that deployment checkpoint, the custom domain and DNS had not yet
  changed; the later domain checkpoint below supersedes this historical
  state.

## Hostinger DNS and DMARC checkpoint

- The owner exported the complete Hostinger BIND zone file for
  `dawnclothing.in`.
- The export contains 12 records: one Hostinger SOA, two Hostinger apex NS
  records and nine transferable website/Zoho records.
- The nine transferable records are one apex A, three Zoho MX, two apex TXT
  records for SPF and Zoho verification, one DMARC TXT, one `www` CNAME and
  one Zoho DKIM TXT.
- Authoritative public DNS answer counts match the export for all transferable
  record names.
- No parent DS record is published, so DNSSEC is not currently active at the
  registry. No AAAA or CAA record appears in the export.
- The owner confirmed `dmarc@dawnclothing.in` is a valid Zoho alias,
  regenerated DMARC in Zoho and replaced the existing Hostinger `_dmarc`
  record.
- The refreshed Hostinger export and authoritative public DNS both show one
  corrected DMARC record, retain the safe `p=none` policy and no longer contain
  the `dawnclothin.in` typo.
- A value-safe comparison found no unrelated transferable-record change.
- `docs/DNS_MIGRATION_PLAN.md` records the exact handling and cutover order.
- The ignored nine-record Cloudflare BIND import file has been updated to the
  corrected live DMARC value. It matches all nine transferable records in the
  refreshed export and contains no Hostinger SOA/NS records.
- `dawnclothing.in` has been added to Cloudflare as the active primary zone.
- Cloudflare accepted all nine transferable records. Their types, names,
  record counts and MX priorities match the reviewed import. The obsolete
  apex A record and the original `www` CNAME were initially kept DNS-only for
  the cutover; the apex is now attached to the Worker and `www` is proxied for
  the permanent redirect.
- Cloudflare assigned `melinda.ns.cloudflare.com` and
  `michael.ns.cloudflare.com`.
- The owner replaced the Hostinger nameservers with the two assigned
  Cloudflare nameservers. Hostinger correctly reports that DNS is now managed
  by another provider.
- Cloudflare now reports that the domain is active and protected.
- Read-only checks through Cloudflare's `1.1.1.1` and Google's `8.8.8.8`
  resolvers both return the assigned Cloudflare nameservers, three Zoho MX
  records at priorities 10/20/50, SPF, DMARC and Zoho DKIM.
- The first apex Custom Domain attempt was stopped safely when Cloudflare
  reported a conflict with the obsolete A record. Only the old apex website
  record pointing to `2.57.91.91` was removed; no Zoho record changed.
- The latest Cloudflare Domains screen confirms `dawnclothing.in` is attached
  to the Production environment of the existing `dawn-clothing` Worker.
- Public apex DNS resolves to Cloudflare edge addresses.
- The owner verified in Chrome that apex HTTPS loads without a certificate
  warning and all reviewed storefront pages and product routes work normally.
- The `www` CNAME is proxied and the permanent `www`-to-apex redirect is
  active.
- A read-only live check on 29 July 2026 verified that
  `https://www.dawnclothing.in/products/cycle-at-dawn-tee?source=redirect-check`
  returns HTTP `301` with
  `Location: https://dawnclothing.in/products/cycle-at-dawn-tee?source=redirect-check`.
  The product path and query string are preserved.
- All Zoho MX and TXT records remain DNS-only and unchanged.
- The browse-only production-domain, DNS and canonicalization gate is
  complete. Public checkout remains intentionally disabled.
- No Shopify, payment, secret, application-code, Git, build or deploy setting
  changed in this domain-mapping step.

Future Cloudflare configuration classification:

- Public/plain configuration: site URL, Shopify store domain, Storefront API
  version, and the public Storefront token.
- Encrypted secrets: private Storefront token, future Shopify Admin API token,
  and future content-panel session secret.
- Server-only access configuration: allowed admin emails.

## Roadmap and timing checkpoint

| Phase | Estimate | Status |
| --- | ---: | --- |
| Phase 1 — Browse-only soft launch and infrastructure | Complete | Complete |
| Phase 2A — Pre-inventory commerce build and testing | Final release step only | Implementation and QA complete; `/cart` production promotion pending |
| Phase 2B — Legal and store operations | Website release verification | Shopify configuration and matching policy/contact implementation complete; courier/return operations deferred to launch |
| Phase 2C — Real-payment setup | External provider dependent | Razorpay Video KYC submitted; approval pending |
| Phase 3A — Pre-launch hardening and custom content admin | 3–4 focused days | Content-admin v1 deployed; storefront regression passed; stable-alias login, model bootstrap and admin QA next |
| Official-launch gate — Vendor and commerce finalization | 1–2 focused days plus external KYC time | Waiting for vendor and final catalogue |

- Phase 2A Cart API, persistent BAG UX, hosted checkout, loading/unavailable/
  failure states and controlled stock-race QA are complete on the preview
  branch. Only the approved production promotion of the `/cart` compatibility
  behavior remains.
- Controlled checkout testing uses Shopify test mode and a small temporary QA
  quantity only after cart preview QA. Temporary quantities are reset to zero
  afterward, and overselling remains disabled.
- Phase 3A delivers the content-only custom admin, desktop and mobile
  refinement, accessibility, reduced motion, performance, SEO templates,
  product structured data and analytics validation.
- The official-launch gate replaces provisional artwork, colours and data with
  the finalized vendor catalogue; configures real stock, weights, shipping,
  taxes, policies, payments/KYC, Zoho notifications; and repeats cross-device
  checkout tests before one small real payment and refund.
- The production domain and Zoho DNS preservation are already complete and are
  no longer remaining launch work.
- Payment-provider approval, vendor information and professional GST/legal
  confirmation may add external calendar delay.

## Final Phase 1 local release gate

- Final `npm test` passes: the optimized Next.js production build, TypeScript
  and all four source-integrity tests complete successfully.
- Full lint completes with zero errors. Fourteen existing `<img>` optimization
  warnings remain as a later performance task; they do not block this
  browse-only preview.
- The live read-only Shopify verifier passes with five connected products,
  30 variants, five images per product, approved pricing and no available
  inventory.
- The local storefront was restarted from a clean generated cache and returns
  HTTP 200.
- A value-safe scanner checked all 97 tracked files and found no GitHub,
  Shopify, AWS, JWT-like, private-key, or non-placeholder secret assignments.
- `.env.local` is ignored and untracked. The only tracked environment filename
  is the safe placeholder file `.env.example`.
- Nothing is staged. `tmp/` remains untracked, is not present in Git's tracked
  file list, and was not touched.
- The reviewed runtime commit is on GitHub `main` and Cloudflare has verified
  its automatic production deployment. The recovery branch remains pushed and
  tracked as a separate recovery checkpoint.
- Generated `.next` validation caches were preserved outside the repository in
  Windows temporary storage so they cannot be mistaken for source or interfere
  with TypeScript.

## Failsafe handoff — exact resume point

- Phase 1 is complete and browse-only production remains live.
- Phase 2 Cart API operations, persistent cart UX, Shopify hosted-checkout
  handoff, one successful bogus-gateway order and the automatic free-shipping
  test are complete.
- `shop.dawnclothing.in` is connected, globally live, TLS-enabled, targeted to
  Online Store and set as its Primary domain.
- All 30 provisional catalogue variants are back to zero stock. Inventory
  tracking remains enabled and overselling remains disabled.
- Phase 2 return-flow configuration is complete. Shopify's
  official Hydrogen Redirect Theme has been uploaded and configured with
  `dawnclothing.in`; its preview successfully redirected to the custom DAWN
  storefront. The owner has now published it; Horizon remains in the theme
  library for rollback.
- Native **Buy again** is disabled because it targeted the unsupported `/cart`
  route. No storefront source-code or deployment change was required.
- From customer account order `#1001`, the DAWN logo successfully returns to
  `https://dawnclothing.in/?country=IN`. Native **Buy again** remains disabled.
- Test order `#1001` has been canceled with inventory restocking enabled. Its
  six committed units were released and every T-shirt variant returned to
  Available `10`. The test order has not been deleted.
- The owner then bulk-set **DAWN Fulfilment — On hand** to `0` for all 30
  provisional variants. Shopify automatically changed Available to `0`; the
  temporary QA inventory cleanup is complete.
- DAWN intends to offer replacement/exchange only after delivery. Native
  Shopify self-service cannot be limited to exchange-only requests, so it
  remains off for now; support will review requests and create exchanges in
  Admin. Pre-dispatch cancellation is allowed without a fee at launch; it is
  unavailable after dispatch.

## Exact next action

Markets, Taxes and duties, Checkout, Customer accounts, Shipping and delivery,
and Locations have now passed the current Shopify-admin review. India is the
sole active market. **Self-serve returns and cancellations** and **Buy again**
are off. Store credit remains on; it creates no balance automatically and can
be used only after DAWN deliberately issues credit. The General shipping
profile covers all products through the sole active `DAWN Fulfilment`
Gurugram location. The custom 3–5-business-day checkout estimate remains in
place; Shopify's separate estimated-date feature, carrier accounts, local
delivery and pickup remain off. No further change is needed in these settings.

The non-blocked Shopify-admin portion of Phase 2B is complete. The seven
canonical topics remain:

1. **Phase 2A:** promote and smoke-test the verified `/cart` compatibility fix.
2. **Phase 2C:** complete Razorpay integration and controlled payment/refund QA.
3. **Phase 2B:** finalize legal/GST/vendor/courier inputs and publish policies.
4. **Phase 3A:** build the secure content-only admin and Shopify content model.
5. **Phase 3A:** finish responsive UX, accessibility, performance, SEO and
   analytics/tracking.
6. **Launch gate:** replace provisional data with the final catalogue,
   inventory and operational configuration.
7. **Launch gate:** run final end-to-end QA, promote the approved release and
   enable checkout/marketing only after every gate passes.

The owner selected this execution order on 3 August 2026:

1. Start topic `4`, **Phase 3A secure content platform**, now. Wait for the
   owner's admin-panel requirements before implementation.
2. Continue topic `5`, **Phase 3A storefront quality and measurement**, as the
   next non-blocked hardening stream.
3. Defer topic `3` Phase 2B and topic `2` Phase 2C until GST and Razorpay are
   ready.
4. During the official-launch gate, complete topic `6` final catalogue and
   operations, then combine topic `1` production promotion with topic `7`
   final real-payment/end-to-end QA and release.

**Exact next action:** deploy the admin immutable-preview/login hardening to the
test branch, close old version-prefixed tabs, sign in through the stable branch
alias and run **Create or verify models** once. Do not activate live payments,
publish placeholder-bearing policies or promote
production without explicit approval.

The concise partner summary is `docs/PARTNER_CHECKLIST.md`, with its verified
one-page PDF at `output/pdf/project-dawn-partner-checklist.pdf`.

Approved Git/release flow: keep `main` frozen and do all Phase 3A, Razorpay
supported test/dummy flows and final pre-launch regression work on
`codex/shopify-headless-migration`. Push focused commits to that branch and use
its Cloudflare preview. After every dependency and the final catalogue/
operations gate is complete, freeze one exact verified commit and fast-forward/
merge it into `main` once. Verify production first with commerce flags off,
then enable both `SHOPIFY_CART_ENABLED` and `SHOPIFY_CHECKOUT_ENABLED` for the
controlled low-value live order/refund. Any failure turns the flags back off;
the fix returns to the test branch. Do not develop a separate implementation
history on `main`.

The Notifications pass is complete: sender-domain authentication, staff
settings and all five test emails passed. The sample `#9999` View order link
correctly reached Shopify's missing-checkout page because the sample order does
not exist; Visit our store returned to `dawnclothing.in`. View order and Track
with Shop remain final real-order checks. Fulfillment request notification and
Webhooks remain unchanged.

For the current preview/testing stage, only the public `DAWN CLOTHING` brand,
`dawncares@dawnclothing.in`, the two confirmed customer-care numbers and
Monday–Friday 10:00 AM–5:00 PM IST support hours are needed. Do not publish a
GSTIN or return address that does not yet exist, and do not publish the policy
drafts while pre-live placeholders remain. Razorpay's `Unregistered` category
is a KYC/onboarding classification, not a consumer-disclosure or GST exemption.

Checkout contact configuration now requires an email address and separately
requires the shipping-address phone number for delivery operations. Customer
sign-in remains optional.

Commerce testing originates from the Cloudflare non-production preview built
from `codex/shopify-headless-migration`; the branded `shop.dawnclothing.in`
checkout is Shopify-hosted and shared. No preview code has been promoted to
`main` in this phase.

Bogus Gateway input `2` produced Shopify's recoverable payment-processing
error. The Orders badge remained at one order, and the displayed inventory
commitments correspond to successful test order `#1001`.

Bogus Gateway input `3` produced the same safe recoverable customer-facing
message. A distinct error sentence is not required. Shopify Admin confirmed
that `#1001` remains the only order and no `#1002` was created; the negative
payment gate is complete.

Returning to the Cloudflare branch preview confirmed the same browser's DAWN
bag retained both Local Frequency lines and their prior quantities after both
failed payment attempts. Cart persistence across checkout failure passed.

Increasing Local Frequency size S from quantity 1 to 2 updated both the line
quantity and bag subtotal correctly.

Decreasing the line restored the quantity and subtotal correctly. Removing a
line and adding different products also worked on the branch preview.

Removing all remaining lines produced the correct empty-bag message, zero item
count and unavailable checkout action.

The grouped final cart pass also passed: non-default size add,
different-product quick add, refresh persistence, network failure and retry.
Chrome Offline mode produced `net::ERR_INTERNET_DISCONNECTED`; the quantity
remained unchanged. Restoring **No throttling** and retrying succeeded and
cleared the error. Cart resilience is complete.

The subsequent zero-stock preview probe found a stale-availability edge case.
The catalogue query still cached `availableForSale` for five minutes, allowing
a stale add attempt. Shopify returned its out-of-stock warning and quantity-`0`
lines, but the app ignored the warning, rendered those ghost lines and enabled
checkout based only on line-array length.

The local branch now uses uncached catalogue availability, handles Shopify
`MERCHANDISE_OUT_OF_STOCK`, `MERCHANDISE_NOT_ENOUGH_STOCK` and buyer-location
warnings, filters zero-quantity lines, and blocks checkout for empty or
unavailable carts in the UI and API. A new `/cart` compatibility route redirects
to the DAWN homepage and automatically opens the BAG drawer, covering Shopify
checkout **Return to store/cart** links without a 404. `npm run build` passed;
five source tests passed; full lint completed with zero errors and 16
pre-existing image/Hook warnings. Commit `c8be7fa` was pushed to
`codex/shopify-headless-migration`, and Cloudflare created non-production
version `7a612dee-3a00-4e60-97ae-16769a846e51`. The new preview homepage
returns HTTP 200 and `/cart` redirects with HTTP 307 to `/?bag=open`.
Production `main` and production traffic remain unchanged.

The first retest on that preview passed normal stock/checkout, the stale-stock
checkout API gate and `/cart` return compatibility. It also exposed five UI
follow-ups: no feedback at the cart stock ceiling, stale product availability
after checkout/back, active-looking controls on unavailable lines, text REMOVE
controls and a failed-add message that could remain over an empty BAG.

The local follow-up adds a no-store live-availability endpoint and refreshes it
on initial load, page return, tab resume and cart/checkout 409 responses.
Product cards and details use that live state. Unavailable BAG lines are greyed
and their quantity controls are locked; only a per-size trash icon remains.
Clicking `+` at the stock ceiling now shows a clear message. Operation errors
expire after six seconds and successful mutations clear them immediately.
Production build and all five source tests pass; ESLint has zero errors and 15
existing image warnings. Commit `595667b` was pushed to
`codex/shopify-headless-migration`; Cloudflare created non-production version
`23800ebe-9156-463d-85b1-3bb7f17373ae`. Its homepage and availability endpoint
return HTTP 200 and `/cart` redirects with HTTP 307 to `/?bag=open`. Production
traffic remains unchanged.

The final quick-add refinement keeps M preferred, selects another stocked size
when M is already maxed in the customer's BAG, and shows **MAXIMUM IN BAG** on
the selected product-detail size. Listing cards show **MAXIMUM IN BAG** only
when every stocked size is maxed; a truly sold-out product remains **CURRENTLY
UNAVAILABLE**. Commit `c65adef` was pushed and Cloudflare version
`35a78afb-b05d-4fbe-8213-44fc067f555b` returns HTTP 200 for both the homepage
and availability endpoint. Production remains unchanged.

The subsequent manual pass found a stale-cart recovery defect: after a BAG
line became unavailable and inventory was restored, that old line could cause
later valid adds and checkout attempts to receive Shopify's availability
warning, even for a different newly stocked product. The fix now removes stale
unavailable lines before new add/update mutations and batches cleanup during
deletion. Shopify availability warnings are accepted only for the explicit
removal recovery action; normal create/add/update availability safeguards stay
active. A CSS caret guard hides the browser's site-wide browsing caret while
retaining normal input, textarea and editable-field carets.

Production build, TypeScript, five source tests and lint passed; lint reports
only 15 existing image warnings. Commit `1df3663` was pushed to
`codex/shopify-headless-migration`. Cloudflare non-production version
`af95c88e-f92f-43b6-a19e-e69737d7c055` and branch preview alias
`https://codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev`
are live. The homepage, availability API and cart API return HTTP 200; `/cart`
returns HTTP 307 to `/?bag=open`. Production remains unchanged. The exact next
action is the restored-stock/different-product add and checkout retest on this
preview, followed by the hosted-checkout inventory race with Bogus Gateway
input `1`.

The owner subsequently completed that focused preview retest: stale-line recovery after an
inventory restore, adding a different stocked product, clean checkout access
and the site-wide caret fix all passed. The Shopify-hosted checkout inventory
race, Orders/inventory verification and reset of all controlled QA inventory
to zero were then also completed.

The hosted-checkout inventory race also passed functionally. With the checkout
already open, the controlled Night Transit L variant was set to zero and Bogus
Gateway input `1` was submitted. Shopify displayed its **Out of stock** gate
and stated that the unavailable line would be removed from the cart. Returning
to the DAWN preview then showed an empty BAG because Shopify had already
removed that line from the shared cart; this is correct behavior, not a BAG
defect.

Shopify's **Return to store** button still opened
`https://dawnclothing.in/cart`, where the older production build returned 404.
The `/cart` compatibility redirect is already implemented and verified on
`codex/shopify-headless-migration`, but it has not been promoted to production;
the Redirect Theme should continue targeting `dawnclothing.in`. Final Admin
order/inventory confirmation and QA cleanup have since passed. Production was
not changed; only the reviewed `/cart` production promotion remains.

The owner previously chose Phase 2C real-payment setup, followed by Phase 2B
store operations and Phase 3A; that ordering is now superseded by the current
seven-topic owner-selection checkpoint. Razorpay onboarding may
require the legal identity, address, bank and KYC details that otherwise belong
to Phase 2B, so only those mandatory inputs will be completed early. The target
Shopify integration is Razorpay's current **All-in-one Razorpay Payment
Gateway**, not the card-only Razorpay Direct/Cards Onsite option. Bogus Gateway
testing is complete and it must be deactivated before live payment acceptance.

The Razorpay merchant was created under the DAWN admin email using the intended
proprietor's matching legal name, PAN, address and settlement bank details. The
supported unregistered-business onboarding and Video KYC are complete; Razorpay
approval is pending. No Razorpay provider has been connected to Shopify yet.

GST registration will use the same proprietor and PAN. After the certificate
is issued, add it to this existing MID and ask Razorpay Support to change the
entity type from unregistered individual to registered sole proprietorship.
Creating a second MID is only a fallback if Razorpay explicitly requires it.
During provider review, proceed with Phase 2B shipping, policy-draft and Zoho
notification work, then Phase 3A preview-only hardening. Do not activate a live
provider or deactivate Bogus Gateway until the controlled provider checkpoint.

The sole default Shopify fulfilment location `DAWN Fulfilment` now uses the
vendor's Gurugram dispatch address, matching where inventory will physically be
stored, packed and shipped. Shipping is enabled; physical-store visibility,
local delivery and pickup are disabled. The proprietor's Udaipur legal/KYC
address was not changed. The General profile was reconfirmed after the update:
Domestic India still offers `Dawn Delivery` at ₹99 with a 3–5 business-day
estimate. The international zone is inactive. Phase 2B shipping configuration
is complete for the current launch plan.

Phase 2B policy inputs now confirmed are customer care at
`dawncares@dawnclothing.in` (already created in Zoho), replacement requests
within seven calendar days after delivery, no customer cancellation after
dispatch, and replacement/exchange as the primary post-delivery remedy. A
refund remains available when an eligible replacement/exchange cannot be
supplied and wherever applicable law requires one. The requested ₹49
pre-dispatch cancellation deduction cannot be drafted as a one-sided fee:
Consumer Protection (E-Commerce) Rules, 2020 require a similar charge to be
borne by the e-commerce entity when it cancels a confirmed order unilaterally.
The owner therefore removed the fee from the launch policy and may revisit it
later only with compliant reciprocal treatment and review.

The owner approved the recommended launch defaults: no pre-dispatch
cancellation fee; the customer pays tracked reverse shipping for a voluntary
size exchange; DAWN provides one replacement shipment within India; and DAWN
bears the reasonable pre-approved return cost for a wrong, damaged or
defective item. The full internal Shopify-ready policy pack is now drafted in
`docs/SHOPIFY_POLICY_DRAFTS.md`, covering return/replacement/exchange/refund,
cancellation, shipping, privacy, terms, contact/grievance redressal and legal
notice. It is not published and contains clearly marked legal, contact, return-
address and GST placeholders. Because the active Shopify theme redirects to
the headless storefront, matching policy/contact routes must be added to
`dawnclothing.in` before customer-facing policy links are activated.

Official-source review on 2 August 2026 confirmed that Razorpay's
`Unregistered` merchant category does not remove Consumer Protection
(E-Commerce) Rule 4 duties. The legal e-commerce-entity name, principal
geographic address and Grievance Officer name/designation/contact must be
displayed on the platform before live commerce; the operator and officer may
be shown once in a clear Contact/Legal Notice rather than repeated in every
policy. For a sole proprietorship, Government sources distinguish the
proprietor's legal name from the DAWN CLOTHING trade name. GSTIN is not inserted
before issuance, but official GST material identifies inter-State taxable
supplies as a compulsory-registration trigger; the Gurugram fulfilment and
pan-India plan therefore require professional GST confirmation before launch.

## Phase 3A test-branch deployment checkpoint — 3 August 2026

The approved storefront cleanup and content-admin v1 were committed as
`a1d7557` and pushed to `codex/shopify-headless-migration`. Cloudflare created
non-production version `780e0c39-360a-49ad-af62-1704bae2b29c`; the branch alias
serves the new build. Production `main` and production traffic remain unchanged.

Storefront changes are deliberately narrow: the retired local Grid Hoodie was
removed; a successful Shopify catalogue is now authoritative; and a product
whose live variants are all unavailable receives a subtle grey treatment only
on listing cards. The card remains clickable and the product page is unchanged.
The existing live availability endpoint, M-first/next-stocked quick add, BAG
limits, stale-line recovery and checkout gates were not modified.

The content-only `/admin` implementation now includes allowlisted signed
sessions, owner/editor/viewer roles, secure cookies, CSRF/origin enforcement,
login throttling and private response headers. Content images upload to Shopify
Files/CDN; Home, Studio and Afterlight records use approved publishable
metaobjects; revisions use private metaobjects; product-card selection writes
only `dawn.card_image`; pages use Shopify Pages; and navigation uses the
`dawn-main-menu` menu. Draft storefront preview, duplicate/hide/restore and
rollback are present. The admin module has no product, variant, price,
inventory, order, customer, fulfilment or payment mutations.

Normal storefront content/menu/page reads are cached with repository fallbacks.
Generic `/collections/[handle]` routes resolve Shopify collections for Polos,
DAWN Original and DAWN Street once those collections are assigned in Shopify.
Generic `/pages/[handle]` routes render safe text from Shopify pages.

Local verification passed: production `next build`, five source safeguards and
ESLint with zero errors (image-element warnings only). Deployed smoke checks
passed: homepage HTTP 200 with Grid Hoodie absent, availability HTTP 200 with
`Cache-Control: no-store`, `/cart` HTTP 307 to `/?bag=open`, and `/admin/login`
HTTP 200 with the expected fail-closed configuration notice. External Admin API
operations were intentionally not run because the server-only token, admin
session/password secrets, scopes and content definitions are not yet configured.
Setup and QA are documented in `docs/ADMIN_CONTENT_PLATFORM.md`.

Exact next action: the owner tests the all-sizes-zero grey state plus the prior
availability, M-size fallback, maximum-in-BAG, product page, BAG and checkout
scenarios on the branch preview. After the owner confirms storefront QA, provide
the complete admin configuration and test sequence. Keep `main` frozen.

## Product-card visibility regression fix — 3 August 2026

Owner preview testing exposed a presentation regression: when live availability
refreshed on initial load, `pageshow` or tab resume, a product card re-render
could replace the CSS class list and discard the reveal system's imperatively
added `is-visible` class. The product remained in the catalogue and DOM, but the
base reveal CSS returned it to zero opacity, making it look as though Shopify had
removed the product.

Code commit `d7604bd` replaces that fragile class mutation with an independent
`data-revealed` marker that React's sold-out `className` updates do not overwrite.
The shared correction covers Home, New Drop, T-shirts and every other
`data-reveal` listing. Fully sold-out listing cards also receive a very small
increase in grey intensity. Product pages are unchanged.

No catalogue filtering, live availability request, per-size inventory rule,
M-first/next-stocked quick add, maximum-in-BAG rule, Shopify cart mutation,
stale-line recovery or checkout gate changed. TypeScript, all five source
safeguards and the optimized production build pass.

Exact next action: after the branch deployment for `d7604bd` is active, the
owner repeats tab-switch/page-return testing and the all-sizes-zero,
maximum-in-BAG, M-size fallback, product-page, BAG and checkout regression cases.
Keep `main` frozen.

## Admin external setup and current Shopify authentication — 4 August 2026

The owner confirmed that the corrected zero-inventory card treatment, cart and
checkout regression tests pass on the branch preview. Storefront regression QA
for this milestone is complete.

The owner created, released and installed the **DAWN Content Admin** Dev
Dashboard app on the DAWN store with only the approved product, metaobject,
definition, Files, content and online-store-navigation scopes. Inventory,
orders, customers, fulfilment and payment scopes were not granted. No content
model or Admin API data mutation has run yet.

Shopify's current Dev Dashboard flow issues 24-hour client-credential tokens
instead of the older permanent admin-created-app token. Code commit `a53e20c`
adds server-only `SHOPIFY_ADMIN_CLIENT_ID` / `SHOPIFY_ADMIN_CLIENT_SECRET`
support, automatic token acquisition, expiry-aware caching, one forced refresh
on `401`, fail-closed validation and optional legacy static-token fallback.
No Storefront API, catalogue, live availability, BAG or checkout file changed.

TypeScript, all five source safeguards, optimized production build and ESLint
pass; lint has 14 existing image-element warnings and zero errors.

Exact next action: deploy `a53e20c` on the test branch, then add the Shopify
client credentials and admin login variables as encrypted Cloudflare preview
configuration without sharing values in chat. Sign in as owner and run the
one-time **Create or verify models** action. Keep `main` frozen.

## Cloudflare admin runtime-variable preservation fix — 4 August 2026

The owner configured the approved Shopify client credentials and allowlisted
admin-login values in Cloudflare. The rebuilt preview still failed closed at
sign-in because Wrangler treats its checked-in configuration as authoritative
and omitted dashboard-managed plaintext variables from the uploaded version.

`wrangler.jsonc` now sets `keep_vars: true`. This preserves the Cloudflare
dashboard values across test-branch uploads without putting any credential or
email value in Git. The fail-closed login notice and disabled button remain
intentional whenever configuration is genuinely incomplete; they disappear
automatically when the rebuilt version receives all required values.

Exact next action: push this configuration fix, wait for the test-branch build,
open the stable branch preview `/admin/login`, sign in as owner and run **Create
or verify models** once. Keep `main` frozen.

## Required-binding deployment gate — 4 August 2026

A follow-up audit covered Git preview uploads, dashboard variables, encrypted
secrets, commerce flags and runtime failure behavior. `keep_vars: true` prevents
Wrangler from deleting dashboard-managed values. In addition, the Storefront
private token plus the six required Admin API/login values are now declared in
`secrets.required`. Cloudflare must store all six admin values using the Secret
type. `wrangler deploy` and `wrangler versions upload` will then reject an
incomplete version before it can replace a working preview.

The login readiness check now requires at least one owner assignment as well as
the signed-session secret, password hash and allowlist. Missing or invalid
configuration continues to fail closed only for `/admin`; catalogue, live
inventory, BAG and checkout code is unchanged. Missing production commerce
flags remain safely disabled by default and `keep_vars` prevents deliberate
dashboard flag values from being dropped.

Exact next action: add the missing client ID, allowed-email and owner-email
values as Cloudflare Secrets, retry the latest test-branch build, sign in and
run **Create or verify models** once. Keep `main` frozen.

## Full-site Worker configuration audit — 4 August 2026

The owner requested confirmation that the same dashboard-variable issue cannot
silently affect the wider storefront. The audited contract now has three clear
classes. `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` and
`SHOPIFY_STOREFRONT_API_VERSION` are public constants stored in
`wrangler.jsonc`, so uploads recreate them. The Storefront private token and all
six admin/login values are required encrypted secrets, so incomplete uploads
fail before activation. Cart/checkout flags remain optional and preserved;
missing or non-`true` production values safely disable commerce, while branch
preview hostnames enable test commerce independently.

Regression safeguards now assert the exact public constants, complete required
secret-name list, `keep_vars: true`, and the commerce flag dependency/default
structure. No storefront behavior changed.

Exact next action: convert the re-added client ID and admin email values to
Cloudflare Secret type, deploy the configuration once, retry the latest branch
build and sign in. Keep `main` frozen.

## Admin immutable-preview login diagnosis and hardening — 4 August 2026

The repeated invalid-login attempts were made on a Cloudflare URL beginning
`cb246f2b-`. Cloudflare documents this as a versioned preview: it is a static
snapshot of code and bindings, so later password-secret updates and branch
builds cannot alter it. A direct read-only check confirmed the stable
`codex-shopify-headless-migration-dawn-clothing` branch alias is live and its
login page reports the required admin configuration as ready.

Admin authentication is hardened for the next build. The local password
generator and Worker verifier now call one shared PBKDF2-SHA256 implementation,
the generator self-verifies every produced hash, accidental surrounding
whitespace or matching quotes are normalized, and a malformed hash no longer
passes login readiness. The Workers Builds branch name is embedded as
non-secret build metadata so new non-production version URLs redirect `/admin`
to the stable alias for that branch. This redirect is admin-only and inactive
for `main`; storefront, catalogue, inventory, BAG and checkout code is
unchanged.

TypeScript, six safeguards, lint (zero errors; 14 existing image warnings) and
the production Next build pass. Exact next action: push this focused fix, wait
for its branch build, close the old `cb246f2b-...` tab and sign in only at the
stable branch alias. Then run **Create or verify models** once. Keep `main`
frozen.

## Admin authentication simplification prepared locally — 4 August 2026

Read-only live checks confirmed that both the owner-provided stable branch URL
and latest `007cee86-...` version URL resolve to the same current admin login;
the version URL redirects to the stable alias. The earlier URL diagnosis did
not explain the credential mismatch.

The local branch now removes that unnecessary redirect and Workers build-branch
metadata. It also removes `ADMIN_PASSWORD_HASH`, the PBKDF2 module and password
generator. Login instead reads the exact 12–256 character `ADMIN_PASSWORD`
Cloudflare Secret, SHA-256 digests both supplied/configured values and compares
the digests in constant time. Signed sessions, secure cookies, roles,
CSRF/origin enforcement and throttling are unchanged.

The required-secret contract is reduced to genuine secrets only:
`SHOPIFY_STOREFRONT_PRIVATE_TOKEN`, `SHOPIFY_ADMIN_CLIENT_SECRET`,
`ADMIN_SESSION_SECRET` and `ADMIN_PASSWORD`. Shopify Admin Client ID plus
allowed/owner/viewer emails are plaintext configuration preserved by
`keep_vars: true`. No storefront, catalogue, inventory, BAG or checkout file
changed.

TypeScript, five safeguards, lint and the optimized production build pass
locally. The owner reports that `ADMIN_PASSWORD` is now an encrypted Cloudflare
Secret containing the exact login password (not a hash) and has authorized the
focused test-branch commit/push. Exact next action after its Cloudflare build
succeeds: sign in at the stable branch `/admin`, then run **Create or verify
models** once. Keep `main` frozen.

## First live admin QA corrections prepared locally — 4 August 2026

Owner login now succeeds. The first Settings/Content/Pages/Navigation/Product
cards pass exposed three Shopify Admin GraphQL 2026-07 compatibility faults:
the product metafield owner type was outside its identifier, Page queried a
nonexistent `seo` object, and Admin navigation tried the Storefront-only
menu-by-handle signature. Local corrections use the current identifier shape,
read Page SEO from its global metafields and find `dawn-main-menu` through the
Admin `menus` connection.

The failed card-image model definition explains why Admin could save the
selection but Storefront could not read it: the unstructured metafield did not
yet have public Storefront access. After the corrected model bootstrap, card
changes require no separate publish action and invalidate the full storefront
route cache. Products and media continue to populate from Shopify automatically.

Pages remain rendered on DAWN but use Shopify Pages as the external content
store so edits require neither Git nor redeployment. Loaded pages now show
explicit edit/save controls and owner-only permanent deletion with browser
confirmation. Admin action/login notices self-dismiss after 5.5 seconds and
remove their query parameters. Preview/publish guidance is explicit on Content,
Pages and Product cards. No storefront commerce or inventory code changed.

These corrections are locally validated. TypeScript, all five safeguards, lint
(zero errors; 14 existing image warnings) and the optimized production build
pass. The local build used expected fallback data because Shopify network
access/secrets are unavailable locally. The owner approved the focused
test-branch commit/push. Exact next action after the Cloudflare build: test only
Settings/model bootstrap, then continue one bounded admin subset at a time.
Keep `main` frozen.

### Merchant-owned model access correction — 4 August 2026

Subset 1 checks 1–3 passed on test-branch commit `08de61a`. The model bootstrap
then failed before creating `dawn_content_section`: Shopify rejects
`access.admin` on merchant-owned definitions because that setting is reserved
for `$app:` types. Repeated clicks were harmless because the section mutation
failed before the revision and product-card definitions could run.

The local correction removes only `access.admin` from both merchant-owned
metaobject inputs; storefront access remains public for content and none for
rollback revisions. Settings now queries and displays live Ready/Missing status
for all three models. Bootstrap creates only missing definitions, re-queries
Shopify and reports success only after 3/3 are confirmed. TypeScript and all
five safeguards pass. A follow-up schema scan found no other occurrence of the
invalid access rule, and the remaining Admin mutations match Shopify 2026-07.
Admin navigation/preview links now explicitly disable prefetch so unopened
Shopify-backed pages cannot generate background requests. No cache, storage or
new runtime setting was added. The briefly unavailable preview currently
returns HTTP 200 and Admin correctly redirects with 307; only Cloudflare
invocation metrics can confirm the earlier transient cause. Commit `cee1fe1`
was pushed to the test branch. The owner confirmed the live Settings bootstrap
passed: all three models remained Ready, the 3/3 verification succeeded and
the repeated idempotency check produced no duplicate/error. The Product Cards
subset also passed end to end: Shopify products and media loaded without error,
the selected card image persisted and appeared across the storefront, notices
cleared automatically, and the product page and commerce behaviour were
unchanged. A newly created Shopify product appeared automatically in both DAWN
Admin and the storefront, and its card-image control also passed. Exact next
action changed after the Pages subset passed, including draft/public behaviour,
editing and confirmed deletion. The owner clarified the future Joggers/Pants
workflow, so the focused Shop pages extension is now approved and pushed to
the test branch: every published Shopify collection has a generic `/shop/[handle]`
route, and `/admin/shop-pages` can add an optional Shopify-Files desktop/mobile
banner, heading, introduction, one of three approved layouts, publish/hide and
rollback. Products and collection membership remain Shopify-only and load
automatically from the selected collection. Navigation now displays the
`/shop/[handle]` destination. No collection, product, variant, price, inventory,
BAG or checkout mutation was added; no new content model, scope, secret,
database or cache layer is required. Jogger/pant and polo product types receive
presentation-only category paths while existing T-shirt/Hoodie behaviour stays
unchanged. Shopify-served content banners now request a maximum 2400px WebP
delivery variant to keep new uploads lightweight without changing their stored
originals. TypeScript, the production Next build, all five safeguards and lint
pass; lint reports zero errors and only non-blocking image-element warnings.
The first live Shop pages check confirmed that this Shopify store currently
returns zero collections, so collections must be created, published and
populated in Shopify before they can appear in DAWN Admin. A focused follow-up
is pushed: the empty state now explains that workflow, the Shop pages load uses
one Shopify query instead of three, concurrent Admin reads share one cold-start
token request, supported `updated_at` revision sorting replaces the unsupported
custom sort key, and Shopify API errors remain safe but actionable. No cache,
database, scope or commerce mutation was added. TypeScript, five safeguards and
lint pass. Exact next action: wait for the Cloudflare test-branch preview,
confirm the explicit empty state, then create one temporary Shopify collection
for the focused Shop pages QA subset.
The draft Shop pages upload test then passed on both desktop and Chrome mobile
emulation. A focused local follow-up now shows separate labelled thumbnails
for saved desktop/mobile assets in both Content and Shop pages. It also exposes
the existing `/shop/t-shirts` and `/shop/hoodies` routes in Shop pages so their
copy, layout and responsive banners can be managed without changing their
existing Shopify product filters. An owner-confirmed **Remove custom
presentation** action deletes only the DAWN metaobject; collections and product
membership remain Shopify-only. Shopify's current 2026-07 `metaobjectDelete`
contract requires the already-configured `write_metaobjects` scope, so no new
scope or model is needed. TypeScript, the optimized production build, all five
safeguards and lint pass locally; lint has zero errors and only image-element
warnings. This local milestone is intentionally not pushed; owner review is
the next gate.
The approved local completion now supports ordered Shopify collection sections
inside any Shop page. This covers DAWN Original, Polos and DAWN Street on
`/shop/t-shirts`; membership remains entirely in Shopify, and matching home
cards receive the configured collection label. Product-card badges now use
public `custom.badge`, editable beside the existing Shopify-media selector.
Settings therefore becomes 4/4 while grouping reuses the same content/revision
metaobjects. Content Admin exposes only named renderable page-section choices
and auto-generates internal handles. No inventory, availability, BAG, checkout,
product-page or product mutation path changed.

Commit `ed4b71e` is pushed to the test branch. Live Settings 4/4, Product Cards
and the first Shop-page banner tests passed. Content QA then exposed duplicate
records when a slow create button was clicked twice, and Shop full-width banner
copy rendered below rather than over its image. Pushed commit `b11e84f`
now disables Admin submit buttons while mutations are pending, adds owner-only
permanent Content-section deletion with matching revision cleanup, and overlays
editable copy on responsive desktop/mobile hero media. Full-width Shop banners,
collection-group banners, Home Promotion and Afterlight Hero use this pattern;
intentional card and split layouts remain unchanged. Studio Hero now also uses
its saved mobile image. Shopify Files are retained because another record may
reuse them. No commerce path changed, and the production build, TypeScript, all
five safeguards and lint pass.

Known remaining implementation: `/shop` still renders all Storefront products.
Before launch it must use a dedicated Shopify collection such as `new-drop`, so
NEW DROP membership is controlled only in Shopify rather than a hardcoded list.

**Exact next action:** wait for the `b11e84f`-or-later branch preview, then run
Set 1 from `docs/PROJECT_DAWN_PENDING_QA.txt`. Continue one subset at a time and
stop on the first mismatch. Keep `main` frozen.

## Verification commands

Run from the repository root:

```powershell
.\dawn.cmd npm run build
.\dawn.cmd npm test
.\dawn.cmd npm run lint
```

Do not run `npm run deploy` until the launch checklist reaches the Cloudflare
preview step and the user explicitly approves deployment.

## 7 August 2026 - Shopify product improvements verified on the test preview

Commits `25d8c02` and `b1026ec` are pushed to
`codex/shopify-headless-migration`; `main` remains frozen. The owner verified:

- Shopify per-variant compare-at pricing shows the current price and a
  struck-through original price on product cards and the selected product-page
  variant, without changing other products.
- Product Details, Material & Fit and Care now read Shopify product metafields
  (`custom.detail_lines`, `custom.material`, `custom.fit` and `custom.care`).
- Shopify Color option names/swatches render exactly; selecting a color selects
  its matching variant and color-tagged gallery, while shared media remains.
- Main product images now use contain fitting on desktop and mobile, preventing
  newly uploaded color media from being zoomed or cropped.

The model bootstrap now expects eight Ready statuses rather than the historical
four: content section, revision, card image, badge, material, fit, care and
product details. Product and variant creation, prices, inventory and discounts
remain Shopify-only; DAWN Admin still has no commerce-write controls.

Local validation for the final CSS fix passed with the optimized production
build and all five safeguards. A read-only Shopify catalogue verifier passed
for the preceding product-data change. No external configuration, inventory or
deployment setting changed during this documentation update.

**Exact next action:** run Admin QA Set 1 from
`docs/PROJECT_DAWN_PENDING_QA.txt`, beginning with the Settings 8/8 idempotent
model check, then continue one set at a time. Keep `main` frozen.

## 9 August 2026 - Admin QA Sets 2 and 4 corrections complete locally

The owner passed Admin QA Sets 1 and 3. Set 2 found that repeated Home Promotion
records compete for the one fixed Afterlight slot. Set 4 found that configured
child collections were filtered through the parent collection, and that group
headings were repeated as unwanted product-card tags.

The local test-branch correction introduces a dedicated repeatable Home
showcase-card type. Each card has editable desktop/mobile image, title, body,
link label/destination, publish state, owner removal, order and six semantic
homepage positions, including directly below the product grid. Single fixed slots reject duplicates;
existing approved records remain editable. Content rollback retention is now
the two newest previous versions per record, with older private revisions
trimmed after a successful edit.

Shop-page groups now fetch their selected Shopify collections independently,
so child/group products do not need membership in the parent collection. Group
title tags were removed; the intentional Shopify product badge remains. Home
and `/shop` prefer the `new-drop` collection, while fixed category routes prefer
`t-shirts` and `hoodies`; each retains its previous safe fallback until the
named Shopify collection exists. Mobile cards hide View Piece and use a smaller
badge. The three DAWN Worlds cards now use equal columns, image ratios and copy
baselines while preserving their existing destinations.

Local verification passed: TypeScript, optimized production build, all five
safeguards and lint (zero errors; existing image-element advisories only). No
commit, push, deployment, Shopify mutation or production change occurred;
`main` remains frozen.

**Exact next action:** review and push only the intended 9 August test-branch
changes, then run focused QA Set 2 from `docs/PROJECT_DAWN_PENDING_QA.txt`.

## 9 August 2026 - Admin QA Sets 1–5 passed; draft-group preview fix

The owner confirmed Admin QA Sets 1–5 pass. Sets 6–7 are intentionally deferred
until real launch products are entered. One final preview mismatch remained:
an unpublished T-Shirts collection section saved successfully but was removed
by the grouping visibility check even inside an authenticated Admin preview.

The scoped correction marks sections visible only inside the already
authenticated `dawn-preview=1` Admin data path. Normal public requests still use
the Storefront API path, which excludes draft metaobjects and explicitly rejects
records whose visible field is false. Product membership, public publishing,
Admin permissions and every commerce path remain unchanged.

**Exact next action:** push this scoped preview correction, confirm one unchecked
T-Shirts collection section appears only in Preview Page, then proceed with the
remaining T-shirt collection scenario.

## 9 August 2026 - Shop catalogue hierarchy compacted for final QA

All current and future `/shop` catalogue routes now suppress the legacy
ALL/T-SHIRTS/HOODIES count strip. A Shop-only layout flag compacts text-only,
full-width banner and split heroes on desktop/mobile, plus optional collection
group banners, so products begin within the first viewport. The shared catalogue
component retains its original default for non-Shop callers; Home, Studio,
Afterlight, product pages and `/collections/{handle}` are unchanged.

TypeScript, all five safeguards and scoped lint pass locally. `main` remains
frozen and the existing user-owned working-tree files are untouched.

**Exact next action:** push only this scoped test-branch change, then run the
Final Shop Catalogue Layout Confirmation in `docs/PROJECT_DAWN_PENDING_QA.txt`.

## 9 August 2026 - Multi-colour card quick-add prepared locally

Multi-colour product cards now use compact swatch-only controls. A chosen colour
filters the already-loaded live variant set, keeps the existing M-first and
next-available-size fallback, and scopes Maximum in Bag to that colour. The one
remaining in-stock colour auto-selects; sold-out colours are disabled. Swatches
sit in a slim row below the image on desktop/mobile, never over the product
photo. Before selection the Admin-configured card image remains; after a click,
the exact selected Shopify variant image used by BAG takes priority over tagged
gallery media. Selection performs no network request.

The live availability refresh, BAG mutations, server-side checkout revalidation
and Shopify hosted-checkout protection are unchanged. Optimized build,
TypeScript, five safeguards and full lint pass with zero errors (existing image
advisories only). The change is confined to the test branch; `main` remains frozen.

**Exact next action:** run the Multi-colour Product-card Quick-add Confirmation
on the latest test-branch preview.

## 12 August 2026 - Razorpay test-mode and order-lifecycle QA passed

- Razorpay is approved/active with the GST certificate recorded. The Shopify
  All-in-one Razorpay Payment Gateway is authorized and active; Shopify Test
  mode was used, with Bogus Gateway remaining deactivated.
- A Netbanking failure was recoverable and a separate Netbanking success was
  captured in the Razorpay **Test** dashboard. No real money moved.
- Shopify correctly created the paid test order, moved its stock to Committed,
  and showed Available zero for the final available unit.
- A second paid test order was fulfilled with dummy tracking/carrier. Shopify
  sent the shipping-confirmation email and the customer order-status flow showed
  the correct paid/fulfilled state.
- The original successful order was cancelled/refunded through Shopify with
  Restock inventory enabled. The cancellation/refund notification and restored
  inventory passed. The failed payment created no paid order or permanent stock
  reduction.
- DAWN keeps Shopify self-serve returns, self-serve cancellations, Default
  return rules and Default cancellation rules off. The agreed operational model
  is email-only support for approved replacement/exchange; no cancellation after
  dispatch. The internal workflow is `docs/REPLACEMENT_EXCHANGE_WORKFLOW.txt`.

**Exact next action:** begin the remaining Phase 3A storefront hardening pass:
review desktop/mobile hierarchy, navigation, product/BAG UX, accessibility,
performance and technical SEO. Keep real catalogue entry, final inventory and
launch QA for the final Shopify launch gate; keep `main` frozen.

## 14 August 2026 - Phase 2B policy and contact release verified locally

The owner completed the matching Shopify business, policy, checkout, domestic
shipping and tax configuration. The headless storefront now has title-case,
bold legal headings; responsive About, Privacy, Terms, Return / Exchange,
Shipping and Contact routes; a six-link Snitch-style desktop footer that becomes
a centered mobile column; and centered Instagram/Facebook icons. Public legal
copy uses the Shopify-accepted Sarvottam Complex Road Adarsh Nagar principal
address, a seven-day exchange-request window, no routine returns, email-only
cancellation requests before dispatch, 2–3-business-day processing and
3–5-business-day delivery after dispatch.

The Contact form posts to a same-origin Worker route, validates Name, Email
and message, rejects the honeypot, and sends through Resend from the
verified `forms.dawnclothing.in` domain to `dawncares@dawnclothing.in` with the
customer address as Reply-To. `RESEND_API_KEY` remains a Cloudflare secret;
Wrangler preserves dashboard bindings and requires the secret without storing
its value. TypeScript, six safeguards, the optimized Next build and the full
OpenNext Cloudflare bundle pass locally. `main` remains frozen.

**Exact next action:** verify the latest branch preview on desktop and mobile,
then submit one real Contact message and reply to the received Dawn Cares email
to confirm delivery and Reply-To end to end.

## 16 August 2026 - Phase 2B preview and Contact-email QA passed

The owner confirmed the complete focused release check passed. About, Privacy,
Terms, Return / Exchange, Shipping and Contact render correctly on desktop and
mobile with bold title-case headings, aligned footer links and centered social
icons. The Contact form validation, one-time success response, Resend delivery
to Dawn Cares and customer Reply-To flow are verified. The success response now
states that DAWN will reply within 1–2 business days.

Public support phone lines are absent from Contact and the About customer-care
block; the legally required Grievance contact phone remains. Afterlight and all
repeatable homepage showcase content are centered on desktop/mobile and long
headings wrap safely. The verified code checkpoint is commit `8b06f16` on
`codex/shopify-headless-migration`; `main` remains frozen. Admin QA Sets 1–5,
Razorpay test-mode order lifecycle, Shopify policy configuration and Phase 2B
website/email QA are complete. Real catalogue/inventory entry, courier/
Shiprocket integration, Admin Sets 6–7 and one controlled live payment/refund
remain final launch work.

**Exact next action:** begin Phase 3A storefront hardening with a read-only
desktop/mobile baseline audit of UX, accessibility, performance and technical
SEO; implement only the first confirmed issue on the test branch.

## 16 August 2026 - Cloudflare documentation-only builds excluded

The owner configured `dawn-clothing` Workers Builds with include path `*` and
exclude paths `docs/*`, `*.md` and `*.txt`. Cloudflare evaluates exclusions
first, so a documentation/text-only push is skipped; any push that also changes
an application or configuration file still builds normally. The screenshot
confirms production branch `main` and non-production branch builds are otherwise
unchanged. No runtime code, variables, secrets, API token, routes, domains,
active deployment, Shopify setting or production behavior changed. Old Worker
versions remain available for rollback and require no cleanup.

**Exact next action:** begin Phase 3A storefront hardening with the master
handoff's read-only startup protocol and one baseline audit before editing.

## 16 August 2026 - Keyboard accessibility and technical SEO complete locally

The first Phase 3A hardening implementation adds a keyboard-visible skip link,
consistent focus indicators and modal behavior for the BAG/mobile-navigation
drawers. Closed drawers are inert; an opened drawer receives and traps focus,
Escape closes it, and focus returns to the control that opened it. Shopify cart
mutations, inventory limits, BAG recovery and checkout validation are unchanged.

Technical SEO now includes generated `/robots.txt` and `/sitemap.xml`, canonical
URLs on public static and dynamic routes, and Shopify-backed Product/Offer JSON-LD
with INR price and live variant availability. Admin, API and cart-return routes
are excluded from crawling. TypeScript, seven source safeguards, lint and the
optimized production build pass. The build generated both SEO routes and used
the expected local catalogue fallback because external Shopify access and
Cloudflare-only secrets are unavailable locally.

No commit, push, deployment or external service change occurred. `main` remains
frozen and every pre-existing user-owned file remains untouched.

**Exact next action:** owner-verify keyboard Tab/Shift+Tab/Escape/focus return
for BAG and mobile navigation on a later combined hardening preview, then inspect
one product's canonical and structured data before the final hardening push.

## 16 August 2026 - Product gallery 4:5 hardening complete locally

Every product detail gallery now uses the same 4:5 portrait viewport on desktop,
tablet and mobile. Desktop content is centered in a capped 760px gallery plus a
520px buy panel, with professional spacing and typography for the breadcrumb,
heading, price and description. Images remain `object-fit: contain`, so the
storefront does not crop or artificially zoom product media; 1600x2000 source
images fill the viewport naturally.

Three 1600x2000 WebP Shopify test examples were created under
`output/shopify-product-examples/`. Product state, colour and size selection,
live variant availability, inventory limits, BAG mutations, checkout
revalidation and all Admin/Shopify connections are unchanged. TypeScript, seven
source safeguards, lint and the optimized production build pass. Expected local
Shopify fallback and missing Cloudflare-only secret warnings remain unchanged.

No commit, push, deployment or external mutation occurred. `main` remains
frozen.

**Exact next action:** continue the remaining Phase 3A performance hardening,
then include this layout in the single combined test-branch push and preview QA.

## 16 August 2026 - Homepage and product continuation spacing refined

The unused Home manifesto statement is no longer rendered. The marquee now
flows into the product section with 56px desktop and 48px mobile spacing.
Product accordions now flow into Other Pieces with 64px desktop and 52px mobile
spacing instead of the former oversized gap. Afterlight manifesto content and
the Shopify-backed Admin content model are unchanged.

TypeScript, seven safeguards, lint and the optimized production build pass.
Product, colour/size selection, inventory, BAG, checkout and Admin behavior are
unchanged.

**Exact next action:** push the combined Phase 3A checkpoint to the test branch,
then owner-QA Home and one product page on desktop and mobile.

## 16 August 2026 - Combined Phase 3A checkpoint pushed

Commit `0943f2f` is pushed to `codex/shopify-headless-migration`. It combines
keyboard accessibility, technical SEO, the responsive 4:5 product gallery,
professional product-content spacing, Home manifesto removal and the final
Home/product gap refinements. `main` remains frozen. User-owned files and the
local Shopify image examples remain unstaged and unpushed.

**Exact next action:** when the Cloudflare branch preview finishes, owner-QA
Home and one product page at desktop and mobile widths.

## 16 August 2026 - Phase 3A typography refinement complete locally

DM Serif Display now covers display headings and product names; Manrope covers
navigation, prices, descriptions, options, buttons and supporting storefront
and Admin text. Responsive headline sizes are reduced across page families.
The product breadcrumb/drop rows are removed and mobile product controls plus
the purchase panel are compacted.

Only presentation and the two approved product text rows changed. Variant,
inventory, BAG, checkout and Admin action logic remains untouched. The local
BAG/cart surface is covered; external Shopify-hosted checkout typography must
be matched separately in Shopify Checkout branding. TypeScript, seven
safeguards, lint (zero errors; existing image warnings only) and production
build pass. Nothing was committed, pushed, deployed or changed externally.

**Exact next action:** owner-review Home, one product page and Admin at desktop
and mobile widths, then approve the single test-branch push.

## 16 August 2026 - Typography checkpoint pushed

Verified code commit `3fb9a3c` is pushed to
`codex/shopify-headless-migration`. Remote `main` remains frozen at `ba4cfcc`.
User-owned files remain unstaged and unpushed.

**Exact next action:** after the preview finishes, owner-QA Home, one product
page and Admin at desktop and mobile widths.

## 16 August 2026 - Phase 3A discounts/offers ready to push

Implemented a compact BAG discount field with Shopify validation, duplicate
protection, removable applied codes, automatic/code discount lines and updated
estimated totals. Invalid codes are rolled back and their message clears after
4.5 seconds. Public offer copy is managed through repeatable Shopify-backed
Public Promotions in DAWN Admin; no record means no Available Offers UI. Product
pages provide Copy for codes and automatic-offer labels. Size controls are now
circular and remain one row across desktop/mobile.

Shopify still owns discount eligibility, combination rules and hosted-checkout
revalidation. Existing inventory limits, unavailable-line recovery and both
checkout stock checks are unchanged. TypeScript, seven safeguards, lint (zero
errors; existing image warnings only) and production build pass.

**Exact next action:** push the scoped test-branch checkpoint, then run the
discount/offer preview QA in `docs/PROJECT_DAWN_PENDING_QA.txt`.

## 16 August 2026 - Discount/offer checkpoint pushed

Verified code commit `8336fc3` is pushed to
`codex/shopify-headless-migration`. Remote `main` remains frozen at `ba4cfcc`;
user-owned files remain unstaged and unpushed.

**Exact next action:** after the preview finishes, run the focused empty-offer,
single-code and automatic-discount QA documented in the pending QA file.

## 16 August 2026 - Shopify-only discounts and final layout refinement ready

Public offers now come directly from active Shopify discounts tagged
`storefront` through the existing server-only Admin API client and new minimum
`read_discounts` scope. Untagged DAWN Exclusive and influencer discounts remain
private. The DAWN Admin public-promotion form and save path were removed; old
offer records are left untouched but are no longer read or displayed.

The BAG discount entry is now a closed, keyboard-native expandable section
above Price Details. Price rows are Bag Total, per-discount Coupon Discount and
Grand Total. Shopify remains authoritative for application, combinations and
checkout display. Home Drop 001 and product Other Pieces headings/spaces are
smaller; the obsolete first-drop paragraph is removed.

TypeScript, seven safeguards, lint and optimized production build pass. Product,
variant, inventory, quantity, BAG mutation and checkout stock safeguards are
unchanged. `main` remains frozen and user-owned files remain untouched.

**Exact next action:** push this scoped checkpoint, add/approve `read_discounts`
on the installed DAWN Shopify app, then run the revised focused QA.

## 16 August 2026 - Shopify-only discount/layout checkpoint pushed

Verified commit `e04d928` is pushed to
`codex/shopify-headless-migration`; remote `main` remains frozen at `ba4cfcc`.
User-owned files remain unstaged and unpushed.

**Exact next action:** add `read_discounts` to the installed DAWN Shopify app,
release/approve the updated scope, add `storefront` to SUPER10, then verify the
offer cards and BAG price details on the branch preview.

## 5 September 2026 - Meta Pixel storefront tracking deployed

Commit `8d7baa4` is pushed to both `codex/shopify-headless-migration` and
`main`. Existing Meta Pixel `2580549695712701` is initialized once outside the
Admin surface. The headless storefront sends one PageView per full route URL,
one ViewContent per product-page load and AddToCart only after the existing
Shopify cart mutation succeeds. Product payloads use the selected Shopify
variant, INR value and quantity, and Shopify Meta catalogue IDs in
`shopify_IN_<product-id>_<variant-id>` format. No checkout or purchase event was
added; Shopify remains the only source for InitiateCheckout, AddPaymentInfo and
Purchase.

TypeScript, the optimized production build, lint with only the 16 existing
image warnings, eight safeguards and direct ID-format verification pass. The
existing Worker variables and secrets were preserved. Active Worker version is
`57b904ea-2cf7-4895-aa4a-77ecb9f8b117`; the live homepage and cart endpoint
return HTTP 200. No Shopify, payment, inventory, checkout-flow or Admin-content
setting changed. Authenticated Meta Test Events could not be observed because
no Google Chrome surface is connected to this task and the in-app browser is
prohibited for DAWN.

**Exact next action:** in Meta Test Events, open a tagged storefront URL, visit
one in-stock product, add it successfully and start checkout; confirm the
single ordered sequence PageView → ViewContent → AddToCart → InitiateCheckout.

## 6 September 2026 - Post-launch storefront refinement batch

- Removed the stale Search action, launch-placeholder language, catalogue note,
  About-page grievance/support contacts and public-facing platform branding.
- Tightened excess page spacing and reduced responsive heading sizes without
  changing inventory, BAG, checkout, payments or DAWN Admin content.
- Connected Get the Signal to Resend Contacts and a dawncares notification by
  reusing the existing server-only Resend binding and form security pattern.
- Replaced temporary homepage search metadata, selected the homepage hero for
  search/social previews and changed favicon metadata to the approved DAWN
  Chrome PNG/SVG assets.
- Confirmed PageView uses the standard `fbq('track', 'PageView')` event and
  added a safeguard forbidding `trackCustom`; other Pixel events are unchanged.
- Added a future improvement to expose homepage SEO title, description,
  search/social image and favicon controls in DAWN Admin.
- Production build, TypeScript, eight safeguards and lint pass. Existing
  user-owned modified/untracked files remain preserved.

**Exact next action:** verify the automatic `main` deployment, then review the
updated pages, Google metadata/favicon signals, signup delivery and Meta Test
Events on production. Google search-result changes require a later recrawl.
