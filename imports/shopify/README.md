# DAWN Shopify draft imports

`dawn-tshirts-draft.csv` is a reviewable product-structure import for the five
current T-shirt prototypes.

## Safety properties

- Five products, each with six `Size` variants: `XS`, `S`, `M`, `L`, `XL`,
  `XXL`.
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

1. In Shopify Admin, return to **Products** without saving the blank Active
   product form.
2. Select **Import** and upload `dawn-tshirts-draft.csv`.
3. Keep **Publish new products to all sales channels** disabled.
4. Keep **Overwrite products with matching handles** disabled.
5. Review Shopify's preview and confirm it shows five new products.
6. Import once only.
7. Verify every product remains Draft before adding media or changing
   publishing.

CSV imports cannot be cancelled after they begin. Never re-import this file
with overwrite enabled after the products exist; export a fresh Shopify CSV
before any future bulk update.

Draft products aren't returned by the public Storefront API. After product
structure, media, fields, and the first-product gate are verified, switch the
approved preview products to Active and publish them to **Headless only**.
Never use **All channels** for preview setup. Keep inventory at zero until
physical stock is confirmed.
