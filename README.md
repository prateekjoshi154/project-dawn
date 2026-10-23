# Project Dawn

Private source repository for **DAWN**, a modern clothing and streetwear brand
being prepared for a pan-India launch at `dawnclothing.in`.

## Current status

> **GA4 checkpoint — 24 October 2026 (IST):** The Google & YouTube Shopify
> channel is connected to the Dawn Clothing GA4 property. The headless DAWN
> storefront now has one deferred GA4 tag in its public-only shell; `/admin`
> is excluded. The owner reports page views while navigating. Build and
> focused safeguards pass; a measured browser speed comparison and the final
> production deployment check remain separate verification steps. See
> `docs/CURRENT_STATE.md` for the latest handoff.

> **Current delivery status — 21 September 2026 (IST):** `main` is at
> `98ae1a3`. Production commerce is enabled. The custom Judge.me review flow,
> Cloudflare R2 review-photo storage, centered photo viewer, optional review
> titles, rating badge, and responsive floating Add to Bag bar have been
> reviewed and merged. Owner-confirmed launch operations: ads are running,
> Meta Pixel is complete, Google Search Console is complete, and the current
> SEO pass is complete. See `docs/CURRENT_STATE.md` for the current handoff;
> the historical material below is retained for recovery context.

The original Next.js storefront, responsive pages, product galleries,
animations, mockups and artwork are intact. The retired D1, ImageKit,
Cloudflare Access and custom commerce-admin foundations have been removed.
The project is being migrated to Shopify Headless for commerce and structured
content, with Cloudflare hosting the Next.js frontend through OpenNext.

The **browse-only soft launch** is live. The next transactional storefront is
implemented and tested on `codex/shopify-headless-migration`: Shopify Cart API,
persistent BAG UX, hosted checkout, failure/offline/unavailable states,
inventory limits, stale-cart recovery and checkout inventory races have passed
controlled preview QA. The verified `/cart` compatibility behavior has not yet
been promoted to production, and real payments remain gated.

The provisional Shopify catalogue has five products, 30 variants and zero
current stock. Overselling remains disabled. A successful Bogus Gateway order,
declined/failure cases, cancellation/restocking, free shipping, cart recovery
and final stock cleanup all passed. Shopify's India market, taxes, checkout,
customer accounts, Gurugram fulfilment location, shipping and authenticated
Zoho/Shopify notification setup have also been reviewed. Native Buy again and
self-serve returns/cancellations remain off for the supported headless and
replacement-by-support flow.

The DNS migration is complete: Hostinger now delegates DNS to Cloudflare, all
Zoho MX/SPF/DKIM/DMARC records were preserved, and the two-way Zoho mail smoke
test passed. The obsolete apex A record for the former Hostinger destination
was removed only after it blocked the Worker mapping. `dawnclothing.in` is now
attached to the production `dawn-clothing` Worker, and public DNS resolves to
Cloudflare edge addresses. The owner verified in Chrome that the apex HTTPS
site loads without a certificate warning and that all reviewed storefront
pages and product routes work normally. The `www` CNAME is proxied, and the
permanent `www`-to-apex redirect was independently verified on 29 July 2026:
it returns HTTP 301 while preserving the requested path and query string. The
browse-only domain, DNS and canonicalization phase is complete; checkout
remains intentionally disabled.

Razorpay unregistered-business onboarding and Video KYC are submitted; provider
approval is pending. The internal customer-policy pack is drafted but must not
be published until its confirmed legal/GST/return-address fields are complete.
The non-blocked Shopify-admin portion of Phase 2B is complete.

The seven canonical remaining topics are:

1. Phase 2A production promotion of the verified `/cart` commerce fix.
2. Phase 2C Razorpay integration and controlled real-payment/refund QA.
3. Phase 2B legal, GST, vendor/courier and policy finalization.
4. Phase 3A secure content-only admin and Shopify content integration.
5. Phase 3A responsive UX, accessibility, performance, SEO and analytics.
6. Official-launch final catalogue, inventory and operational configuration.
7. Final transactional QA, production release and marketing enablement.

