# Clothing Brand Website — Product and Security Plan

## Current release status — 21 September 2026

The headless DAWN storefront is live. `main` is currently `98ae1a3`, including
the reviewed custom Judge.me/R2 review flow and floating Add to Bag refinement.
Production cart and Shopify checkout handoff are enabled. Ads are running;
Meta Pixel, Google Search Console and the current SEO pass are complete.
Remaining work is post-launch refinement plus final controlled payment/refund
and catalogue/inventory operations—not a migration or initial-launch build.

## Product direction

- Build a fast, editorial storefront that makes the brand memorable and the path to purchase obvious.
- Treat mobile as the primary shopping experience.
- Use the reference sites to define the visual language, while keeping the implementation and brand expression original.
- Assume an India-first, global-ready launch until the market, currency, shipping regions, and payment provider are confirmed.

## Core product surfaces

- Home: campaign story, new arrivals, best sellers, brand promise, social proof, and email capture.
- Shop and collection pages: filters, sorting, search, pagination or progressive loading, and product cards.
- Product detail: gallery, variants, size guide, fit/material details, availability, delivery estimate, returns, and related products.
- Cart and checkout: clear totals, delivery information, discount handling, payment handoff, and recoverable errors.
- Brand pages: About, journal/editorial, contact, shipping, returns, privacy, terms, and FAQ.
- Account/order tracking: optional for the first release; guest checkout should remain available.

## Frontend/backend boundary

- Frontend owns presentation, accessible interactions, local cart UI, and non-sensitive public data.
- Backend owns product and inventory data, pricing validation, discount rules, orders, customer records, shipping/tax calculations, payment-session creation, and webhook processing.
- The browser never receives database credentials, payment secrets, signing secrets, admin tokens, or privileged API keys.
- All totals and order state are recalculated and validated on the server before payment confirmation or fulfillment.

## Security baseline

- Use environment-managed secrets and secret rotation; commit only safe placeholders.
- Apply least-privilege access, server-side authorization, input validation, output encoding, secure cookies, CSRF protection where applicable, rate limiting, and audit logging.
- Add security headers including a strict Content Security Policy, HSTS, frame protections, referrer policy, and restrictive permissions policy.
- Protect admin and operational routes with strong authentication, MFA support, role-based access, and separate production credentials.
- Minimize personal data, encrypt data in transit and at rest where supported, define retention rules, and avoid logging payment or sensitive personal data.
- Run dependency auditing, static checks, secret scanning, and security-focused tests before release.
- Document a threat model and incident-response path; no internet-facing system can honestly be guaranteed “hacking free.”

## Payment security

- Use a hosted or provider-controlled payment flow so raw card data does not pass through the application.
- Create payment sessions only on the backend after server-side cart and price validation.
- Verify webhook signatures, enforce idempotency, validate event ownership, and update orders only from trusted provider events.
- Never treat a client redirect or browser success message as proof of payment.
- Keep checkout, success, failure, and retry states explicit and tamper-resistant.
- Store provider references and transaction status, not card numbers, CVV, or unnecessary payment details.
- Add replay, duplicate-event, amount-mismatch, expired-session, refund, and interrupted-payment tests.

## Reach and growth foundation

- Semantic, crawlable pages with metadata, canonical URLs, sitemap, robots rules, structured product data, and social previews.
- Fast mobile performance, optimized image delivery, accessible markup, and resilient loading states.
- Search-friendly collection and product copy, editorial content, internal linking, and shareable campaign pages.
- Privacy-conscious analytics for acquisition, product views, add-to-cart, checkout start, purchase, refunds, and conversion funnels.
- Email capture with consent, abandoned-cart capability only after the consent and provider choices are confirmed, and clear unsubscribe handling.
- Instrument errors and operational events without exposing customer or payment data.

## Delivery phases

