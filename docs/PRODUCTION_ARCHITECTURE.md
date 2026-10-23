# DAWN production architecture

## System ownership

| Capability | Owner |
| --- | --- |
| Storefront design, animation and rendering | Next.js |
| Frontend hosting and Git builds | Cloudflare Workers via OpenNext |
| Products, variants, prices and inventory | Shopify |
| Cart, discounts, checkout and payments | Shopify |
| Orders, customers, returns and fulfilment | Shopify native admin |
| Product and marketing images/files | Shopify Files/CDN |
| Homepage sections and promo blocks | Shopify metaobjects |
| Editorial and landing pages | Shopify pages and metaobjects |
| Header/footer navigation | Shopify menus |
| Optional simplified content controls | DAWN `/admin` panel |
| Product reviews and moderation | Judge.me API and Judge.me dashboard |
| Customer review-photo bytes | Cloudflare R2 `REVIEW_IMAGES` binding |
| Public storefront page-view analytics | GA4 browser tag, measurement ID `G-HQN684QX76` |

There is no DAWN-owned commerce database. Cloudflare D1, Cloudflare Access and
ImageKit are not part of this architecture.

## Isolated Magic Checkout trial (not production)

Branch `codex/razorpay-magic-checkout` adds an opt-in provider-managed Shopify
Magic adapter and an owner-only `/admin/checkout` Native/Magic switch. The
existing live checkout remains the production baseline; no deployment or main
promotion is part of this trial. The switch uses private Shopify metaobjects
isolated per website hostname, not shared storefront content. Runtime flag and
credentials are also required; the default is native checkout. See
`docs/RAZORPAY_MAGIC_CHECKOUT.md` for payment verification, performance boundaries
and remaining account-linking/commerce acceptance tests.

## GA4 tracking boundary

The Google & YouTube Shopify channel is connected to the Dawn Clothing GA4
property for Shopify-owned surfaces. The headless DAWN storefront loads the
same property ID once via `next/script` in `AppShell` after hydration; the
`/admin` branch returns before the tag is rendered. GA4 enhanced measurement
handles page loads and browser-history navigation. Do not add a second GA4
pixel or script to the storefront, or duplicate page views may result.

The browser requests Google's tag and sends measurement beacons directly to
Google. No Worker endpoint, Worker subrequest, R2 operation, Shopify catalogue
read, availability check, cart mutation or checkout handoff was added. The
third-party browser work is asynchronous but its exact speed cost requires a
live browser trace; do not claim zero milliseconds. Shopify-hosted checkout is
outside this headless layout and remains Shopify's tracking responsibility.

## Release gates

1. The browse-only release exposes the storefront and approved zero-stock
   catalogue but does not expose working cart, checkout, payment or order
   actions.
2. The pre-inventory commerce build uses provisional products for Shopify Cart
   API, hosted-checkout handoff and failure-state implementation. This build and
   its stock-race tests are complete on the preview branch; temporary QA stock
   is reset to zero and overselling remains disabled. The verified `/cart`
   compatibility behavior still requires an approved production promotion.
3. Pre-launch hardening and the custom content panel can be completed before
   physical inventory exists. The panel is content-only and has no access to
   Shopify commerce operations.
4. The official transactional release requires the final vendor catalogue,
   real inventory and weights, payments/KYC, shipping, taxes, policies,
   notifications, repeated test orders and one small real payment/refund.
5. The production domain is connected only after the Cloudflare preview passes
   and every Zoho email DNS record has been preserved.
6. The reviewed release was promoted to `main`; future changes continue on
   `codex/shopify-headless-migration` and are promoted only after owner review.
7. Production cart and checkout are enabled. A controlled live order/refund and
   final catalogue smoke remain operational release gates; disable the flags and
   return to the test branch if either exposes a commerce failure.

