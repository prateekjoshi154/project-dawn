# DAWN Shopify product model

Status: all five current T-shirt prototypes have been created through the
normal Shopify Admin product form. **Cycle at Dawn Tee** is the only Active
product and is assigned only to Dawn Website/Headless for a controlled
zero-stock integration test. The other four remain unpublished Drafts.

## Ownership

Shopify owns products, variants, prices, inventory, availability, discounts,
cart, checkout, customers, and orders. The Next.js storefront controls only
the presentation and animation of this data.

## Collection storefronts

Create future clothing groups such as Joggers or Polos as Shopify collections.
Publish the collection to the Headless storefront and assign products in
Shopify, manually or with Shopify collection rules. DAWN automatically renders
the collection at `/shop/{collection-handle}`; for example, a `joggers`
collection renders at `/shop/joggers`.

DAWN Admin **Shop pages** changes presentation only: optional desktop/mobile
Shopify Files banners, heading, introduction, layout and visibility. It cannot
create collections or change collection membership, products, variants,
prices or inventory. Navigation links use `/shop/{collection-handle}`.

For a category made of several lines, assign products to line collections in
Shopify, then choose and order those collections in DAWN Admin Shop pages. The
T-Shirts page can therefore show DAWN Original, Polos and DAWN Street as
separate sections. Each selected collection loads directly and does not need to
be a subset of the parent collection. Its title is the section heading, not an
extra product-card tag. If a product belongs to multiple configured line
collections, the first Admin section wins.

Create/publish dedicated collection handles `new-drop`, `t-shirts` and
`hoodies` to control the fixed Home/Shop category routes entirely from Shopify.
Until a named collection exists, that route keeps its previous safe fallback so
an incomplete setup does not empty the preview.

## Current prototype state

- The repository contains design prototypes and local product presentation
  data. Shopify now contains Cycle at Dawn as an Active Headless-only
  zero-stock preview and four unpublished T-shirt Drafts: Metro Pulse, Night
  Transit, Skyline Anime, and Local Frequency.
- T-shirt fabric target: `230 GSM`. This owner-provided specification
  supersedes the older `240 GSM` prototype. The active site data and
  size-guide artwork now use `230 GSM`; the original unreferenced 240 GSM
  asset remains preserved locally for recovery.
- Colours and final artwork are still being developed. Use normal
  customer-facing colour names, but do not invent Shopify colour variants
  until the initial colour list is confirmed.
- The initial standard garment colours are `Black` for Cycle at Dawn, `Beige`
  for Metro Pulse, `Blue` for Night Transit, `Gray` for Skyline Anime, and
  `Red` for Local Frequency. Additional physical colourways can be added later.
- There is no confirmed sellable stock yet. Draft variants should remain at
  zero inventory until physical quantities are counted.
- `230 GSM` is fabric density, not the packed garment weight required for
  shipping. Packed weight remains pending.
- The confirmed T-shirt size run is `XS`, `S`, `M`, `L`, `XL`, `XXL`. The
  earlier `XLL` entry was a typo.

## Product defaults

- Vendor: `DAWN`
- Status during setup: `Draft`
- Sales channel during setup: Headless only after verification
- Physical product: yes
- Track quantity: yes
- Continue selling when out of stock: no
- Inventory location: the existing active India location
- Charge tax: yes, subject to the final tax/GST review
- Currency: INR
- T-shirt fabric density: `230 GSM` (provisional until the production sample
  is approved)
- Colour: each initial T-shirt Draft uses one explicit standard Shopify
  `Color` option: `Black`, `Beige`, `Blue`, `Gray`, or `Red` as mapped above.
  This makes future colour additions and swatches predictable.
- Weight: use the actual packed garment weight. Do not invent a value.
- Country of origin, HSN/HS code and tax details: confirm before publishing.

## Variant structure

Option 1: `Color`

- Initial value: the product-specific standard colour mapped above

Option 2: `Size`

- T-shirts: `XS`, `S`, `M`, `L`, `XL`, `XXL`
- Hoodie: `S`, `M`, `L`, `XL`, `XXL`

Every color-and-size combination is a separate Shopify variant with its own
Shopify-generated Variant ID and inventory relationship. Initial quantities
must come from the real physical stock count.

When a `Color` option is connected to Shopify's category metafield, select the
new standard colour entry through the connected option-value picker. Do not
rename a copied linked value as plain text. A manual rename leaves the original
metafield reference attached and Shopify rejects the save with
`Cannot set name for an option value linked to a metafield`.

## Identifier and SKU policy

The DAWN launch catalogue does not require manually assigned SKUs:

- Shopify automatically generates a Product ID for every product and a Variant
  ID for every color-and-size combination.
- The Storefront API returns these IDs. The headless cart adds the selected
  Variant ID as its merchandise identifier, and Shopify carries that variant
  through checkout, orders and inventory.
- Product handles are used for readable storefront URLs.
- Product title plus `Color` and `Size` identifies the selection in Shopify
  Admin and order operations.

SKU is an optional internal merchant code used for human inventory tracking,
stockroom labels, picking and packing, reporting, and third-party inventory or
fulfilment integrations. It is not required for the DAWN storefront, Shopify
cart, hosted checkout or ordinary Shopify-managed inventory. Shopify
Fulfillment Network and some future third-party integrations can require
unique SKUs; that requirement must be assessed before adopting one.

Do not use another custom value merely to imitate an SKU:

- Barcode is reserved for a genuine GTIN, UPC or EAN.
- Metafields store additional product content and are not a replacement for
  Shopify's native variant identity.
- Handles identify product URLs, not individual variants.

