# DAWN content platform

## Boundary

Trial-branch exception: `codex/razorpay-magic-checkout` adds an owner-only
`/admin/checkout` Native/Magic preference. It writes only a private setting
isolated by website hostname; it cannot edit orders, stock, prices or payment
credentials. Main/live has not received this trial. See
`RAZORPAY_MAGIC_CHECKOUT.md` for activation gates and environment isolation.

`/admin` is a presentation-only workspace inside the existing Next.js /
Cloudflare application. It does not have product creation, variant, price,
inventory, order, customer, fulfilment or payment controls. Those operations
remain exclusively in Shopify Admin.

The panel can:

- upload desktop/mobile banners to Shopify Files/CDN;
- create, edit, reorder, duplicate, hide, restore and publish approved Home,
  Studio and Afterlight sections;
- permanently remove an approved Content section and its rollback history as an
  owner-only, browser-confirmed action;
- select one existing Shopify product-media image for each storefront card;
- edit the short Shopify-backed badge shown on each product card;
- present any existing published Shopify collection at `/shop/[handle]` with
  an optional responsive banner, heading, introduction and approved layout;
- order line collections inside a Shop page with optional responsive banners;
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
| `custom.badge` product metafield | Short presentation label on product cards |
| Shopify Collection | Product membership, collection SEO and `/shop/[handle]` source |
| Shopify Page | Editorial page copy and SEO |
| `dawn-main-menu` Shopify menu | Public navigation |
| Shopify Files | Banner and section media delivered from Shopify CDN |

The owner-only **Create or verify models** action in `/admin/settings` creates
the definitions once. Routine admin edits then write records directly to
Shopify and do not need a Git push or Cloudflare deployment. Code-defined
layouts, components, animations and new section types still require a reviewed
code release.

Mutation buttons disable while their server action is pending, so a slow
Shopify response cannot create a second record from repeated clicks. Permanent
Content cleanup removes that section and its matching private revision records;
uploaded Files remain available because another section may reuse them.

Shop pages deliberately reuse `dawn_content_section`: their `page` value is
`shop/{collection-handle}` and their section type is `shop_banner`,
`shop_split` or `shop_text`. Ordered line collections reuse the same model with
`collection_group`; no group-specific model or storage layer is added. The collection itself,
its publication and its products remain Shopify-only. Uploading a banner from
DAWN Admin runs Shopify's staged upload and `fileCreate` flow, so the asset is
stored in Shopify Files/CDN automatically before its reference is saved.

The two GraphQL-created metaobject definitions are merchant-owned so they remain
visible and editable in Shopify Admin. Their inputs specify only Storefront
access; Shopify reserves explicit Admin access for `$app:` definitions. The
Settings page shows live Ready/Missing state for both definitions and the two
product-card metafields. Bootstrap creates only missing models and reports
success only after a fresh query confirms 4/4.

As of 7 August 2026, the bootstrap additionally creates/checks public product
content metafields for material, fit, care and product details. The current
success condition is therefore 8/8; the 4/4 count above is historical.

Admin navigation and preview links disable automatic route prefetch. Unopened
sections therefore perform no speculative Shopify reads; selected sections
still load current data directly without a cache or additional storage layer.

Live checkpoint: Settings/model bootstrap passed on test-branch commit
`cee1fe1`, including 3/3 Ready status, refresh persistence and repeated
idempotent verification.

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
read_online_store_navigation,write_online_store_navigation,
read_discounts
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

Discount presentation is Shopify-only. Add the customer-invisible `storefront`
tag to an active Shopify discount to show its Shopify title, short summary and
code/automatic status on product pages and in BAG. Discounts without that tag
(including private influencer codes and DAWN Exclusive) remain hidden from the
public offer cards but can still apply through Shopify. The DAWN Content Admin
does not create or manage discount presentation records. Shopify remains
authoritative for eligibility, combinations, application and checkout totals.
Studio supports `hero`, `hero_image`, `look` and `material`. Afterlight supports
`hero`, `movement` and `manifesto`. Admin presents only these named combinations
and rejects mismatched page/type values server-side.

Hero-style content uses one editable text overlay above responsive desktop and
mobile media. This includes full-width Shop/collection-group banners, Home
Promotion and Afterlight Hero; Studio Hero also honors its mobile asset. Cards
and split layouts deliberately retain their existing side-by-side/below-media
composition rather than forcing every image into a hero.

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
readable by the Storefront API. The same form writes the short public
`custom.badge` label; products, inventory and product media are not edited.
Admin saved/error notices clear after 5.5 seconds.