Current gate status: production is live on Worker version
`b3f07983-8945-4d39-9870-7334630c7460`. Cart and hosted-checkout handoff,
negative gateway cases, inventory reservation, cancellation/restocking,
stale-cart recovery and the hosted-checkout stock race passed before release.
The active Worker preserves all required secrets and Admin bindings and exposes
both commerce flags as `true`. A final low-value live payment/refund, final
catalogue/inventory smoke, and operational/marketing completion remain.

## Storefront data flow

1. DAWN staff manage commerce in Shopify's native admin.
2. Next.js retrieves products, collections, pages, menus and metaobjects from
   Shopify's Storefront API.
3. Product, collection and editorial routes are statically generated and
   cached. Revalidation refreshes content without a code deployment.
4. The browser uses Shopify's Cart API for live cart mutations.
5. Checkout redirects to Shopify's hosted checkout and the configured payment
   provider.
6. Images are delivered from Shopify's CDN.

## Custom content panel

## Reviews and customer media

- The custom storefront renders review UI and does not load the Judge.me
  Shopify theme widget or app embed.
- The server retrieves and submits reviews through Judge.me. The private token
  stays in Worker secrets and is supplied as `api_token` in the POST body;
  Judge.me may process a newly submitted review asynchronously before it is
  visible for moderation.
- Optional review photos are validated and put into R2. They are read through
  same-origin Worker routes, so the bucket does not need public access. The
  resulting same-origin URL is associated with the Judge.me review.
- Review titles are optional. The review card must not reserve heading space
  when a title is blank.
- The floating Add to Bag component is a portal-rendered presentation layer. It
  must call the existing product add action rather than duplicate any cart,
  inventory, maximum-bag or checkout logic.

The `/admin` workspace is separate from commerce operations. It may create,
edit, reorder, duplicate, hide, preview and publish approved section types;
manage landing pages and SEO fields; configure presentation for existing
Shopify collections; and connect pages to Shopify navigation.

Section components, layouts and animation systems remain code-controlled in
Next.js. Content values and composition are stored in Shopify. Creating a
completely new component or animation still requires reviewed code.

The panel uses an HMAC-signed, short-lived `HttpOnly`, `Secure` in production,
`SameSite=Strict` session cookie, CSRF and same-origin enforcement, login
throttling and server-side owner/editor/viewer role checks. Shopify Admin API
credentials remain server-only. Missing session, password, allowlist or Admin
API configuration fails closed.

The implemented content plane stores images in Shopify Files/CDN, approved
sections in publishable `dawn_content_section` metaobjects, private rollback
snapshots in `dawn_content_revision` metaobjects, product-card presentation in
the `dawn.card_image` and `custom.badge` product metafields, editorial content in Shopify Pages and
the primary menu in Shopify navigation handle `dawn-main-menu`. Normal
storefront reads are cached for five minutes and fall back to the existing
code-controlled visuals if content is absent or unavailable. Layout, component
types, animations and responsive rules remain code-controlled.

Generic clothing destinations use `/shop/[handle]`, where `handle` is an
existing published Shopify collection. The collection remains the only source
of product membership and collection SEO. An optional `dawn_content_section`
record keyed as `shop/{handle}` supplies only desktop/mobile Shopify Files
references, heading, introduction, layout and visibility. This reuses the
existing model and adds no database, scope or storefront client bundle.
Ordered sub-collection sections use the same record with `collection_group` and
read current product collection memberships from the existing catalogue query.
No product is copied or mutated; first configured group wins if memberships
overlap.
The fixed `/shop/t-shirts` and `/shop/hoodies` routes consume the same optional
presentation record while preserving their existing live product-category
filters. Owner-only custom-presentation removal uses Shopify's
`metaobjectDelete`; it never deletes a collection, product, inventory record or
File.

The product-card selector can write only the two presentation metafields and can
choose only media already attached to that product. The admin API module has no
product-create/update, variant, price, inventory, order, customer, fulfilment or
payment operations. Live Storefront availability, BAG and checkout requests
remain uncached and unchanged.

