# Clothing Brand Website — Product and Security Plan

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

The current production architecture uses Shopify for commerce and Cloudflare
Workers for the preserved Next.js storefront. The agreed first release is a
browse-only preview with cart, checkout, payments and orders marked
`Coming soon`.

The automatic recovery-branch preview has passed owner review. The reviewed
runtime is now on GitHub `main` and Cloudflare has automatically deployed it to
the production Worker. The custom domain remains deliberately unchanged until
the Hostinger DNS inventory and all Zoho email records are copied and checked.

| Remaining phase | Estimate |
| --- | ---: |
| Activate remaining products, verify catalogue, collections and menus | 0.5–1 day |
| Shopify Cart API and hosted checkout | 1–1.5 days |
| Payments, shipping, taxes, policies and Zoho sender email | 1–2 days |
| Cloudflare preview, environment secrets and domain connection | 0.5–1 day |
| Mobile/desktop QA, SEO, performance and test orders | 1–2 days |
| Custom admin v1: sections, pages, navigation, preview and authentication | 2–3 days |

Seven focused working days is an aggressive lower-bound target. Plan for
8–10 days unless payment-provider approval, KYC, DNS and external account
configuration are already ready.
