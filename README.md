# Project Dawn

Private source repository for **DAWN**, a modern clothing and streetwear brand
being prepared for a pan-India launch at `dawnclothing.in`.

## Current status

The original Next.js storefront, responsive pages, product galleries,
animations, mockups and artwork are intact. The retired D1, ImageKit,
Cloudflare Access and custom commerce-admin foundations have been removed.
The project is being migrated to Shopify Headless for commerce and structured
content, with Cloudflare hosting the Next.js frontend through OpenNext.

The agreed first release is a **browse-only soft launch**. Products and the
preserved storefront will be live for continuous review, while cart, checkout,
payments and the custom content panel remain disabled or clearly marked
`Coming soon`. Commerce is enabled only after Shopify checkout and payment
testing pass.

The five-product Shopify catalogue gate currently passes: 5 products,
30 variants, approved INR prices, 5 images per product and zero-stock
unavailability. Final desktop/mobile owner review, the production build and
tests, lint, and the tracked-file secret-safety audit all pass. The reviewed
recovery branch is safely published to GitHub. Its automatic non-production
Cloudflare preview passed owner review, and the exact reviewed runtime commit
was fast-forwarded to `main`. Cloudflare then built and deployed that `main`
commit automatically to 100% of the existing `dawn-clothing` Worker. Public
home and product routes pass, while checkout remains intentionally closed with
HTTP 503. The next release gate is the custom-domain/DNS step, which must copy
and preserve every Zoho email record before `dawnclothing.in` is changed.

Estimated remaining work is 6.5–10.5 focused working days:

- 0.5–1 day: remaining products, catalogue verification, collections and menus
- 1–1.5 days: Shopify Cart API and hosted checkout
- 1–2 days: payments, shipping, taxes, policies and Zoho sender email
- 0.5–1 day: Cloudflare preview, secrets and later domain connection
- 1–2 days: mobile/desktop QA, SEO, performance and test orders
- 2–3 days: custom-admin v1 for sections, pages, navigation, preview and auth

The seven-day target is possible at the lower end if external payment/KYC and
DNS work do not cause delays; 8–10 working days is the safer planning range.

## Architecture

- **Frontend:** Next.js 16 and React 19
- **Hosting:** Cloudflare Workers through the official OpenNext adapter
- **Commerce:** Shopify Storefront API, Cart API and hosted checkout
- **Commerce admin:** Shopify native admin
- **DAWN content panel:** `/admin`, limited to sections, pages and navigation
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
- `public/images/` — current website imagery and product artwork
- `source-assets/` — original editable source imagery
- `docs/PRODUCTION_ARCHITECTURE.md` — final system boundaries and data flow
- `docs/IMPLEMENTATION_CHECKLIST.md` — step-by-step delivery checklist
- `docs/CURRENT_STATE.md` — crash-safe current checkpoint and exact next action
- `docs/PROGRESS_LOG.md` — pages visited and operations performed
- `docs/SHOPIFY_PRODUCT_MODEL.md` — product, variant, SKU and inventory rules
- `docs/SHOPIFY_CATALOGUE_ENTRY_GUIDE.md` — copy-ready fields and upload
  folders for the five current T-shirt Drafts
- `BRAND_FOUNDATION.md` — DAWN brand and visual direction

## Secrets

Commit only placeholders from `.env.example`. Real Shopify tokens, admin
credentials and payment keys must remain in ignored local files or the hosting
platform's encrypted environment settings. Never expose a private Storefront
token or Shopify Admin API token through `NEXT_PUBLIC_*`.
