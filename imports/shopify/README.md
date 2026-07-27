# DAWN Shopify draft imports

`dawn-tshirts-draft.csv` is a reviewable product-structure import for the five
current T-shirt prototypes.

`dawn-cycle-at-dawn-test.csv` is the one-product safety gate. Import and verify
it first. The complete file can then be imported with overwrite disabled;
Shopify will skip the already-existing Cycle at Dawn handle and create the
remaining four products.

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
- Standard Black uses SKU colour code `BLK`.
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

## Import procedure

1. In Shopify Admin, select **Import** and upload
   `dawn-cycle-at-dawn-test.csv`.
2. Keep **Publish new products to all sales channels** disabled.
3. Keep **Overwrite products with matching handles** disabled.
4. Review the first product as Cycle at Dawn Tee with Draft status before
   confirming the test import.
5. Verify Shopify created one Draft product with Color `Black` and six sizes.
6. Upload `dawn-tshirts-draft.csv` with the same two safety options disabled.
7. Shopify must skip the matching Cycle at Dawn handle and create the
   remaining four products.
8. Verify the catalogue contains exactly five Draft products, each with six
   unique-SKU variants, before adding media or changing publishing.

CSV imports cannot be cancelled after they begin. Never re-import this file
with overwrite enabled after the products exist; export a fresh Shopify CSV
before any future bulk update.

CSV is not required for normal product management. New products, colors,
sizes, prices, inventory and variant images can be added directly from Shopify
Admin. The CSV files in this folder are only the initial bulk-seeding and
recovery artifacts.

Draft products aren't returned by the public Storefront API. After product
structure, media, fields, and the first-product gate are verified, switch the
approved preview products to Active and publish them to **Headless only**.
Never use **All channels** for preview setup. Keep inventory at zero until
physical stock is confirmed.
