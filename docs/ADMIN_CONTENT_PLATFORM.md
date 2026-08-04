# DAWN content platform

## Boundary

`/admin` is a presentation-only workspace inside the existing Next.js /
Cloudflare application. It does not have product creation, variant, price,
inventory, order, customer, fulfilment or payment controls. Those operations
remain exclusively in Shopify Admin.

The panel can:

- upload desktop/mobile banners to Shopify Files/CDN;
- create, edit, reorder, duplicate, hide, restore and publish approved Home,
  Studio and Afterlight sections;
- select one existing Shopify product-media image for each storefront card;
- create and edit simple Shopify editorial pages and SEO text;
- link and reorder pages, Shopify collections and approved HTTPS destinations
  in the DAWN menu;
- preview draft section data on the real storefront layouts while signed in;
- restore private revision snapshots created before edits and hides.

## Shopify storage

There are no folders that must be created in Shopify. Shopify Files provides a
flat media library and CDN. The section metaobject stores the file reference and
its semantic use (`page`, `section_type`, order, copy, CTA and visibility).

| Record | Purpose |
| --- | --- |
| `dawn_content_section` metaobject | Approved editable section content and file references |
| `dawn_content_revision` metaobject | Private rollback snapshots |
| `dawn.card_image` product metafield | Presentation-only card image reference |
| Shopify Page | Editorial page copy and SEO |
| `dawn-main-menu` Shopify menu | Public navigation |
| Shopify Files | Banner and section media delivered from Shopify CDN |

The owner-only **Create or verify models** action in `/admin/settings` creates
the definitions once. Routine admin edits then write records directly to
Shopify and do not need a Git push or Cloudflare deployment. Code-defined
layouts, components, animations and new section types still require a reviewed
code release.

The two GraphQL-created metaobject definitions are merchant-owned so they remain
visible and editable in Shopify Admin. Their inputs specify only Storefront
access; Shopify reserves explicit Admin access for `$app:` definitions. The
Settings page shows live Ready/Missing state for both definitions and the
product-card metafield. Bootstrap creates only missing models and reports
success only after a fresh query confirms 3/3.

Admin navigation and preview links disable automatic route prefetch. Unopened
sections therefore perform no speculative Shopify reads; selected sections
still load current data directly without a cache or additional storage layer.

## Required server-only configuration

Set these only in ignored local configuration and Cloudflare encrypted secrets
or server variables. Never add a Shopify Admin token or admin credential under
`NEXT_PUBLIC_*`.

Configure the Shopify Admin client ID, allowed emails and owner emails as
Cloudflare **Plaintext** variables. Configure the Shopify Admin client secret,
admin session secret and actual admin password as Cloudflare **Secret** values.
Sensitive names are declared in `wrangler.jsonc` under `secrets.required`, so
Wrangler refuses a deploy or version upload if one is missing. Only names enter
Git; secret values remain encrypted in Cloudflare. `keep_vars: true` separately
protects dashboard-managed variables such as email allowlists and commerce
flags from being deleted.

The existing site URL, Shopify store domain and Storefront API version remain
plaintext because they are public configuration, not credentials. Their exact
values are source-controlled in `wrangler.jsonc`, so every upload recreates
them instead of relying on dashboard-only state.

```text
SHOPIFY_ADMIN_CLIENT_ID
SHOPIFY_ADMIN_CLIENT_SECRET
SHOPIFY_ADMIN_API_VERSION=2026-07
ADMIN_SESSION_SECRET
ADMIN_PASSWORD
ADMIN_ALLOWED_EMAILS
ADMIN_OWNER_EMAILS
ADMIN_VIEWER_EMAILS
```

Dev Dashboard apps use the client ID and secret to obtain a short-lived Admin
API token. The server caches it only until shortly before expiry and renews it
automatically; a `401` triggers one forced renewal and retry. The optional
`SHOPIFY_ADMIN_API_TOKEN` variable remains supported only for legacy static-token
apps. Do not configure both methods unless deliberately migrating.