Phase 3A content-admin v1 is now deployed on the test-branch preview. It adds
secure allowlisted sessions and roles, approved banner/section management with
Shopify Files and metaobjects, product-card image selection from existing
Shopify media, Shopify Pages, navigation/collection linking, authenticated
preview and rollback. Products, variants, pricing, inventory and orders remain
Shopify-only. Commit `a1d7557` produced Cloudflare non-production version
`780e0c39-360a-49ad-af62-1704bae2b29c`; production remains unchanged. External
Shopify model initialization, preview admin secrets/scopes and admin QA have not
run. Phase 2B/2C still wait for GST and Razorpay; the Phase 2A production
promotion remains combined with final catalogue/operations and real-payment QA.

Owner preview testing found a presentation-only listing regression: live stock
refreshes could overwrite the reveal class and return cards to zero opacity.
Commit `d7604bd` preserves reveal state across page/tab resume and availability
updates, and makes truly sold-out listing cards slightly greyer. It does not
change catalogue filtering, per-size availability, M-first fallback,
maximum-in-BAG, product pages, cart or checkout behavior.

The owner passed the corrected zero-inventory, cart and checkout tests. The
scoped DAWN Content Admin Dev Dashboard app is installed. Commit `a53e20c` adds
automatic support for Shopify's expiring client-credential Admin API tokens;
encrypted preview configuration, model bootstrap and admin QA remain.

The owner has now entered the approved runtime configuration in Cloudflare.
`wrangler.jsonc` preserves those dashboard-managed values during Git preview
uploads with `keep_vars: true`; owner login, model bootstrap and admin QA are
the next test-branch gate.

The deployment contract requires only genuine secrets: the Storefront private
token, Shopify Admin client secret, admin session secret and admin password.
The Shopify Admin client ID and admin email lists are plaintext configuration.
Missing required secrets fail upload; no secret value is stored in Git.

Public storefront constants (site URL, Shopify domain and API version) remain
plaintext by design and are recreated from `wrangler.jsonc` on every upload.
Production cart and checkout are explicitly enabled in the reviewed release
configuration. `SHOPIFY_CART_ENABLED=true` and `SHOPIFY_CHECKOUT_ENABLED=true`
are source-controlled to prevent an otherwise identical later deployment from
silently reverting the live storefront to preview-only mode.

Admin authentication now uses one encrypted `ADMIN_PASSWORD` value directly.
There is no password-hash generator or preview-host redirect. The supplied and
configured passwords are digested and compared in constant time; signed
sessions, roles, CSRF/origin checks and login throttling remain unchanged.

The first live admin QA pass identified and locally corrects Shopify Admin
GraphQL 2026-07 signatures for content-model discovery, Page SEO reads and
navigation lookup. Product-card selection is immediate after the public
metafield definition exists; Pages are DAWN-rendered content stored in Shopify
so edits do not require a redeploy. Page edit/owner-confirmed delete controls,
clear preview/publish guidance and self-clearing Admin notices are included in
the owner-approved focused test-branch fix.

Model bootstrap uses merchant-owned Shopify metaobject definitions: content is
Storefront-readable while rollback revisions are not. Settings displays live
Ready/Missing state for the two definitions and two product-card metafields, and
reports success only after Shopify confirms all four.

Admin links do not prefetch Shopify-backed sections. Each selected workspace
page loads its own current Shopify data without an extra cache or data layer.

Live test-branch QA has passed Settings/model bootstrap and Product Cards on
`cee1fe1`, including automatic discovery and card-image control for a newly
created Shopify product. Pages also passed, including permanent temporary-page
cleanup. The approved Shop pages extension now renders any published
Shopify collection at `/shop/[handle]` and adds presentation-only responsive
banners/layouts in Admin. A temporary collection and responsive desktop/mobile
banner workflow have passed on the test preview; the workspace uses one
GraphQL read and shared cold-start authentication.
Shop page draft testing has confirmed both desktop and mobile Shopify Files
banners; Admin displays separate saved previews for each responsive asset.
The pushed implementation also adds the same presentation controls to the existing
T-Shirts/Hoodies routes without changing their product filters, plus owner-only
removal of the DAWN presentation record. Shopify collection deletion remains
Shopify-only. Commit `ed4b71e` adds ordered Shopify collection
  sections for pages such as T-Shirts and a Shopify-backed editable product-card
  badge. Content now presents only
