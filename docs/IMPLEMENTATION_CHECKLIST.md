# DAWN implementation and ownership checklist

This is the master delivery checklist for taking DAWN from the current working
storefront to a secure, maintainable Pan-India commerce system.

## How to read this document

- `[x]` complete
- `[~]` foundation exists, but production work remains
- `[ ]` not started
- **Self-service**: the DAWN owner will manage this from the admin dashboard.
- **Guided**: the DAWN owner can perform it using a written runbook.
- **Developer**: an infrequent code, security, or infrastructure change that
  should be reviewed before production.

## 0. Ownership and access

- [x] DAWN name and `dawnclothing.in` selected.
- [x] Private GitHub repository created and current source pushed.
- [~] Private prototype deployment connected.
- [~] DAWN owner mailbox selected and local admin bootstrap configured without
  committing the address; the same setting must be added to final hosting.
  **Guided**
- [~] DAWN-owned Cloudflare account is active under the official admin mailbox;
  APAC staging and production D1 databases exist. Worker deployment, DNS, WAF,
  alerts and backup rehearsal remain. **Guided**
- [ ] Connect `dawnclothing.in` without transferring the domain away from
  Hostinger. **Guided**
- [ ] Create DAWN-owned ImageKit, transactional-email, payment and shipping
  accounts. **Guided**
- [ ] Store recovery codes and owner credentials in a password manager.
  **Guided**
- [ ] Give every staff member an individual account; never share owner
  credentials. **Self-service**

## 1. Brand, content and product readiness

- [x] Initial DAWN brand direction, palette, typography and motion language.
- [x] Working logo and editorial storefront direction.
- [x] Prototype T-shirt concepts and product imagery.
- [ ] Final logo files and brand usage rules. **Developer/design**
- [ ] Final first-drop products, SKUs, prices, GST/HSN data, sizes and stock.
  **Self-service**
- [ ] Final product photography in front, back, studio, artwork and size/quality
  order. **Self-service**
- [ ] Final homepage campaign imagery and copy. **Self-service**
- [ ] Approved shipping, return, refund, privacy, terms and contact content.
  **Self-service/legal review**

## 2. Storefront and customer experience

- [x] Responsive homepage, shop, category, studio, story, collection and product
  pages.
- [x] Product gallery, size selection, quick add and prototype cart.
- [x] Lightweight reveal, marquee and collection motion with reduced-motion
  support.
- [~] Mobile-first accessibility and keyboard behavior.
- [ ] Database-backed products and live stock.
- [ ] Search, sorting, filters and useful empty states. **Self-service settings**
- [ ] Delivery PIN-code estimate.
- [ ] Persistent cart across devices for signed-in customers.
- [ ] Guest checkout.
- [ ] Account area for orders, addresses, returns and profile.
- [ ] Final checkout, success, failure, retry and order-tracking pages.

## 3. Database and backend

- [x] D1 binding and Drizzle migration foundation.
- [x] DAWN-owned APAC staging and production D1 databases created with separate
  environment bindings; production remains empty until launch.
- [x] Initial commerce migration applied and integrity-checked on staging, with
  migration history recorded for repeatable future updates.
- [x] Commerce schema covering catalogue, media, inventory, customers, carts,
  orders, payments, shipments, content and audit logs.
- [x] Database-backed read-only catalogue with a safe prototype fallback.
- [ ] Seed/import current products into D1. **Guided**
- [ ] Replace browser-only cart with server-backed carts.
- [ ] Stock reservations, expiry and inventory movement ledger.
- [ ] Server-created orders with price, tax, shipping and stock revalidation.
- [ ] Backup, restore and migration rehearsal. **Guided/developer**
- [ ] Usage, storage, latency and error monitoring.
- [ ] Documented D1-to-PostgreSQL migration path. **Developer**

## 4. Images and editable site content

- [ ] Connect ImageKit using server-held upload credentials.
- [ ] Signed direct uploads; private key never reaches the browser.
- [ ] Media library with alt text, dimensions, focal point and archive status.
  **Self-service**
- [ ] Product image assignment and ordering. **Self-service**
- [ ] Homepage hero, collection cards, campaign sections and copy editor.
  **Self-service**
