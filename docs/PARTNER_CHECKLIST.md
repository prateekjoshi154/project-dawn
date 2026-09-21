# Project Dawn - Partner Delivery Checklist

Status date: 21 September 2026

## Completed

- **DONE - Phase 1: Storefront and infrastructure.** DAWN is live at
  `dawnclothing.in` on Cloudflare with Shopify Headless, Cloudflare DNS and
  working Zoho email.
- **DONE - Phase 2A: Commerce build and preview QA.** BAG/cart, hosted checkout,
  inventory limits, stock/error recovery, cancellation/restocking and the
  checkout inventory-race tests passed on the test branch. QA stock is zero.
- **DONE - Phase 2B: Shopify Admin foundation.** India market, checkout,
  customer-account controls, Gurugram fulfilment, shipping and authenticated
  notifications are configured.
- **DONE - Production commerce.** Shopify Cart, hosted checkout and the
  inventory-safe product/BAG flows are enabled in production.
- **DONE - Reviews.** Custom Judge.me review collection, manual moderation and
  R2-backed optional customer photos are live without a Shopify theme widget.
- **DONE - Marketing foundation.** Ads are running; Meta Pixel, Google Search
  Console and the current SEO pass are complete.

## To be done

- **TO BE DONE - Operations.** Finalize legal/GST, vendor/courier, payment,
  settlement, real refund and final-catalogue/inventory checks.
- **TO BE DONE - Iteration.** Continue owner-approved storefront/admin/content
  refinements, preserving current commerce, reviews, analytics and SEO.

Use a dedicated preview branch for new code, then merge only the reviewed
commit into `main`. Do not bulk-stage local assets, exports or temporary files.