named, supported page-section choices. No product, variant, price, inventory,
BAG or checkout mutation was added. Settings 4/4 and Product Cards passed live.
Pushed commit `b11e84f` prevents repeat slow-click submissions, provides
owner-only Content-section cleanup with rollback-history deletion and overlays
editable copy on responsive desktop/mobile hero banners. Build/tests/lint pass;
continue with `docs/PROJECT_DAWN_PENDING_QA.txt` on the branch preview.

Shopify product improvements are also live on the test branch: compare-at sale
pricing, Shopify-managed detail/material/fit/care fields, exact Color
swatches/names, tagged color galleries and a full-image product viewer. Commits
`25d8c02` and `b1026ec` passed owner preview tests. DAWN Admin's next focused
  check is the expanded idempotent Settings bootstrap (8/8 definitions), then
  the remaining QA sets. Keep `main` frozen.

Admin QA Sets 1 and 3 passed on 9 August. The local Set 2/4 correction adds
repeatable linked Home showcase cards without duplicating fixed slots, keeps two
rollback snapshots per record, loads configured Shopify collection groups
independently of their parent page, and removes collection-title card tags.
Showcase cards support six semantic homepage positions, including directly
below the full product grid. The three DAWN Worlds cards are aligned evenly
without changing their existing links.

Admin QA Sets 1–5 now pass. A final scoped correction makes unpublished Shop
collection sections visible in the authenticated Preview Page only; normal
public routes still exclude them. Sets 6–7 wait for real launch products.
Home and `/shop` prefer `new-drop`; T-Shirts and Hoodies prefer same-named
Shopify collections, with compatibility fallbacks until those collections
exist. Mobile cards hide View Piece and use a smaller badge. Build, tests and
lint pass locally; focused Set 2 then Set 4 preview QA remains after branch push.

Development/release policy: keep `main` frozen and perform all remaining work
and QA on `codex/shopify-headless-migration` and its Cloudflare preview. After
the complete preview, provider and final-catalogue gates pass, promote the one
exact reviewed commit to `main`. Production is smoke-tested with commerce
flags off; both cart and checkout flags are then enabled for one controlled
real order/refund. Any failed gate disables those flags and returns the fix to
the test branch.

The current zero-stock catalogue remains provisional. Any future temporary QA
inventory must again be reset to zero afterward; `Continue selling when out of
stock` stays disabled.

## Architecture

- **Frontend:** Next.js 16 and React 19
- **Hosting:** Cloudflare Workers through the official OpenNext adapter
- **Commerce:** Shopify Storefront API, Cart API and hosted checkout
- **Commerce admin:** Shopify native admin
- **DAWN content panel:** `/admin`, limited to sections, collection/shop-page
  presentation, product-card imagery/badges, pages and navigation
- **Content storage:** Shopify metaobjects, pages, menus and Files
- **Catalogue runtime:** Shopify data merged server-side with a resilient local
  design fallback during migration

The project deliberately does not use Cloudflare D1, Zero Trust/Access,
ImageKit, or a separately maintained commerce backend.

For the exact current checkpoint and safe resume instructions, read
`docs/CURRENT_STATE.md` first.

## Low-maintenance catalogue policy

- Create and maintain normal products, colours, sizes, media, prices and stock
  in Shopify Admin. Do not require a CSV or code change for routine catalogue
  work.
- Create and publish clothing collections such as `joggers` in Shopify. DAWN
  renders them at `/shop/joggers`; Shop pages Admin controls only optional
  Shopify-CDN banners and approved presentation layouts.
- For a grouped category page, create line collections such as `dawn-original`,
  `polos` and `dawn-street` in Shopify, assign products there, then order those
  collections in Shop pages Admin. Products are referenced, never copied.