1. Analyze references, audience, market, product catalog, and brand positioning. Initial foundation documented in `BRAND_FOUNDATION.md`.
2. Freeze the design system, sitemap, commerce flows, threat model, and data model.
3. Build the storefront and responsive shopping experience.
4. Build backend commerce services, admin-safe boundaries, order handling, and payment integration.
5. Add SEO, accessibility, analytics, content, and performance improvements.
6. Run security, payment, browser, failure-mode, and deployment validation before launch.

## Current release roadmap

The browse-only storefront, Shopify catalogue connection, Cloudflare production
deployment, custom domain, DNS migration, Zoho mail continuity and canonical
`www` redirect are complete. The current Shopify catalogue is provisional while
the vendor, physical samples, artwork and colourways are finalized.

| Phase | Scope | Estimate | Status |
| --- | --- | ---: | --- |
| Phase 1 — Browse-only soft launch and infrastructure | Shopify catalogue, Cloudflare Git deployment, production domain, DNS, Zoho mail and canonical redirect | Complete | Complete |
| Phase 2A — Pre-inventory commerce build and testing | Shopify Cart API, persistent cart UX, hosted checkout handoff, stock/error handling and controlled checkout QA | Final release step only | Implementation and QA complete; `/cart` production promotion pending |
| Phase 2B — Legal and store operations | Shopify configuration, vendor/return operations, GST/legal fields and matching policies | External-input dependent | Non-blocked Admin configuration complete |
| Phase 2C — Real-payment setup | Razorpay approval, All-in-one integration, settlement review and controlled real-payment QA | External provider dependent | Video KYC submitted; approval pending |
| Phase 3A — Pre-launch hardening and custom content admin | Content-only custom-admin v1, desktop/mobile refinement, accessibility, reduced motion, performance, SEO templates, structured data and analytics validation | 3–4 focused days | Storefront regression passed; scoped app and Cloudflare runtime values configured; preserved preview rebuild, bootstrap and admin QA pending |
| Official-launch gate — Vendor and commerce finalization | Final catalogue/media/colours, real inventory and weights, shipping, taxes, policies, payment/KYC, notifications, repeat checkout testing and one small real payment/refund | 1–2 focused days plus external KYC time | Waiting for vendor and final catalogue |

The seven canonical remaining topics are: (1) Phase 2A production commerce-fix
release, (2) Phase 2C Razorpay/real payments, (3) Phase 2B legal/GST/vendor/
policies, (4) Phase 3A secure content platform, (5) Phase 3A storefront quality
and measurement, (6) final catalogue/operations, and (7) final end-to-end QA,
release and marketing. Topic (4), Phase 3A secure content platform, is now on
the test preview and awaits owner storefront regression, admin configuration/
bootstrap and admin QA; topic (5) can follow. Topics (3) and (2) wait for GST/Razorpay. Topic (6) final
catalogue/operations precedes the combined topic (1) production promotion and
topic (7) final QA/release pass.

The first owner preview pass found a shared reveal-state bug: live availability
re-renders could visually hide listing cards without removing products. Commit
`d7604bd` makes revealed state survive those updates and slightly strengthens
the truly sold-out card-only grey treatment. Commerce and product-page logic are
unchanged; the owner has now passed the corrected zero-inventory, cart and
checkout matrix.

The scoped DAWN Content Admin Dev Dashboard app is installed. Commit `a53e20c`
supports Shopify's expiring client-credential tokens without changing commerce.
Encrypted preview login/API configuration and one-time content-model bootstrap
are the next Phase 3A gate.

Cloudflare runtime values have since been configured. Wrangler now preserves
dashboard-managed values across preview uploads with `keep_vars: true`; owner
login, model bootstrap and the admin QA matrix are the next gate.

The audited deployment contract requires only the Storefront private token,
Shopify Admin client secret, admin session secret and admin password as
encrypted secrets. Client ID and email allowlists are plaintext configuration.

The wider site configuration audit confirms that public storefront constants
are source-controlled, private bindings are required/encrypted, and optional
production commerce flags are preserved while defaulting safely off.

