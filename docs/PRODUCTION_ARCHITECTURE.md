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

There is no DAWN-owned commerce database. Cloudflare D1, Cloudflare Access and
ImageKit are not part of this architecture.

## Release gates

1. The browse-only release exposes the storefront and approved zero-stock
   catalogue but does not expose working cart, checkout, payment or order
   actions.
2. The transactional release requires Shopify Cart API, hosted checkout,
   payments, shipping, taxes, policies, notifications and completed test
   orders.
3. The custom content panel is not a browse-only or checkout dependency.
4. The production domain is connected only after the Cloudflare preview passes
   and every Zoho email DNS record has been preserved.

Current gate status: the automatic non-production preview passed owner review,
the reviewed runtime was fast-forwarded to GitHub `main`, and Cloudflare
automatically deployed that commit to the existing production Worker. The
custom domain and DNS have not been changed.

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

The `/admin` workspace is separate from commerce operations. It may create,
edit, reorder, duplicate, hide, preview and publish approved section types;
manage landing pages and SEO fields; and connect pages to Shopify navigation.

Section components, layouts and animation systems remain code-controlled in
Next.js. Content values and composition are stored in Shopify. Creating a
completely new component or animation still requires reviewed code.

The panel will use an encrypted, `HttpOnly`, `Secure`, `SameSite` session
cookie, CSRF protection, login throttling and server-side role checks. Shopify
Admin API credentials remain server-only. Until that authentication is
implemented, deployed `/admin` routes fail closed.

## Secret boundaries

- `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` is a public Storefront token intended
  for browser access.
- `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` and `SHOPIFY_ADMIN_API_TOKEN` are
  server-only secrets.
- Payment credentials are configured inside Shopify, not this repository.
- `.env.local` and `.dev.vars` remain ignored.

## Hosting

Full-stack Next.js is deployed to Cloudflare Workers through
`@opennextjs/cloudflare`. The minimal `wrangler.jsonc` contains only the
OpenNext entry point, static assets, compatibility settings and observability.
It contains no D1 binding, Access policy, custom route or secret.