- NEW DROP at `/shop` still requires one final implementation change: source it
  from a dedicated published Shopify collection such as `new-drop`, rather than
  every Storefront product. Product membership will stay Shopify-only.
- DAWN launches without manually assigned SKUs. Shopify automatically creates
  stable Product IDs and Variant IDs; the storefront, cart, checkout, orders
  and Shopify inventory use those identifiers. Product handles provide the
  storefront URLs, and the `Color` and `Size` options identify what the
  customer selected.
- Do not replace SKUs with barcodes or custom metafields. Barcodes are for
  genuine GTIN/UPC/EAN identifiers, and metafields are for additional product
  content rather than core inventory identity.
- Add unique SKUs only if a future warehouse, fulfilment provider, accounting
  integration, label workflow or operating scale genuinely requires them.
  `DAWN-{STYLE}-{COLOUR}-{SIZE}` is reserved as the future format.
- If SKUs are introduced, use Shopify Admin's bulk editor or a reviewed Admin
  API automation. This does **not** require enabling Storefront API bulk
  operations; those storefront permissions remain disabled.

## Local development

The project uses a verified portable Node.js runtime so it does not depend on
machine-wide software.

```powershell
.\dawn.cmd
.\dawn.cmd npm install
.\dawn.cmd npm run dev
```

Useful checks:

```powershell
.\dawn.cmd npm run build
.\dawn.cmd npm test
.\dawn.cmd npm run lint
.\dawn.cmd npm run shopify:verify
```

`npm run preview` builds and previews the Cloudflare runtime through OpenNext.
Because OpenNext has limited Windows support, standard Next.js development and
builds run locally; Cloudflare-specific production builds can run in
Cloudflare's Linux build environment.

## Repository map

- `app/` — storefront, content-admin shell and route handlers
- `lib/catalog.ts` — stable local product presentation and recovery fallback
- `lib/storefront-catalog.server.ts` — Shopify-to-existing-UI catalogue adapter
- `lib/shopify/admin-content.server.ts` — content-only Shopify Admin operations
- `lib/admin/auth.server.ts` — signed admin sessions, roles and request guards
- `public/images/` — current website imagery and product artwork
- `source-assets/` — original editable source imagery
- `docs/PRODUCTION_ARCHITECTURE.md` — final system boundaries and data flow
- `docs/ADMIN_CONTENT_PLATFORM.md` — admin setup, roles, scopes and QA guide
- `docs/DNS_MIGRATION_PLAN.md` — record-by-record Hostinger-to-Cloudflare DNS
  cutover, verification and rollback plan
- `docs/IMPLEMENTATION_CHECKLIST.md` — step-by-step delivery checklist
- `docs/CURRENT_STATE.md` — crash-safe current checkpoint and exact next action
- `docs/PROGRESS_LOG.md` — pages visited and operations performed
- `docs/PROJECT_DAWN_PENDING_QA.txt` — compact remaining Admin/storefront test sets
- `PROJECT_DAWN_NEW_CHAT_PROMPT.txt` — short cross-account continuation prompt
- `docs/PARTNER_CHECKLIST.md` — concise partner-facing status source
- `output/pdf/project-dawn-partner-checklist.pdf` — rendered partner checklist
- `PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md` — portable master handoff for a new
  Codex task or machine
- `PROJECT_DAWN_MASTER_PROMPT.md` — canonical migration/recovery prompt kept in
  sync with the portable handoff
- `docs/SHOPIFY_PRODUCT_MODEL.md` — product, variant, SKU and inventory rules
- `docs/SHOPIFY_CATALOGUE_ENTRY_GUIDE.md` — copy-ready fields and upload
  folders for the five current T-shirt Drafts
- `BRAND_FOUNDATION.md` — DAWN brand and visual direction

## Secrets

Commit only placeholders from `.env.example`. Real Shopify tokens, client
credentials, admin credentials and payment keys must remain in ignored local
files or the hosting platform's encrypted environment settings. Never expose a
private Storefront token or Shopify Admin client secret through `NEXT_PUBLIC_*`.