`ADMIN_SESSION_SECRET` must contain at least 32 unpredictable characters.
`ADMIN_PASSWORD` is the exact password entered on the login form, must contain
12–256 characters and must be saved as a Cloudflare Secret. Do not store a hash
and do not enter the password in Git or chat. The Worker compares SHA-256
digests in constant time without logging or returning the configured password.

For preview testing, use the stable branch URL:
`https://codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev/admin`.

`ADMIN_ALLOWED_EMAILS`, `ADMIN_OWNER_EMAILS` and `ADMIN_VIEWER_EMAILS` are
comma-separated lowercase email addresses. Every owner/viewer must also appear
in `ADMIN_ALLOWED_EMAILS`; allowed users not assigned another role are editors.

## Shopify access

The server-only Dev Dashboard app must be limited to these required scopes:

```text
read_products,write_products,
read_metaobjects,write_metaobjects,
read_metaobject_definitions,write_metaobject_definitions,
read_files,write_files,
read_content,write_content,
read_online_store_navigation,write_online_store_navigation
```

`write_products` is required by Shopify to write the presentation-only product
metafield. The code has no product/variant/price mutation. Do not grant
inventory, order, customer, fulfilment or payment scopes. The existing Headless
Storefront token must remain able to read product listings, inventory,
content/navigation and public metaobjects/metafields.

After changing scopes, release a new app version and approve the updated scopes
on the installed DAWN app. Client credentials remain encrypted; generated
24-hour access tokens are never copied into configuration.

## Security model

- Eight-hour HMAC-signed session; `HttpOnly`, `SameSite=Strict`, `Secure` in
  production.
- Server-side allowlist and owner/editor/viewer authorization on every action.
- CSRF token and same-origin verification for every mutation.
- Best-effort per-runtime login throttling. Add Cloudflare rate limiting/WAF at
  `/admin/login` before broad exposure for globally consistent edge limiting.
- Admin pages are private/no-store, non-indexable and frame-blocked.
- Missing password/session configuration fails closed at sign-in; missing Admin API configuration
  disables content operations without exposing token values.
- Uploaded image formats are restricted and capped at 12 MB.
- Page HTML written by this panel is escaped; storefront page rendering strips
  markup before display.

## Content mapping and fallback

Home supports `hero`, `manifesto`, `world_card`, `takeover` and `promo` blocks.
Studio supports `hero`, `hero_image`, `look` and `material`. Afterlight supports
`hero`, `movement` and `manifesto`. Unknown combinations are stored safely but
are not rendered until code explicitly supports them.

Published content/menu/page reads use a five-minute cache and fall back to the
existing repository visuals and navigation if Shopify content is empty or
temporarily unavailable. Admin save actions request route revalidation. Live
catalogue availability, BAG and checkout operations continue using their
existing uncached safeguards.

Shopify Pages are the storage layer only: customers view them through DAWN's
`/pages/[handle]` route. Editors can change page copy without Git or a deploy;
owners can permanently delete a Page only after a browser confirmation. Page
SEO is read from Shopify's `global.title_tag` and `global.description_tag`
metafields. Product-card image saves are immediate and have no publish step;
the public `dawn.card_image` definition makes the selected Shopify media
readable by the Storefront API. Admin saved/error notices clear after 5.5
seconds.

## Preview QA before deployment

1. Configure secrets and minimum scopes on the test-branch Cloudflare preview.
2. Sign in as owner and run **Create or verify models** once.
3. Verify owner/editor/viewer permissions and failed-login throttling.
4. Upload desktop/mobile test banners, preview, publish, hide, restore and
   rollback; confirm existing animation and responsive layout remain intact.
5. Select different existing product images and confirm cards change while
   product galleries, variants and inventory remain unchanged.
6. Create a draft/published page, add/reorder/remove its menu link and link the
   intended Polos, DAWN Original and DAWN Street Shopify collections.
7. Re-run zero-stock card, M-size fallback, product page, BAG and hosted checkout
   regression checks. No admin action should change stock.
8. Remove or hide test content. Keep `main` frozen until owner review and the
   complete preview matrix pass.