If a future operating requirement needs SKUs, use the reserved format
`DAWN-{STYLE}-{COLOUR}-{SIZE}` with unique values such as
`DAWN-CAD-BLK-XS`. Add them through Shopify Admin's bulk editor or a separately
reviewed Admin API automation. Shopify Admin bulk editing is independent of
the Headless Storefront API permissions, so the Storefront `bulk operations`
permissions must remain disabled unless the storefront code later proves a
separate need for them.

## Catalogue mapping

| Handle | Shopify title | Type | Category direction | Price | Style code |
| --- | --- | --- | --- | ---: | --- |
| `cycle-at-dawn-tee` | Cycle at Dawn Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,699 | `CAD` |
| `metro-pulse-oversized-tee` | Metro Pulse Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,799 | `MP` |
| `night-transit-oversized-tee` | Night Transit Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,899 | `NT` |
| `skyline-anime-oversized-tee` | Skyline Anime Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,899 | `SA` |
| `local-frequency-oversized-tee` | Local Frequency Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,799 | `LF` |
| `grid-heavyweight-hoodie` | Grid Hoodie | Hoodie | Apparel > Clothing > Hoodies & Sweatshirts | ₹3,299 | `GRID` |

Use Shopify's current standard taxonomy picker and choose the closest exact
category available in the admin rather than forcing the wording above.

## Product content fields

Native Shopify fields:

- Title
- Handle
- Description
- Product category
- Product type
- Vendor
- Product media and alt text
- Variant options, price, compare-at price, optional SKU, weight and inventory
- SEO title and meta description

DAWN product metafields under namespace `custom`:

- `subtitle` — single-line text
- `badge` — single-line text, stored as public `custom.badge` and editable from
  DAWN Admin Product Cards
- `colour_story` — single-line text
- `material` — multi-line text
- `fit` — multi-line text
- `care` — multi-line text
- `detail_lines` — list of single-line text
- `gallery_display_modes` — ordered list used by the existing gallery layout

Metafield definitions should be created once in Shopify before the storefront
depends on them. The Storefront API access setting must be enabled only for
fields that the public product page reads.

### Sale pricing

Shopify's native **Compare-at price** is the original price. Set a variant's
current **Price** lower than its Compare-at price to show the sale presentation
on DAWN product cards and the selected product-page variant. For a product-wide
sale, set consistent values on every color-and-size variant; variants without a
higher Compare-at price remain unchanged.

### Storefront query extension

`lib/shopify/catalog.server.ts` is the typed server-side catalogue boundary.
Its GraphQL selection can be extended with:

- Additional native Shopify product and variant fields.
- Explicit public-readable product or variant metafields.
- Metaobject references stored in metafields.
- Direct metaobject queries for reusable content such as size guides, material
  stories, care instructions, feature blocks, and approved page sections.

Metafields add custom fields to an existing Shopify resource. Metaobjects define
reusable structured content with their own fields and validation. The
Storefront API reads this published storefront data; Shopify Admin or a secured
future Admin API integration creates and edits it.

## Media rules

- Upload approved product media to Shopify; do not use ImageKit.
- Preserve the current image order and alt text.
- Use the strongest model/product image as the featured image.
- Shopify supports one assigned image per variant. Keep all additional
  color-specific media in the product gallery; the custom Next.js storefront
  can group and filter that gallery when a color is selected.
- Assign each colour variant its primary image in Shopify. For additional
  colour-specific gallery media, include `[colour:Exact Shopify Color value]`
  in that media item's alt text, for example `[colour:Rose gold] Model front`.
  Use `[colour:shared]` only for media that should appear for every colour.
  The storefront removes this marker from customer-facing alt text, switches
  the complete gallery on colour selection and keeps the size guide shared.
  Adding another Shopify Color value and tagged media requires no code change.
- Keep original editable artwork in `source-assets/`; Shopify receives delivery
  copies, not the only master files.
- Do not remove local fallback images until every Shopify media asset and
  product page has been verified.

## Draft creation and first-product gate

The owner approved creating all five current T-shirt prototypes as unpublished
Drafts so the Shopify-to-Next.js-to-Cloudflare flow can be tested with a real
catalogue. The hoodie remains excluded.

Both CSV previews were cancelled because Shopify's preview described repeated
variant rows as approximately separate products. The files under
`imports/shopify/` are retained only as recovery artifacts and are not the
current workflow.

Create products through Shopify Admin's normal product form. Future products,
colors, sizes, prices, stock and variant images should also be managed there;
the headless Next.js storefront reads that data without a code change or
redeploy.

Fully verify **Cycle at Dawn Tee** first:

1. Correct title, handle, price, description and vendor.
2. Six size variants with Shopify-generated Variant IDs; manual SKUs blank.
3. Quantity tracking enabled and overselling disabled.
4. Correct India inventory location.
5. Actual weight and stock supplied by the user.
6. Media order, alt text and featured image.
7. Storefront API returns the product and every variant.
8. Existing product-page design can render it without visual regression.

Cycle at Dawn passed the visible product audit and is now Active on
Dawn Website/Headless only. The live Storefront query returns its handle, six
variants and five images while correctly reporting it unavailable because
inventory is zero. The remaining four T-shirt Drafts must stay unpublished
until the Cycle page is visually verified through the local storefront.
Final physical stock, packed weight, country of origin and tax/HSN details
remain production launch blockers. Create and verify the hoodie separately
later.

Drafts are not returned by the Storefront API. After verification, approved
preview products can be changed to Active and published to the **Headless**
channel only so the Cloudflare preview can read them. Do not publish to All
channels, and retain zero inventory until physical stock exists.
