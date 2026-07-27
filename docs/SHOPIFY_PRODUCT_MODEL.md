# DAWN Shopify product model

Status: approved implementation proposal; create the five current T-shirt
prototypes as **Drafts** for integration testing. Keep **Cycle at Dawn Tee** as
the complete verification gate before publishing any product.

## Ownership

Shopify owns products, variants, prices, inventory, availability, discounts,
cart, checkout, customers, and orders. The Next.js storefront controls only
the presentation and animation of this data.

## Current prototype state

- The repository currently contains design prototypes and local product
  presentation data. Shopify still contains zero products.
- T-shirt fabric target: `230 GSM`. This owner-provided specification
  supersedes the older `240 GSM` prototype. The active site data and
  size-guide artwork now use `230 GSM`; the original unreferenced 240 GSM
  asset remains preserved locally for recovery.
- Colours and final artwork are still being developed. Use normal
  customer-facing colour names, but do not invent Shopify colour variants
  until the initial colour list is confirmed.
- The initial **Cycle at Dawn Tee** base colour is standard `Black`, with
  internal colour code `BLK`. Additional colours can be added later.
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
- Colour: the five initial T-shirt Drafts use standard `Black` (`BLK`) as an
  explicit `Color` option. This keeps the initial import aligned with the
  normal Shopify workflow and makes future color additions predictable.
- Weight: use the actual packed garment weight. Do not invent a value.
- Country of origin, HSN/HS code and tax details: confirm before publishing.

## Variant structure

Option 1: `Color`

- Initial value: `Black`

Option 2: `Size`

- T-shirts: `XS`, `S`, `M`, `L`, `XL`, `XXL`
- Hoodie: `S`, `M`, `L`, `XL`, `XXL`

Every color-and-size combination is a separate Shopify variant with its own
SKU and tracked inventory. Initial quantities must come from the real physical
stock count.

Approved SKU format:

`DAWN-{STYLE}-{COLOUR}-{SIZE}`

Examples:

- `DAWN-CAD-BLK-XS`
- `DAWN-MP-VCR-L`
- `DAWN-GRID-WUM-XL`

For the first product, `DAWN-CAD-BLK-XS` means DAWN brand, Cycle at Dawn style,
standard Black, size XS.

SKUs are editable in Shopify. They can be changed safely during Draft/prototype
work. After inventory labels, orders, fulfilment, accounting, or other
integrations use them, changes must be planned and reconciled rather than made
casually. Every active variant must keep a unique SKU.

## Catalogue mapping

| Handle | Shopify title | Type | Category direction | Price | Style code |
| --- | --- | --- | --- | ---: | --- |
| `cycle-at-dawn-oversized-tee` | Cycle at Dawn Tee | Oversized T-shirt | Apparel > Shirts & Tops > T-shirts | ₹1,699 | `CAD` |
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
- Variant options, price, SKU, weight and inventory
- SEO title and meta description

DAWN product metafields under namespace `custom`:

- `subtitle` — single-line text
- `badge` — single-line text
- `colour_story` — single-line text
- `material` — multi-line text
- `fit` — multi-line text
- `care` — multi-line text
- `detail_lines` — list of single-line text
- `gallery_display_modes` — ordered list used by the existing gallery layout

Metafield definitions should be created once in Shopify before the storefront
depends on them. The Storefront API access setting must be enabled only for
fields that the public product page reads.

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
- Keep original editable artwork in `source-assets/`; Shopify receives delivery
  copies, not the only master files.
- Do not remove local fallback images until every Shopify media asset and
  product page has been verified.

## Draft import and first-product gate

The owner approved creating all five current T-shirt prototypes as unpublished
Drafts so the Shopify-to-Next.js-to-Cloudflare flow can be tested with a real
catalogue. The hoodie remains excluded.

First use `imports/shopify/dawn-cycle-at-dawn-test.csv` to verify one product
with six Black color-and-size variants. Then use
`imports/shopify/dawn-tshirts-draft.csv`, with overwrite disabled, to create
the remaining products. The complete catalogue contains 30 variants with zero
inventory and zero placeholder weight. Media remains a separate step because
Shopify CSV image fields require public URLs.

CSV is only the initial bulk setup and recovery mechanism. Future products,
colors, sizes, prices, stock and variant images should normally be managed
directly in Shopify Admin; the headless Next.js storefront reads that data.

Fully verify **Cycle at Dawn Tee** first:

1. Correct title, handle, price, description and vendor.
2. Six size variants with the agreed SKU pattern.
3. Quantity tracking enabled and overselling disabled.
4. Correct India inventory location.
5. Actual weight and stock supplied by the user.
6. Media order, alt text and featured image.
7. Storefront API returns the product and every variant.
8. Existing product-page design can render it without visual regression.

The remaining four T-shirt Drafts may exist for catalogue testing, but none may
be published until all eight checks pass for Cycle at Dawn. Create and verify
the hoodie separately later.

Drafts are not returned by the Storefront API. After verification, approved
preview products can be changed to Active and published to the **Headless**
channel only so the Cloudflare preview can read them. Do not publish to All
channels, and retain zero inventory until physical stock exists.