The Shopify Admin API 2026-07 integration uses owner type inside the metafield
definition identifier, reads Page SEO from the standard global metafields and
finds `dawn-main-menu` through the Admin `menus` connection. Shopify Pages are
content storage; DAWN remains their public renderer. Owner-only Page deletion is
permanent and requires an explicit browser confirmation.

## Secret boundaries

- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` and
  `SHOPIFY_STOREFRONT_API_VERSION` are non-secret deployment constants defined
  in `wrangler.jsonc`; every upload recreates them automatically.
- `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` is a public Storefront token intended
  for browser access.
- `SHOPIFY_ADMIN_CLIENT_ID` is non-sensitive plaintext configuration.
  `SHOPIFY_STOREFRONT_PRIVATE_TOKEN`, `SHOPIFY_ADMIN_CLIENT_SECRET`,
  `ADMIN_SESSION_SECRET` and `ADMIN_PASSWORD` are server-only Cloudflare
  Secrets. Dev Dashboard credentials are exchanged for short-lived Admin API
  tokens and renewed automatically.
- `SHOPIFY_ADMIN_API_TOKEN` is supported only as a legacy static-token fallback.
- `wrangler.jsonc` sets `keep_vars: true` so dashboard-managed runtime values
  remain attached to Git-built preview versions. The four genuine secret names
  are declared as required, making uploads fail before activation when one is
  missing. Values never enter Git.
- `ADMIN_ALLOWED_EMAILS`, `ADMIN_OWNER_EMAILS` and optional viewer emails are
  plaintext configuration. The actual `ADMIN_PASSWORD` stays encrypted and is
  digest-compared in constant time without being returned to the browser.
- Production payment credentials are configured inside Shopify. The isolated
  Magic trial additionally requires a server-only Razorpay secret in its trial
  environment, never in source control or browser code.
- DAWN content and rollback schemas are merchant-owned Shopify definitions.
  Bootstrap creates only missing definitions and re-queries all four content
  models before reporting readiness; repeated checks are idempotent.
- Admin routes do not prefetch sibling Shopify-backed pages. This avoids
  speculative Admin API work without adding a cache or persistence layer.
- Parallel Admin reads share one in-flight client-credential exchange, and the
  Shop pages workspace combines its three read models into one Shopify GraphQL
  request. This reduces cold-start latency without adding application storage.
- Admin mutation buttons use server-action pending state and disable on the
  first submission, preventing duplicate writes during Shopify latency.
- Owners can permanently delete a Content section plus only its matching
  private revision snapshots. Uploaded Shopify Files are retained because they
  may be referenced elsewhere; products, collections and commerce data are
  outside this cleanup path.
- Responsive hero media uses one editable copy overlay above a desktop/mobile
  `<picture>`. Full-width Shop and collection-group banners, Home Promotion,
  Afterlight Hero and Studio Hero follow this pattern; card and split layouts
  intentionally keep their separate composition.
- `.env.local` and `.dev.vars` remain ignored.
- `SHOPIFY_CART_ENABLED` and `SHOPIFY_CHECKOUT_ENABLED` are explicit reviewed
  production variables, both set to `true` in `wrangler.jsonc` and verified on
  the active Worker. Preview URLs also enable the tested commerce flow by
  hostname. Changing either flag requires a reviewed release decision.

## Hosting

Full-stack Next.js is deployed to Cloudflare Workers through
`@opennextjs/cloudflare`. The minimal `wrangler.jsonc` contains only the
OpenNext entry point, static assets, compatibility settings and observability.
It contains no D1 binding, Access policy, custom route or secret value.

## Remaining release boundary

`/shop/[handle]`, T-Shirts/Hoodies presentation and ordered collection groups
are Shopify-collection backed. The bare `/shop` NEW DROP route still returns all
Storefront products and must be changed before launch to one dedicated published
Shopify collection such as `new-drop`. DAWN Admin will not own membership; new
products enter or leave NEW DROP only through Shopify collection assignment.