`/admin/shop-pages` reads existing Shopify collections and never creates or
updates them. A published collection is immediately available at
`/shop/[handle]`; without custom presentation it uses Shopify's title and
description. A saved public presentation adds the selected responsive banner
and layout. Text-only hides stored banner media without deleting the recoverable
Shopify File. The product grid always comes from current collection membership.
After a save, the editor shows separate labelled desktop and mobile thumbnails
so both responsive Shopify Files references can be verified without reopening
the storefront preview.
The same Shop pages screen includes the fixed `/shop/t-shirts` and
`/shop/hoodies` routes. They prefer dedicated same-named Shopify collections
and retain the earlier product-category fallback until those collections exist;
Admin controls only optional copy, layout and desktop/mobile presentation.
Owners may remove a custom presentation after confirmation. This
deletes only its DAWN metaobject and returns the route to its code/Shopify
fallback; collections, products, inventory and Shopify Files are untouched.
When Shopify has no collections, Admin shows the exact Shopify-first setup
steps. The workspace retrieves collections, presentations and revisions in one
GraphQL request. Concurrent Admin reads also share a single in-flight
client-credential exchange, reducing cold-start work without a cache or new
storage layer. Shopify API errors are shown to authenticated users without
returning credentials.

Optional Shop page collection sections are stored as `collection_group`
records in the same `dawn_content_section` model. Each record references one
`/shop/{collection-handle}`, display order, copy and optional desktop/mobile
Shopify Files. Storefront grouping reads each product's current Shopify
collection directly, so it need not also be a member of the parent page
collection. Moving a product in Shopify updates the page without copying or
re-saving it in DAWN Admin. A product assigned to multiple configured groups
appears in the first ordered group only. Removing a group deletes only its
presentation record. Group titles are headings, not product-card tags.

Home Content now separates approved fixed slots from repeatable showcase cards.
Fixed single slots remain editable in place and reject accidental duplicates.
**Add a showcase banner** creates a linked responsive image-and-copy card with
ordering, owner removal and six semantic positions: below Hero, above/below
Products, below DAWN Worlds, or above/below Afterlight. Each content record
retains only its two newest private rollback snapshots; older snapshots
are trimmed after a successful edit and are never read by the storefront.

Signed Admin Preview Page links intentionally render saved draft presentations
and collection sections. This override exists only after a valid Admin session
is confirmed for `dawn-preview=1`; normal public routes continue through the
Storefront API and exclude draft or hidden records.

## Preview QA before deployment

1. Configure secrets and minimum scopes on the test-branch Cloudflare preview.
2. Sign in as owner and run **Create or verify models** once; confirm 8/8 and
   repeat once to confirm the operation is idempotent.
3. Verify owner/editor/viewer permissions and failed-login throttling.
4. Upload desktop/mobile test banners, preview, publish, hide, restore and
   rollback; confirm existing animation and responsive layout remain intact.
5. Select different existing product images and badges; confirm cards change
   while product galleries, variants and inventory remain unchanged.
6. Create a draft/published page, add/reorder/remove its menu link and link the
   intended Polos, DAWN Original and DAWN Street Shopify collections.
7. Create a temporary Shopify collection, verify `/shop/[handle]`, upload
   desktop/mobile banners, switch all three layouts, hide/publish, restore one
   revision and confirm collection-product changes appear automatically.
8. Configure DAWN Original, Polos and DAWN Street as ordered sections on the
   T-Shirts page; confirm headings, optional responsive banners, product order
   without collection-title card tags on desktop/mobile.
9. Re-run zero-stock card, M-size fallback, product page, BAG and hosted checkout
   regression checks. No admin action should change stock.
10. Remove the temporary custom presentation in DAWN Admin first, then delete
   the temporary collection in Shopify. Keep `main` frozen until owner review
   and the complete preview matrix pass.

Live QA status on 5 August 2026: Settings/model bootstrap and Product Cards
passed on test-branch commit `cee1fe1`. Product Cards also passed automatic
discovery and card-image selection for a newly created Shopify product. Pages
also passed, including permanent cleanup of the temporary page. The first Shop
pages check correctly found zero Shopify collections; the explicit empty-state
and reduced read/auth follow-up is pushed for preview QA.

Live QA status on 6 August 2026: commit `ed4b71e` is pushed; Settings 4/4 and
Product Cards passed. Content/Shop QA exposed repeat-click duplicates and
below-image full-width banner copy. Pushed commit `b11e84f` adds pending submit
locks, owner-only Content/revision cleanup and responsive hero overlays. Build,
TypeScript, all five safeguards and lint pass. Continue with the compact pending
matrix in `docs/PROJECT_DAWN_PENDING_QA.txt`.

Product-field expansion on 7 August 2026 adds the four public product-content
definitions above. The original 4/4 Admin pass remains historical; confirm the
new 8/8 status before continuing the remaining Admin QA sets. Product prices,
discounts, variants, inventory and orders remain Shopify-only.

Admin QA update on 9 August 2026: Sets 1 and 3 passed. The local Set 2/4
correction adds the repeatable Home cards, independent collection groups,
two-version retention and mobile card cleanup described above. Home and `/shop`
prefer `new-drop`; fixed routes prefer `t-shirts` and `hoodies`, with safe
fallbacks until those collections exist. TypeScript, optimized build, all five
safeguards and lint pass. Focused preview QA remains pending after branch push.
