# DAWN current state and recovery handoff

Last updated: 28 July 2026 (IST)

This file is the first place to read after a restart, crash, laptop transfer, or
new Codex task. It records completed work, the exact stopping point, and the
next safe action. It must never contain tokens, passwords, customer data, or
other secrets.

## Resume in this order

1. Read this file.
2. Read `docs/IMPLEMENTATION_CHECKLIST.md`.
3. Read `docs/PRODUCTION_ARCHITECTURE.md`.
4. Run `git status --short --branch`.
5. Continue only the **Exact next action** below.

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
- The automatic non-production build from this branch passed public and owner
  visual review.
- Reviewed runtime commit `849e01c` was promoted by a normal fast-forward to
  GitHub `main`; no force push or merge commit was used.
- Cloudflare automatically built and deployed that `main` commit to the active
  `dawn-clothing` Worker.
- `tmp/` is an existing untracked transferred preview folder. Do not delete,
  clean, add, or commit it without a separate review.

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
  Shopify Cart API and hosted checkout remain the next transactional phase.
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
- The custom domain and DNS remain unchanged.

Future Cloudflare configuration classification:

- Public/plain configuration: site URL, Shopify store domain, Storefront API
  version, and the public Storefront token.
- Encrypted secrets: private Storefront token, future Shopify Admin API token,
  and future content-panel session secret.
- Server-only access configuration: allowed admin emails.

## Roadmap and timing checkpoint

| Remaining phase | Estimate |
| --- | ---: |
| Remaining products, catalogue, collections and menus | 0.5–1 day |
| Shopify Cart API and hosted checkout | 1–1.5 days |
| Payments, shipping, taxes, policies and Zoho sender email | 1–2 days |
| Cloudflare preview, secrets and later domain connection | 0.5–1 day |
| Mobile/desktop QA, SEO, performance and test orders | 1–2 days |
| Custom-admin v1: sections, pages, navigation, preview and auth | 2–3 days |

- Browse-only soft launch comes first, with no order-taking.
- The existing navigation is sufficient for that preview; editable
  Shopify/custom-admin menus are completed later.
- Basic mobile smoke testing happens before the preview; deeper refinement
  follows.
- The production domain is connected only after the Cloudflare preview passes,
  and all Zoho DNS records must be preserved.
- The total estimate is 6.5–10.5 focused working days. Seven days is possible
  at the lower bound if payment/KYC and DNS introduce no external delay;
  8–10 days is the safer range.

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

## Exact next action

Perform a read-only inventory of every current Hostinger DNS record, including
all Zoho MX, SPF, verification, DKIM and DMARC records. Compare that inventory
with the public DNS audit before adding the active Cloudflare zone or changing
nameservers. Do not change DNS, attach the custom domain or alter Zoho until
the owner has reviewed the complete record-by-record migration plan.

## Verification commands

Run from the repository root:

```powershell
.\dawn.cmd npm run build
.\dawn.cmd npm test
.\dawn.cmd npm run lint
```

Do not run `npm run deploy` until the launch checklist reaches the Cloudflare
preview step and the user explicitly approves deployment.
