# DAWN production architecture

## Objective

Build the storefront once, let the DAWN team manage normal commerce work through
an admin dashboard, and keep sensitive operations on the server.

## Source-of-truth boundaries

| Concern | Source of truth | Rule |
| --- | --- | --- |
| Products, variants, stock, orders and editable page content | Relational database | The browser never writes directly to commerce tables. |
| Product and campaign image files | ImageKit | The database stores ImageKit file IDs, delivery URLs, dimensions, alt text and focal points. |
| Payments | Selected payment gateway | DAWN stores gateway references and verified status, never card numbers, CVV or UPI credentials. |
| Shipping events | Selected fulfilment provider | DAWN stores shipment references and customer-visible tracking state. |
| Code and database migrations | Private GitHub repository | Every production change is reviewed, tested and reversible. |
| Secrets | Hosting environment | Private keys and webhook secrets never enter Git, browser bundles or database content. |

## Application shape

```text
Customer browser
      |
      v
DAWN storefront and server routes
      |          |             |
      v          v             v
Relational DB  ImageKit   Payment / shipping providers
      ^
      |
Protected DAWN admin dashboard
```

The current deployment uses a managed SQLite-compatible database binding through
Drizzle. Business IDs are application-generated strings and service boundaries
are kept small, making a later move to PostgreSQL or different hosting possible
without rebuilding the storefront or dashboard.

## Database domains

- **Catalogue:** products, variants, ImageKit media and homepage content blocks.
- **Inventory:** current quantities, short-lived stock reservations and an
  immutable movement ledger.
- **Customers:** profiles and Indian delivery addresses.
- **Checkout:** carts, price snapshots, orders and order items.
- **Payments:** gateway references and signature-verified event records.
- **Fulfilment:** shipment and tracking references.
- **Administration:** roles and immutable audit logs.

Money is stored as integer paise. Order and address information is snapshotted so
historical invoices do not change when a customer or product is edited later.

## Homepage image workflow

1. An authorised admin requests a short-lived upload signature from the server.
2. The browser uploads the file directly to ImageKit.
3. The server records the returned ImageKit file ID and metadata.
4. The admin previews desktop/mobile crops and selects a focal point.
5. Publishing updates the relevant content block, such as `home.hero`.
6. The previous asset remains available for rollback.

The ImageKit private key is never exposed to the browser. Replacing a live image
requires an explicit publish action rather than silently overwriting a cached
file.

## Checkout security invariants

- Prices, taxes, shipping and stock are recalculated on the server.
- Each checkout request carries a unique idempotency key.
- Stock is reserved for a short period while payment is in progress.
- Orders become paid only after server-side signature or webhook verification.
- Webhook event IDs are unique so retries cannot duplicate an action.
- Raw payment credentials and full gateway payloads are not stored.
- Refunds, stock adjustments and destructive admin actions are audited.

## Delivery sequence

1. Database schema and migrations.
2. Read-only catalogue service with a safe fallback to the prototype catalogue.
3. Protected admin authentication and role checks.
4. ImageKit upload and homepage-content management.
5. Product, variant and inventory management.
6. Persistent cart and server-created order flow.
7. Payment sandbox and verified webhooks.
8. Shipping integration, customer notifications and launch hardening.

No real customer or payment data should enter the system before authentication,
backup, monitoring, rate limiting and recovery tests are complete.