- [ ] Reusable page/section builder with approved blocks: hero, editorial
  image/text, product grid, collection carousel, marquee, video and FAQ.
  **Self-service**
- [ ] Dynamic category and collection pages with editable title, slug, banner,
  description, SEO, filters, product assignment and publish schedule.
  **Self-service**
- [ ] Navigation manager for adding, ordering and hiding storefront links.
  **Self-service**
- [ ] Desktop/mobile preview, draft, publish and rollback. **Self-service**
- [ ] Responsive ImageKit transformations, modern formats and lazy loading.
- [ ] Media export and provider-migration runbook. **Guided**

## 5. Customer and administrator authentication

- [ ] Keep guest checkout available.
- [ ] Primary customer login with Google.
- [ ] Passwordless email OTP fallback using Better Auth and a transactional
  email provider.
- [ ] Secure sessions, email verification, account linking and recovery.
- [ ] Rate limiting, bot protection, generic responses and login audit events.
- [ ] Optional mobile OTP only if customer demand justifies DLT and SMS cost.
- [~] Prototype admin routes require authenticated identity and a server-side
  owner allowlist; access fails closed when the owner is not configured.
- [~] DAWN-owned Worker cryptographically validates Cloudflare Access JWT
  issuer, audience and signature for every admin route; the Access application,
  approved-email policy and MFA still need dashboard configuration.
- [ ] Protect admin access with an approved-email allowlist and MFA.
- [ ] Server-side role checks for owner, editor, fulfilment and support.
- [ ] Session revocation, account suspension and customer data export/delete.
  **Self-service**

## 6. DAWN admin dashboard

- [x] Protected admin shell separated from the public storefront.
- [~] Keep the dashboard visually clean, concise and understandable for a
  non-technical store owner; use plain language and avoid unnecessary controls.
- [x] Use dedicated subpages instead of one complex screen: Overview, Products,
  Inventory, Orders, Customers, Content, Pages, Navigation, Media, Staff and
  Settings.
- [~] Provide a consistent sidebar, breadcrumbs, global search and clear
  primary actions so every area is easy to locate.
- [~] Use short guided forms, sensible defaults, inline explanations and
  progressive disclosure for advanced settings; Add Product now follows a
  three-step Details, Options and Review flow.
- [ ] Provide desktop/mobile preview, autosaved drafts, validation, confirmation
  for sensitive changes and simple undo/rollback.
- [ ] Make common operations fast: create/duplicate a product, update stock,
  publish a page, change navigation and find an order in a few clear steps.
- [~] Responsive and accessible dashboard with keyboard support, readable
  status labels and helpful empty/error states.
- [~] Overview: safe database/catalogue status and setup progress are live;
  sales, orders, low stock, publishing and system health remain.
  **Self-service**
- [~] Products: protected catalogue and private draft creation are live; edit,
  duplicate, archive, media and publish remain. **Self-service**
- [~] Variants/SKUs: product creation generates size-colour SKUs with prices,
  weights and draft GST/HSN fields; editing and tax confirmation remain.
  **Self-service**
- [~] Inventory: initial stock, low-stock thresholds and receive-ledger entries
  are created atomically with a draft; adjustment UI and history remain.
  **Self-service**
- [ ] Media and homepage content management. **Self-service**
- [ ] Pages and sections: create, duplicate, reorder, preview, schedule,
  publish, unpublish and roll back using safe reusable templates.
  **Self-service**
- [ ] Categories and collections: launch sections such as Women without a code
  deployment, then assign products and expose the section in navigation.
  **Self-service**
- [ ] Orders: search, status, notes, fulfilment, cancellation and refunds.
  **Self-service with safeguards**
- [ ] Customers: profiles, orders, consent, status and session revocation.
  **Self-service**
- [ ] Staff roles and access review. **Owner self-service**
- [ ] Provider status and non-secret settings. **Self-service**
- [~] Immutable audit trail for sensitive changes; product draft creation is
  recorded and later admin operations remain.
- [ ] Confirmation and re-authentication for destructive actions.

## 7. Payments

- [ ] Select an India-ready gateway and complete business onboarding.
  **Guided**