The login configuration has been simplified after live testing showed both the
latest version URL and stable alias used the same configured build. The custom
admin now accepts the actual `ADMIN_PASSWORD` Cloudflare Secret, compares it in
constant time and removes the hash generator plus preview-host redirect. The
owner has configured that Secret and authorized the cleanup push. After the
Cloudflare build succeeds, complete login and the one-time model bootstrap.

Owner login now passes. The first live admin QA pass found three bounded
Shopify Admin GraphQL 2026-07 compatibility issues in model discovery, Page SEO
reads and navigation lookup. Their local correction also makes product-card
selection immediately Storefront-readable after bootstrap, adds explicit Page
edit/owner-confirmed delete controls and self-clearing Admin notices. Validation
passed and the owner approved that test-branch push.

The next live bootstrap isolated one merchant-owned metaobject access error.
Its local correction removes app-reserved Admin access from the two CMS model
inputs and adds visible 3/3 verification. After owner review and a focused
test-branch push, repeat only Settings/model bootstrap before proceeding one
bounded admin subset at a time. Owner review is complete and the focused push
is approved.

Keep Admin performance simple: live data remains direct from Shopify, while
Admin links disable route prefetch so unopened sections do not generate
background API work. Do not add a cache or additional storage layer unless
measured QA later proves it necessary.

Admin QA Subset 1 passed live on `cee1fe1`: configuration, model creation,
3/3 verification, refresh persistence and repeated verification all succeeded.
Product Cards subsequently passed, including automatic discovery of a newly
created Shopify product and its card-image control. Pages then passed through
permanent test-page cleanup. The approved Shop pages extension now maps
published Shopify collections to `/shop/[handle]`, stores responsive banners in
Shopify Files and reuses the existing 3/3 content models. It is pushed to the
test branch. The first live check confirmed Shopify currently has no
collections; the pushed follow-up adds a clear Shopify-first empty state and a
single-request workspace with deduplicated token exchange. Focused live Shop
pages QA is underway with a temporary Shopify collection. The pushed follow-up
adds fixed T-Shirts/Hoodies presentation controls, labelled responsive
thumbnails and owner-confirmed removal of only the DAWN presentation.

The approved local completion adds ordered Shopify collection sections to Shop
pages, so T-Shirts can render DAWN Original, Polos and DAWN Street in Admin-set
order with optional responsive banners. Shopify remains the only collection-
membership editor. Matching home cards show the configured collection label,
and `custom.badge` replaces hardcoded badge maintenance through the existing
Product Cards screen. Settings moves to 4/4 definitions. Content Admin now
offers named supported section choices instead of raw page/type/handle fields.
Commit `ed4b71e` is pushed, and live Settings 4/4 plus Product Cards passed.
Content/Shop QA then found duplicate creation on repeated slow clicks and Shop
full-banner copy below its image. Pushed commit `b11e84f` locks pending Admin
submissions, adds owner-only Content-section/revision cleanup and overlays
editable copy on responsive desktop/mobile hero media. Build, TypeScript, five
safeguards and lint pass. The compact remaining matrix is
`docs/PROJECT_DAWN_PENDING_QA.txt`; `main` stays frozen.

Before final storefront QA, change `/shop`/NEW DROP from all products to a
dedicated published Shopify collection such as `new-drop`. Shopify must remain
the only membership editor; do not hardcode products or add this to DAWN Admin.

All remaining development and QA stays on
`codex/shopify-headless-migration`; GitHub `main` remains frozen. After the
entire preview checklist, supported Razorpay test/dummy flow and final
catalogue/operations are complete, promote the exact reviewed test-branch
commit to `main` once. Smoke-test production with commerce flags off, then
enable cart and checkout for one controlled real order/refund before launch.
Fix any failure on the test branch rather than creating separate main-only
implementation commits.

Controlled provisional-catalogue checkout QA is complete and all temporary
stock is back at zero. `Continue selling when out of stock` remains disabled.

Public production checkout stays behind its release gate until the final
catalogue, real inventory, fulfilment, tax, policy, payment, notification and
end-to-end order gates pass. The estimated implementation effort is
approximately 5.5–8 focused working days; provider approval or KYC can add
calendar time.
