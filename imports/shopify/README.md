# DAWN Shopify draft import recovery artifacts

These CSV files are **not** the current catalogue workflow. Shopify's preview
described the repeated variant rows ambiguously, so both the complete preview
and the Cycle at Dawn-only preview were cancelled without importing anything.
Create and maintain products through Shopify Admin's normal product form.

`dawn-tshirts-draft.csv` records the earlier proposed structure for five
T-shirt prototypes. `dawn-cycle-at-dawn-test.csv` records the smaller
one-product test that was also stopped at preview. Neither file should be used
as a normal product-management shortcut.

## Safety properties

- Five products, each with `Color` set to `Black` and six `Size` variants:
  `XS`, `S`, `M`, `L`, `XL`, `XXL`.
- All products have `draft` status.
- Online Store publishing is `false`.
- Inventory is tracked by Shopify with quantity `0`.
- Continue-selling policy is `deny`.
- Weight is temporarily `0 g` because packed production weight is not known.
- Products require shipping and use manual fulfilment.
- Vendor is `DAWN`.
- The files retain the earlier optional `BLK` SKU proposal for audit/recovery.
  The approved launch catalogue leaves SKUs blank and uses Shopify-generated
  Product and Variant IDs.
- No credentials, customer data, addresses, image URLs, or other secrets are
  stored in the file.

## Product scope

The draft import contains:

1. Cycle at Dawn Tee - `CAD`
2. Metro Pulse Tee - `MP`
3. Night Transit Tee - `NT`
4. Skyline Anime Tee - `SA`
5. Local Frequency Tee - `LF`

The Grid Hoodie is intentionally excluded.

## Recovery-only rule

Do not import either file without a new row-by-row review against Shopify's
then-current CSV format and an explicit owner checkpoint. CSV imports cannot
be cancelled after they begin, and these artifacts contain the superseded SKU
proposal.

CSV is not required for normal product management. New products, colors,
sizes, prices, inventory and variant images can be added directly from Shopify
Admin. The CSV files in this folder are recovery artifacts only.

Draft products aren't returned by the public Storefront API. After product
structure, media, fields, and the first-product gate are verified, switch the
approved preview products to Active and publish them to **Headless only**.
Never use **All channels** for preview setup. Keep inventory at zero until the
cart passes preview QA. A small temporary QA quantity may then be assigned only
for controlled Shopify test-checkout scenarios and must be reset to zero
afterward. Never enable `Continue selling when out of stock`; enter real
inventory only after physical stock is confirmed.