- [ ] Use provider-hosted payment UI; DAWN never stores card/CVV/UPI secrets.
- [ ] Create payment orders only on the backend.
- [ ] Verify amount, currency, order ownership and gateway signatures.
- [ ] Signed, idempotent webhook processing.
- [ ] Handle pending, captured, failed, cancelled, refunded and duplicate events.
- [ ] Sandbox tests covering interruption, replay and amount mismatch.
- [ ] Production key rotation and webhook-secret runbook. **Guided/developer**
- [ ] Admin refund controls with role checks and audit logs.
  **Owner self-service**

## 8. Shipping, returns and communication

- [ ] Select shipping/aggregation provider and serviceability rules.
- [ ] Shipment creation, AWB, labels, tracking and status webhooks.
- [ ] Customer-visible tracking and delivery updates.
- [ ] Return request, approval, pickup, inspection and refund workflow.
- [ ] Transactional email for login, order, shipping, return and refund events.
- [ ] Consent-separated marketing email and unsubscribe handling.
- [ ] Delivery failure visibility and retry controls. **Self-service**

## 9. Security, privacy and reliability

- [x] No production secrets committed; safe placeholders only.
- [x] Payment schema stores references and status, not sensitive card data.
- [ ] Strict security headers and Content Security Policy.
- [~] Server-side validation and authorization on every write; enforced for the
  first Add Product mutation and required for every subsequent mutation.
- [~] CSRF protection, secure cookies and origin checks; same-origin and fetch
  metadata checks now protect the first admin mutation.
- [ ] Rate limits for login, cart, checkout, coupons, uploads and webhooks.
- [ ] Least-privilege provider keys and separate test/production credentials.
- [~] Production dependency audit is currently clean; automated dependency,
  secret and security checks in GitHub remain. **Guided**
- [ ] Sanitised logs with no OTP, password, card or unnecessary personal data.
- [ ] Data retention, export and deletion policy.
- [ ] Automated backups, restore test and incident-response runbook.
- [ ] Security and payment threat-model review before launch.

## 10. Reach, performance and analytics

- [~] Semantic routes, metadata and social preview.
- [ ] Product structured data, canonical URLs, sitemap and robots rules.
- [ ] Search-friendly product and collection copy. **Self-service**
- [ ] Core Web Vitals budget for mobile.
- [ ] Image, font, script and animation performance checks.
- [ ] Privacy-conscious analytics for acquisition and conversion funnel.
- [ ] Search Console, merchant feed and campaign attribution.
- [ ] Consent-aware newsletter and abandoned-cart workflows.
- [ ] Error monitoring and uptime alerts.

## 11. Testing and launch

- [x] Build, TypeScript and rendered-page tests for the current prototype.
- [ ] Unit and integration tests for catalogue, inventory, orders and auth.
- [ ] Payment and webhook contract tests.
- [ ] Admin permission and destructive-action tests.
- [ ] Accessibility, mobile, slow-network and reduced-motion checks.
- [ ] Staging environment with test providers and test data.
- [ ] Database migration and rollback test.
- [ ] Launch checklist, DNS cutover and post-launch monitoring.

## 12. Self-management handoff

- [ ] Admin dashboard covers every routine store operation.
- [ ] “DAWN Owner Manual” with screenshots and short procedures.
- [ ] One-page emergency guide: disable product, pause checkout, revoke staff,
  rotate a key and restore the previous deployment.
- [ ] Provider billing and limit alerts go to the owner.
- [ ] Export buttons for products, customers, orders, inventory and media
  metadata.
- [ ] Staging preview and approval flow before publishing important changes.
- [ ] Owner training and a complete rehearsal using a non-production product.

### What the owner will be able to do alone

Products, prices, stock, images, homepage content, customer support, order
fulfilment, staff access, routine refunds, promotions and non-secret store
settings will be self-service.

### What should still receive technical review

Database-engine migrations, authentication-provider replacement, payment
gateway replacement, schema changes, DNS/hosting migrations and security-policy
changes are rare infrastructure operations. They will be documented and
portable, but should be tested and reviewed before production to prevent data
loss, account lockout or payment errors.
