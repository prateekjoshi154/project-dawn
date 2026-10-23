# Project Dawn — Portable Master Prompt and Handoff

Snapshot date: 2026-09-21 (Asia/Kolkata)

> **Active work — 24 October 2026:** local branch
> `codex/razorpay-magic-checkout` contains a disabled-by-default Razorpay
> headless Shopify trial and owner-only Admin Native/Magic switch. Main/live
> has not received it. Preferences are private and scoped by website hostname.
> Read `docs/CURRENT_STATE.md` and `docs/RAZORPAY_MAGIC_CHECKOUT.md`; account
> linking and transaction acceptance tests are still required. Do not deploy
> or promote this trial without the owner's release instruction.

> **Current-status override — 5 September 2026:** this historical handoff
> predates the release. Production is live; remote `main` and
> `codex/shopify-headless-migration` include `b13db46`, and active Worker
> `b3f07983-8945-4d39-9870-7334630c7460` has cart and checkout enabled. Read
> `docs/CURRENT_STATE.md` and `PROJECT_DAWN_NEW_CHAT_PROMPT.txt` before acting;
> their current release status supersedes any instruction below to freeze main
> or keep commerce flags off.
>
> **Current-status override — 21 September 2026:** production `main` is
> `98ae1a3`. The custom Judge.me review flow stores optional customer photos in
> private Cloudflare R2 through same-origin Worker routes, submits `api_token`
> server-side, and relies on Judge.me manual moderation. The review title is
> optional. The product floating Add to Bag bar is portal-rendered and calls
> the established inventory-safe add flow. Ads are running; Pixel, Search
> Console and the current SEO pass are complete. `docs/CURRENT_STATE.md` is the
> authoritative current snapshot.

This is the canonical continuation prompt for Project Dawn. It is designed to let a new Codex task, laptop, or OpenAI account continue safely after opening the project folder. Verify all time-sensitive external state before acting because Shopify, Cloudflare, DNS, and Git state can change after this snapshot.

---

## Master prompt for the next agent

You are continuing **Project Dawn**, a headless Indian clothing-commerce website. Work from the existing project; do not recreate or replace it. Preserve its current visual identity, advanced animations, pages, responsive behavior, content, and file structure unless the user explicitly approves a change.

The user's priorities are:

1. Finish the functioning commerce flow quickly and cleanly.
2. Keep ongoing product management and maintenance simple.
3. Keep the custom Next.js frontend and animations.
4. Let Shopify remain the commerce source of truth.
5. Use Cloudflare for the custom frontend hosting and Git-based deployments.
6. Avoid unnecessary infrastructure, duplicate databases, fragile workarounds, and repeated configuration.

### Communication and working style

- Address the user in concise, plain language. Long answers are hard for them to review.
- Work **one small, clearly bounded step at a time**.
- Use the least time and complexity appropriate to the risk.
- Do not spend long periods over-analysing, repeating checks, or expanding documentation unnecessarily.
- Do not claim success without evidence, but keep verification proportionate.
- If a task is taking unexpectedly long, stop, explain the exact blocker, and choose the shortest safe alternative.
- Never use the Codex in-app browser. It previously caused app instability. If a page must be opened, use **Google Chrome** only and let the user perform authenticated UI actions when needed.
- Never expose or reproduce secrets in chat, command output, screenshots, documentation, commits, or logs.
- At the end of each meaningful step:
  1. update this handoff and any relevant live checklist;
  2. briefly list the pages visited and operations performed;
  3. give a short recap of what was completed;
  4. state the exact next action.

### Required startup protocol

Begin read-only. Before modifying, installing, pulling, merging, deploying, or changing an external service:

1. Read this file completely.
2. Read `PROJECT_DAWN_MASTER_PROMPT.md`, `docs/CURRENT_STATE.md`,
   `docs/IMPLEMENTATION_CHECKLIST.md`, `docs/PROJECT_DAWN_PENDING_QA.txt`,
   `PROJECT_PLAN.md`, `README.md` and any `AGENTS.md` files in scope.
3. List relevant files under `docs/`, especially names containing `handoff`, `checklist`, `roadmap`, `launch`, `shopify`, `cloudflare`, `setup`, or `recovery`.
4. Inspect Git without changing it:
   - current branch and worktree status;
   - remotes;
   - local and remote branch tips;
   - uncommitted tracked changes;
   - untracked and ignored local files;
   - commits ahead/behind the upstream branch.
5. Inspect `.gitignore`, environment-variable names only, package scripts, and the deployment configuration. Never print environment-variable values.
6. Report the state concisely and identify any mismatch from this snapshot.
   Include the current phase, what passed, what remains in the phase-wise
   checklist, pending QA subset and one exact next action before changing anything.

Do not automatically reset, clean, discard, reformat, pull, merge, push, install, migrate, rotate secrets, change DNS, or deploy during this first assessment.

---

## Exact project and Git locations

- Expected Windows workspace: `C:\Users\Sweet\Project Dawn`
- GitHub repository: `https://github.com/prateekjoshi154/project-dawn`
- Production branch: `main`
- Preview/recovery branch: `codex/shopify-headless-migration`
- Canonical handoff: `C:\Users\Sweet\Project Dawn\PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md`
- Project entry documentation: `C:\Users\Sweet\Project Dawn\README.md`
- Additional live documentation: `C:\Users\Sweet\Project Dawn\docs\`

Do not assume the current checked-out branch. Verify it. Do not push directly to `main` without the user's explicit approval after preview verification.

Verified Git checkpoint on 7 August 2026: current branch
`codex/shopify-headless-migration`, `HEAD`/upstream `b1026ec`, ahead/behind
`0/0`; `origin/main` is still `ba4cfcc`, with the test branch `32` commits
ahead and `0` behind. Local `main` remains stale at `eb100c4`. Always verify
the final HEAD instead of assuming it. Keep `main` frozen.

The worktree intentionally retains user-owned items that were not staged:
modified `imports/shopify/README.md`, plus `.pnpm-store/`, `output/`, `tmp/`,
`docs/DNS_MIGRATION_PLAN.md`, `docs/PARTNER_CHECKLIST.md` and
`docs/SHOPIFY_POLICY_DRAFTS.md`. Preserve them and never bulk-stage or clean.

Historical files outside the project, such as `C:\Users\Sweet\Downloads\codex-master-prompt.md` and the old launch-guide PDF, may exist on the original laptop, but this canonical in-project handoff supersedes the Downloads-only prompt and must be sufficient on another machine.

---

## Current architecture and ownership boundaries

### Custom storefront

- Framework: Next.js with the existing custom DAWN frontend.
- Hosting/runtime: Cloudflare Worker through the project's OpenNext/Wrangler configuration.
- Owns: layout, animations, hero banners, Studio/editorial content, storytelling pages, navigation presentation, product-page presentation, cart UI, responsive styling, and later the custom content-admin panel.
- Editorial/banner assets currently stored in the repository are bundled into deployments. This is intentionally the simplest current approach.

### Shopify

Shopify is the only commerce source of truth for:

- products and collections;
- product variants, colours, sizes, inventory and pricing;
- cart and Shopify-hosted checkout;
- orders and customers;
- discounts;
- shipping and taxes;
- payment providers;
- commerce notifications and policies.

Do not add D1, Turso, or another commerce database as a second source of truth. A future custom admin may store only non-commerce page/section configuration and must remain separate from commerce operations.

### External services

- Domain registrar: Hostinger.
- Authoritative DNS: Cloudflare. DNS changes are now made in Cloudflare, not Hostinger.
- Business email: Zoho Mail. Preserve every Zoho MX, SPF, DKIM, verification, and DMARC record.
- Shopify store hostname: `18f0ev-51.myshopify.com`
- Shopify Headless storefront name: `Dawn Website`
- Branded Shopify commerce subdomain: `shop.dawnclothing.in`
- Cloudflare Worker: `dawn-clothing`
- Production Worker URL: `https://dawn-clothing.dawnclothing.workers.dev`
- Preview Worker pattern: `*-dawn-clothing.dawnclothing.workers.dev`
- Public custom storefront: `https://dawnclothing.in`

### Cloudflare Git build configuration snapshot

- Repository: `prateekjoshi154/project-dawn`
- Production branch: `main`
- Root directory: `/`
- Build command: `npm run build:cloudflare`
- Production deploy command: `npm run deploy:cloudflare`
- Non-production builds: enabled
- Non-production deploy command: `npm run upload:cloudflare`
- Shopify private Storefront token: configured as an encrypted Cloudflare secret/build variable.

Confirm these values in the current dashboard/config before changing them.

---

## Important code and configuration orientation

Read the files that actually exist; do not invent paths. Start with:

- `package.json` and the committed lockfile;
- `README.md`;
- `PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md`;
- `docs/` handoff/checklist/roadmap files;
- `.gitignore`;
- `wrangler.jsonc` if present;
- `open-next.config.ts` if present;
- `next.config.ts` or the active Next configuration;
- `lib/shopify/catalog.server.ts`;
- the rest of `lib/shopify/`;
- the active cart context/store, cart API routes or server actions, bag/drawer components, product-card quick-add code, and product detail routes. Locate these with `rg` instead of guessing paths.

Use `rg --files` and focused `rg` searches. Do not dump large source trees or secret-bearing files into chat.

---

## Product/catalogue snapshot

Five Shopify products currently exist:

1. Cycle at Dawn Tee
2. Metro Pulse Tee
3. Night Transit Tee
4. Skyline Anime Tee
5. Local Frequency Tee

Current sizes: `XS`, `S`, `M`, `L`, `XL`, `XXL`.

Important provisional data:

- Final vendor is not selected.
- Final garment colours, design-to-colour combinations, product images, price, costs and real inventory are not approved.
- Current Shopify inventory is dummy test inventory, set to about 10 units per variant for checkout testing.
- Current product data and imagery are for preview/testing.
- SKUs are intentionally optional for now. They can be bulk-added later when vendor/fulfilment operations require them.
- Entering final prices/inventory in Shopify should not require code changes. The frontend must consume Shopify data dynamically.

Before official launch, replace provisional commerce data in Shopify and rerun end-to-end tests.

---

## Completed progress

The following was completed and user-verified by this snapshot:

### Git, Cloudflare and domain

- The custom Next.js storefront is deployed through Cloudflare.
- `dawnclothing.in` is live and its pages work.
- Cloudflare is authoritative DNS and the zone is active.
- The root domain is attached to Worker `dawn-clothing`.
- `www` is proxied and has a permanent redirect to the root domain while preserving path/query.
- Zoho DNS records were migrated and mail sending/receiving was tested successfully.
- Cloudflare Git builds are connected to GitHub.
- `main` is production; `codex/shopify-headless-migration` is the preview/recovery branch.

### Frontend and Shopify catalogue

- Existing desktop and mobile designs/animations were preserved and reviewed.
- A product-page scroll-position bug was fixed.
- A mobile overflow/cropping issue was fixed and reviewed.
- Shopify Storefront catalogue integration is in the codebase.
- Five products and their variants/images are visible through the custom frontend.
- Shopify Storefront permissions needed for products, inventory and checkout were enabled; unnecessary customer/bulk scopes were left off unless required.

### Cart and checkout

- The custom site has its own cart/bag UI backed by Shopify Cart API.
- Add-to-cart and product quick-add work when variants have sellable inventory.
- Cart persists per browser/session.
- Quantity increase/decrease and removal work.
- Cart state, totals and unavailable/loading/error states have at least initial implementation.
- `Continue to secure checkout` opens Shopify-hosted checkout.
- The Shopify storefront password was removed so checkout is reachable.
- A Shopify test/bogus payment gateway is active.
- A successful test order was placed: Shopify order `#1001`.

### Shipping and discount test configuration

- Shipping method name: `Dawn Delivery`.
- Standard shipping price: ₹99.
- Automatic free shipping threshold: ₹700.
- Automatic free-shipping discount label: `DAWN EXCLUSIVE`.
- Checkout was verified to show ₹99 struck through and `FREE` on qualifying orders.

### Branded Shopify subdomain

- `shop.dawnclothing.in` was added to Shopify and reported working.
- It is intended for Shopify-hosted checkout/account surfaces while `dawnclothing.in` remains the custom storefront.

---

## Exact current stopping point

`shop.dawnclothing.in` is connected, globally live, TLS-enabled, targeted to
Online Store and set as its Primary domain. Current Shopify documentation confirms the
supported headless fallback pattern: publish Shopify's official Hydrogen
Redirect Theme on the Online Store and configure its
`storefront_hostname` as `dawnclothing.in`. Although named for Hydrogen, the
theme is Shopify's lightweight redirect layer for the Liquid Online Store and
is compatible with the existing Next.js storefront.

The untouched official theme ZIP was downloaded to the ignored local path
`work/shopify-redirect-theme/hydrogen-redirect-theme-main.zip` and reviewed.
Its SHA-256 is
`3D917AD2C693854804A9C9D8722CD878366DA686EB0F7874FA7EA0AD889CE651`.
It preserves the current path and query string, supports discount links, and
does not redirect Shopify checkpoint, queue or challenge routes. It has been
uploaded to Shopify's theme library and configured with `dawnclothing.in`.
The configured preview successfully redirected to the custom DAWN storefront.
The owner has published the redirect theme. Horizon remains in the theme
library for rollback.

Do **not** delete Horizon or the Online Store sales channel. Publishing the
redirect theme replaces Horizon only as the active fallback; Horizon remains
available in the theme library for rollback.

### Return-flow and checkout test result

The first published-theme probe used a product that is published only to the
Headless channel. Shopify treated the `shop.` product URL as an Online Store
404 and returned to `https://dawnclothing.in/?source=return-test`, preserving
the query marker. This confirms the root fallback used by **Continue
shopping**, but it is not a valid product-path preservation test.

The existing order `#1001` account page showed Shopify's native **Buy again**
button. Clicking it correctly returned to the custom domain but landed at
`https://dawnclothing.in/cart`, which is a 404 because DAWN currently uses a
cart drawer and has no `/cart` page or Shopify cart-permalink handler.

Clicking the DAWN logo on the same customer-account page successfully returned
to `https://dawnclothing.in/?country=IN`. The country parameter is normal
Shopify market context. Customer navigation back to the custom storefront is
therefore working without an additional account-menu link.

The owner turned off **Buy again** and saved the active checkout/accounts
configuration. Customer return navigation remains available through the DAWN
logo. **Email** remains the checkout contact method because it supports the
full notification, account, Shop Pay and recovery flow; delivery-phone
requirements will be decided later with shipping operations. The owner then
set the shipping-address phone number to **Required**, so checkout now collects
both required email and required delivery phone while customer sign-in remains
optional.

Current commerce testing originates from the Cloudflare non-production preview
built from `codex/shopify-headless-migration`. The branded
`shop.dawnclothing.in` checkout is Shopify-hosted and shared. No Phase 2 preview
code has been promoted to `main`.

Bogus Gateway card input `2` produced the clear recoverable error: `There was
an issue processing your payment. Try again or use a different payment
method.` The Orders badge remained at one order. The inventory commitments in
the supplied screenshot correspond exactly to the six units in successful
test order `#1001`.

Shopify automatically moves placed, unfulfilled order quantities from
Available to Committed. Payment status is gateway-driven. For self-fulfilled
orders, DAWN will manually mark fulfillment and add tracking unless a future
courier/fulfillment app performs those operations automatically. Physical
receipts, damages, corrections and return-restock decisions remain operational
inventory actions; ordinary order reservations must not be adjusted manually.

Bogus Gateway card input `3` produced the same safe recoverable message as
input `2`. Shopify Admin then confirmed `#1001` remains the only order and no
`#1002` was created. Both negative gateway tests therefore passed without a
payment or new inventory commitment. A failed attempt can remain as an
abandoned checkout, but it is not an order.

Returning to the Cloudflare branch preview confirmed the same browser's DAWN
bag still contains both Local Frequency lines with unchanged quantities after
the failed checkout attempts. Cart persistence across checkout failure passed.

Increasing Local Frequency size S from quantity 1 to 2 updated both the line
quantity and bag subtotal correctly.

Decreasing the line restored the quantity and subtotal correctly. The owner
also verified line removal and adding different products.

Removing all remaining lines produced the correct empty-bag message, zero item
count and unavailable checkout action.

The grouped final cart pass is complete on the Cloudflare branch preview. A
non-default size add, a different-product quick add, refresh persistence,
quantity changes, line removal and the empty-cart state all passed. With Chrome
DevTools Network set to Offline, cart requests failed with
`net::ERR_INTERNET_DISCONNECTED`, the visible error state appeared and the
quantity remained unchanged. Restoring **No throttling** and repeating the
update succeeded and cleared the error.

### Exact next action

Razorpay unregistered-business onboarding and Video KYC are complete under the
intended proprietor's matching legal name, PAN, address and settlement bank;
provider approval is pending. Phase 2B shipping is confirmed: `DAWN
Fulfilment` uses the vendor's Gurugram dispatch address, Domestic India offers
`Dawn Delivery` at ₹99 with a 3–5 business-day estimate, and the international
zone is inactive. Customer care is `dawncares@dawnclothing.in`, replacement
requests have a seven-calendar-day post-delivery window, cancellation is not
allowed after dispatch, and replacement/exchange is the primary remedy, with
refunds preserved when an eligible replacement cannot be supplied or law
requires one. The owner approved no cancellation fee at launch, customer-paid
reverse shipping for voluntary size exchange, one free DAWN replacement
shipment, and DAWN-paid return shipping for wrong/damaged/defective items. The
complete internal draft is `docs/SHOPIFY_POLICY_DRAFTS.md`. Next complete its
marked legal/contact/grievance/return-address fields; the effective date is
confirmed as 3 August 2026; public customer-care/grievance mobiles, Monday–
Friday 10:00 AM–5:00 PM IST hours and the Shopify-accepted Sarvottam Complex
Road Adarsh Nagar, Udaipur, Rajasthan, 313002 public address are entered. The
legal entity name and individual Grievance Officer name cannot be skipped
before live publication, but need appear only in the Contact/Legal Notice, not
every policy; the vendor return address remains TBD. GSTIN is omitted during
testing, while pan-India/inter-State clothing sales from Gurugram are blocked
pending written CA/GST-practitioner confirmation.
Shopify email-domain authentication was completed using its supported
Cloudflare automatic path and now reports authenticated. Read-only public DNS
checks confirm all six additive Shopify CNAMEs and the existing single DMARC
record with relaxed alignment. Existing Zoho email records were not replaced.
The five recommended staff-notification settings are confirmed. Leave
Fulfillment request notification and Webhooks unused, then send the four
customer-template tests and the staff New order test.
The Order confirmation sample has reached the DAWN Admin Zoho inbox. Zoho's
external-image protection hid both the DAWN logo and Shop icon; keep the logo
at 140 px until it is rechecked after allowing images. Final real-order QA must
test View your order, Track order with Shop and Visit our store; the sample
`#9999` links are not the final link test.
The full Notifications pass is now complete: sender authentication, five staff
settings, four customer template emails and the staff New order email passed.
Visit our store returned to `dawnclothing.in`; the fake sample `#9999` View
order link correctly showed Shopify's nonexistent-checkout page. Markets,
Taxes and duties, and the core Checkout settings have now been reviewed. India
is the sole active market; the United States and United Kingdom rows are only
creation suggestions. **Self-serve returns and cancellations** and **Buy
again** were reconfirmed off. Store credit remains enabled but creates no
balance unless DAWN deliberately issues one. Shipping and Locations also pass:
one General profile covers all products through the sole active Gurugram
fulfilment location; the custom 3–5-business-day estimate remains, while
carrier accounts, local delivery, pickup and Shopify's separate estimated-date
feature remain off. The non-blocked Shopify-admin portion of Phase 2B is now
complete. The owner selected Phase 3A secure content/admin as the immediate
next workstream. The exact next action is to receive and structure the owner's
admin-panel requirements before making code changes.

During preview/testing, keep the public setup limited to the `DAWN CLOTHING`
brand, `dawncares@dawnclothing.in`, the two confirmed customer-care numbers and
Monday–Friday 10:00 AM–5:00 PM IST. Do not invent or publish GSTIN/return-
address data and do not publish policy drafts containing placeholders.
Razorpay's `Unregistered` merchant category is only an onboarding/KYC
classification; it does not waive pre-live consumer-disclosure or GST gates.

Test order `#1001` was canceled with inventory restocking enabled. Its six
committed units were released, and all T-shirt variants returned to Available
`10`, confirming cancellation/restocking worked correctly. The order has not
been deleted.

The owner then bulk-set **DAWN Fulfilment — On hand** to `0` for all 30
provisional variants. Shopify correspondingly changed Available to `0`. The
temporary QA inventory cleanup is complete, with inventory tracking still
enabled and overselling still disabled.

The first zero-stock preview probe exposed a real edge case. The product page
still had a five-minute cached `availableForSale` value, so its add button was
temporarily enabled. Shopify correctly returned out-of-stock warnings and
zeroed the stale cart lines, but the application ignored those warnings,
rendered two quantity-`0` lines and left checkout enabled.

A local branch fix now fetches live catalogue availability, converts Shopify's
out-of-stock/not-enough-stock warnings into a clear customer error, removes
zero-quantity lines from the cart view, and blocks checkout for empty or
unavailable lines in both the UI and checkout API. It also adds Shopify's
supported headless `/cart` compatibility route: `/cart` redirects to the DAWN
homepage with the BAG drawer opened, so checkout **Return to store/cart** links
no longer reach a 404. The production build passed, all five source tests
passed, and lint completed with zero errors. Commit `c8be7fa` was pushed to
`codex/shopify-headless-migration`; Cloudflare built non-production version
`7a612dee-3a00-4e60-97ae-16769a846e51`. Its homepage returns HTTP 200 and
`/cart` returns HTTP 307 to `/?bag=open`. Production traffic was not changed.

The first deployed retest passed normal checkout, server-side stale-stock
blocking and `/cart` return compatibility, but exposed follow-up UX issues:
stock-limit `+` clicks had no explanation, checkout/back could leave product
availability visually stale, unavailable BAG lines remained fully interactive,
the text REMOVE control should be a trash icon, and failed-add errors could
outlive an empty BAG. A local follow-up now refreshes live variant availability
on page return/tab resume and after 409 responses, blocks add actions while the
live check is unavailable, greys unavailable lines with only per-size deletion
enabled, reports maximum quantity clicks, uses a trash icon, and clears
operation errors after six seconds. Build and five source tests pass; lint has
zero errors and 15 existing image warnings. Commit `595667b` was pushed to the
test branch and Cloudflare created non-production version
`23800ebe-9156-463d-85b1-3bb7f17373ae`. Its homepage and live-availability API
return HTTP 200, while `/cart` returns HTTP 307 to `/?bag=open`. Production was
not changed.

The final quick-add refinement preserves M as the preferred listing-card size,
then selects another stocked size when M is already at the customer's BAG
limit. A product detail page shows **MAXIMUM IN BAG** when its selected variant
is maxed. A listing card shows **MAXIMUM IN BAG** only when every stocked size
is maxed; a genuinely sold-out product remains **CURRENTLY UNAVAILABLE**.
Commit `c65adef` was pushed and Cloudflare version
`35a78afb-b05d-4fbe-8213-44fc067f555b` returns HTTP 200 for the homepage and
live-availability API. Production was not changed.

The next deployed pass found that an unavailable Shopify cart line could
survive an inventory restore and cause later valid add/checkouts to inherit an
unavailable warning, including for a different product. The server now
reconciles stale unavailable lines before add/update operations, batches stale
line cleanup during deletion, and accepts Shopify's non-blocking availability
warnings when removal itself is the recovery action. A site-wide caret guard
hides Chrome's browsing/text caret on display content while preserving normal
carets in inputs, textareas and editable fields. Build, TypeScript, all five
source tests and lint passed; lint has only 15 existing image warnings. Commit
`1df3663` was pushed and Cloudflare created version
`af95c88e-f92f-43b6-a19e-e69737d7c055`, with preview alias
`codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev`.
Read-only checks returned HTTP 200 for the homepage, availability API and cart
API, and HTTP 307 from `/cart` to `/?bag=open`. Production was not changed.

DAWN's intended post-delivery policy is replacement/exchange only. Shopify's
native self-serve feature cannot be restricted to exchange-only requests, so it
remains off for now; replacement requests will be reviewed by support and
processed from the order in Admin. Pre-shipment cancellation remains a
separate policy decision.

---

## Canonical seven-topic remaining roadmap

The owner selected topic `4`, **Phase 3A secure content platform**, as the next
workstream. A fresh task must first receive and structure the owner's admin-
panel requirements before changing code. Topic `5` storefront hardening can
follow. Topics `3` and `2` are deferred until GST/Razorpay inputs are ready.
At the official-launch gate, topic `6` final catalogue/operations comes before
the combined topic `1` production promotion and topic `7` real-payment/end-to-
end QA/release pass.

Partner-facing status is summarized in `docs/PARTNER_CHECKLIST.md` and the
rendered `output/pdf/project-dawn-partner-checklist.pdf`.

Approved branch strategy: all remaining Phase 3A, supported Razorpay test/
dummy flows, final catalogue setup and pre-launch regression work stays on
`codex/shopify-headless-migration`. Push focused commits and test its Cloudflare
preview; keep `main` frozen. After the complete test-branch gate passes, promote
the exact final reviewed commit to `main` once. Smoke-test production with
commerce flags off, then enable both `SHOPIFY_CART_ENABLED=true` and
`SHOPIFY_CHECKOUT_ENABLED=true` for the controlled real order/refund. Disable
the flags on failure and return the fix to the test branch.

1. **Phase 2A — Production commerce-fix release**
   - promote the already tested `/cart` compatibility behavior from
     `codex/shopify-headless-migration` through the normal approved release;
   - verify the exact preview commit, production deployment and a short
     storefront/return-flow smoke test.

2. **Phase 2C — Razorpay and real payments**
   - wait for provider approval, then install **All-in-one Razorpay Payment
     Gateway**, not the card-only Onsite integration;
   - verify UPI/cards/wallets/netbanking, fees, settlement and reconciliation;
   - retire Bogus Gateway only when the real provider test is ready;
   - complete supported provider testing and one explicitly approved low-value
     real payment/refund;
   - later add the same-proprietor GST certificate to the existing MID through
     Razorpay's supported review path.

3. **Phase 2B — Legal, GST, vendor and policy operations**
   - obtain final professional GST/legal treatment and confirmed Shopify tax/
     invoice fields;
   - confirm the vendor-approved return address and courier/dispatch process;
   - finish the remaining policy placeholders, publish matching Shopify and
     headless policy/contact routes, and link them in the footer;
   - retain the already confirmed India-only shipping, customer-account and
     notification settings.

4. **Phase 3A — Secure content platform**
   - implement secure session authentication, roles, CSRF/rate-limit/cookie
     controls and the content-only authorization boundary;
   - support approved sections, pages, menus and SEO fields with draft preview
     and rollback;
   - complete Shopify metaobject/page/menu/File models and remaining cached
     Shopify content/catalogue integration without exposing commerce controls.

5. **Phase 3A — Storefront quality and measurement**
   - finish desktop/tablet/mobile UX, accessibility, keyboard/focus, reduced
     motion, responsive overflow and performance work;
   - add sitemap, robots, canonical URLs and product structured data;
   - configure analytics plus Meta and Google/YouTube tracking in debug/test
     mode with appropriate privacy handling.

6. **Official-launch gate — Final catalogue and operations**
   - replace provisional names/designs/media/colours/variants/prices;
   - enter confirmed inventory, measurements, packed weights, origin/HSN and
     final fulfilment data;
   - reconfirm shipping, taxes, policies, provider and notification setup.

7. **Official-launch gate — End-to-end QA, release and marketing**
   - repeat success, decline, gateway-error, cancellation, stock, email,
     tracking, return/back and refund tests across desktop/mobile;
   - verify final real-order **View your order**, **Track order with Shop** and
     **Visit our store** links;
   - promote only the exact approved build, enable production checkout and
     begin official campaigns only after every transactional gate passes.

Completed work must not be repeated: branded Shopify domain/redirect theme,
Buy again off, self-serve returns/cancellations off, Bogus Gateway scenario
matrix, cart resilience and stock-race QA, final zero-stock cleanup, India-only
Admin configuration, authenticated notifications and all template tests.

---

## Git and deployment workflow

Use this workflow unless the user explicitly changes it:

1. Keep `main` frozen; do not create parallel implementation commits there.
2. Make, check and intentionally commit focused milestones on
   `codex/shopify-headless-migration` only. Exclude secrets, `.pnpm-store/`,
   existing `tmp/` and unrelated user-owned work.
3. Push the test branch. Cloudflare non-production builds publish the preview
   Worker version/URL; verify every milestone there.
4. Complete Phase 3A, supported Razorpay test/dummy flows, Phase 2B dependencies,
   final catalogue/operations and the complete preview regression matrix.
5. If `origin/main` changes during the project, integrate it into the test
   branch first and repeat QA. Never overwrite either history.
6. Freeze one exact reviewed commit and fast-forward/merge it into `main` once
   after explicit owner approval. Verify Cloudflare's production deployment.
7. Smoke-test production while commerce flags remain off. Then enable
   `SHOPIFY_CART_ENABLED=true` and `SHOPIFY_CHECKOUT_ENABLED=true` for one
   controlled low-value real order/refund and all final operational checks.
8. If any gate fails, disable the flags and fix/retest on the test branch. If
   all pass, keep commerce enabled and begin the approved launch/marketing.
8. Verify production once; do not repeatedly rebuild without a code/config reason.

Do not treat the preview wildcard as one permanent fixed URL without verifying the current deployment's actual URL in Cloudflare.

---

## Secret and environment-variable rules

- Never print `.env` contents or secret values.
- Never commit private Shopify tokens, API keys, Cloudflare tokens, credentials, passwords, certificates, KYC documents or customer data.
- The Shopify public Storefront token may be technically public, but still follow the current architecture and do not unnecessarily expose it.
- The Shopify private Storefront token must remain server-side and encrypted in Cloudflare.
- Ensure secret-bearing local files remain ignored by Git.
- A ZIP/repository backup does not necessarily contain ignored `.env` files. When moving laptops/accounts, transfer required secrets separately using a secure method.
- On the new machine, compare only required variable **names** against `.env.example`/code/config; ask the user to supply missing values privately.
- If any secret appears in chat, source control, screenshots or logs, stop and rotate it.

Expected Shopify variable names must be derived from the current code and examples rather than guessed. Do not include values in this document.

---

## New laptop/account recovery sequence

1. Keep the existing ZIP backup untouched.
2. Open the transferred `Project Dawn` folder in Codex.
3. Give the new task this instruction:

   > Read `PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md` completely. Begin with its read-only startup protocol. Report local Git state, remote GitHub state, required tools and missing secret variable names before changing anything. Continue from the documented stopping point one small step at a time.

4. Verify GitHub sign-in and repository access without changing remotes.
5. Verify Node.js, npm and Git versions against the project requirements.
6. Install only after approval, using the committed lockfile (`npm ci` when applicable).
7. Restore ignored environment files/secrets separately; never obtain them from GitHub.
8. Run the project locally.
9. Verify the preview branch/Cloudflare preview.
10. Touch production only after preview approval.

---

## Handoff completion standard

The next agent should always leave the project in a state where another task can continue from this file without rereading the whole chat. Update the snapshot, completed work, current stopping point, exact next action, Git branch/commit state, external configuration changes, and any new required environment-variable names. Never place secret values in the handoff.

---

## Latest Phase 3A checkpoint — test preview deployed

On 3 August 2026, content-admin v1 and the approved storefront catalogue/card
changes were committed as `a1d7557` and pushed to
`codex/shopify-headless-migration`. Cloudflare non-production version
`780e0c39-360a-49ad-af62-1704bae2b29c` is active on the branch preview.
`origin/main` remains frozen at `ba4cfcc`; local `main` remains stale at
`eb100c4`.

Implemented facts:

- Successful Shopify catalogue reads are authoritative; the local-only Grid
  Hoodie is removed. Fully sold-out listing cards are subtly greyed while their
  product pages remain clickable and unchanged.
- Live availability, M-first/next-stocked quick add, BAG recovery and checkout
  safeguards were not modified.
- `/admin` now has allowlisted signed sessions, owner/editor/viewer roles,
  CSRF/origin checks, secure cookies, login throttling and fail-closed setup.
- Shopify-backed controls cover approved section/metaobject content, Files/CDN
  uploads, private revisions/rollback, the presentation-only `dawn.card_image`
  metafield, Pages and the `dawn-main-menu` menu.
- Products, variants, price, inventory, orders, customers, fulfilment and
  payments are not writable from the custom admin.
- Storefront Home, Studio and Afterlight content plus navigation/pages use
  cached Shopify reads with existing-design fallbacks. Generic Shopify
  collection routes support collection-handle destinations.
- Optimized Next build, five source safeguard tests and lint passed; lint has
  image-element warnings only.

No Shopify Admin mutation ran. Before preview QA, configure the new server-only
variables `SHOPIFY_ADMIN_API_VERSION`, `ADMIN_PASSWORD`,
`ADMIN_OWNER_EMAILS` and optional `ADMIN_VIEWER_EMAILS` alongside the existing
Admin token/session/allowlist variables. Follow
`docs/ADMIN_CONTENT_PLATFORM.md` for minimum scopes and bootstrap steps.

Exact next action: owner tests zero-inventory grey cards and repeats the prior
live-availability, maximum-in-BAG, M-size fallback, product page, BAG and
checkout scenarios on the branch preview. After storefront confirmation,
provide the complete admin setup and QA sequence. Do not touch `main`.

### Follow-up storefront regression fix — 3 August 2026

Preview QA found that live availability re-renders could make cards fade away.
Products were still present: React's sold-out `className` update discarded the
reveal effect's imperatively added `is-visible` class and returned the element to
zero opacity. Code commit `d7604bd` changes reveal completion to an independent
`data-revealed` marker, covering Home, New Drop, T-shirts and all shared reveal
elements. It also makes truly sold-out listing cards only slightly greyer.

No product filtering, inventory API, per-size availability, M-first fallback,
maximum-in-BAG, cart, checkout or product-page logic changed. TypeScript, five
source safeguards and optimized build pass. The exact next action is owner QA on
the latest test-branch deployment, including tab resume and the existing
commerce regression set. Keep `main` frozen.

### Shopify admin app installation checkpoint — 4 August 2026

The owner passed the corrected zero-inventory, cart and checkout preview tests.
The **DAWN Content Admin** Dev Dashboard app is released and installed with only
the approved product, metaobject-definition/entry, Files, content and navigation
scopes; it has no inventory, order, customer, fulfilment or payment scope.

Shopify now uses 24-hour client-credential tokens for this app type. Commit
`a53e20c` adds `SHOPIFY_ADMIN_CLIENT_ID` and
`SHOPIFY_ADMIN_CLIENT_SECRET`, automatic token renewal, expiry-aware caching and
one `401` refresh/retry while keeping optional legacy token support. Storefront
commerce code is unchanged. TypeScript, five safeguards, build and lint pass.

Exact next action: deploy the commit on the test branch, configure encrypted
preview admin/login values, sign in as owner and run **Create or verify models**
once. Never record credential values. Keep `main` frozen.

### Cloudflare admin binding preservation checkpoint — 4 August 2026

The owner configured the approved Admin API and login values in Cloudflare. A
test preview stayed fail closed because its Wrangler upload omitted
dashboard-managed plaintext runtime variables. `wrangler.jsonc` now sets
`keep_vars: true`, preserving dashboard values on future preview uploads while
keeping all credential values out of Git. Push that fix, use the stable branch
preview URL, sign in as owner and run **Create or verify models** once. `main`
remains frozen.

The subsequent cleanup keeps only genuine secrets in `secrets.required`: the
Storefront private token, Shopify Admin client secret, admin session secret and
admin password. Client ID and email lists are plaintext configuration. Missing
genuine secrets fail upload; `keep_vars` continues to protect dashboard values
such as email lists and commerce flags. No value is stored in Git and commerce
code is unchanged.

The full-site configuration audit also verifies that the plaintext site URL,
Shopify domain and Storefront API version are intentional public constants in
`wrangler.jsonc`, recreated by every upload. Private bindings are required
secrets. Optional production commerce flags persist and default off unless
explicitly `true`; preview commerce is hostname-scoped. Regression safeguards
assert the complete contract.

### Admin immutable-preview login checkpoint — 4 August 2026

The owner's repeated login attempts used the immutable Cloudflare version URL
beginning `cb246f2b-`, so later secret edits and branch rebuilds could not change
the credentials in that snapshot. The stable test-branch alias is live and a
read-only check reports its admin configuration ready. The authentication code
now shares one self-tested PBKDF2 implementation between password generation
and Worker verification, normalizes harmless pasted whitespace/outer quotes,
rejects malformed hashes at readiness, and redirects new non-production admin
version URLs to the stable Workers Builds branch alias. The redirect is
admin-only and inactive on `main`; commerce is untouched.

Exact next action: deploy this focused branch commit, close all old eight-
character-prefixed preview tabs, open
`https://codex-shopify-headless-migration-dawn-clothing.dawnclothing.workers.dev/admin`,
sign in and run **Create or verify models** once. Keep `main` frozen.

### Admin authentication simplification — 4 August 2026

The owner confirmed both the stable alias and latest `007cee86-...` deployment
still rejected the credentials. Read-only checks show the latter redirects to
the former and both serve the same configured login, superseding the earlier
URL diagnosis.

The focused test-branch cleanup removes the preview-host redirect/build branch
metadata and the entire password-hash generator/PBKDF2 module. Login now uses
the exact `ADMIN_PASSWORD` Cloudflare Secret and compares fixed-length SHA-256
digests in constant time. Email lists and Client ID are plaintext. Signed
sessions, roles, secure cookies, CSRF/origin enforcement and throttling remain.
Storefront and commerce code are untouched.

The owner has configured `ADMIN_PASSWORD` as an encrypted Cloudflare Secret and
authorized the focused test-branch commit/push. Exact next action after the
Cloudflare build succeeds: sign in at the stable branch `/admin`, then run
**Create or verify models** once. Keep `main` frozen.

### First live admin QA correction checkpoint — 4 August 2026

Owner sign-in passed. Live screenshots then exposed Shopify Admin GraphQL
2026-07 incompatibilities in model lookup, Page SEO reads and Admin menu lookup.
The local fix moves `ownerType` into the metafield identifier, reads Page SEO
through `global.title_tag` / `global.description_tag`, and resolves
`dawn-main-menu` from `menus`. This also completes the public card-image
definition required for Storefront reads; card changes need no publish step.

Local UX corrections add explicit page edit/save controls, owner-only confirmed
page deletion, clearer preview/publish help and 5.5-second self-clearing Admin
notices. Shopify Pages store editable content while DAWN renders it. Storefront
commerce/inventory code is untouched. Local validation passes and the owner
approved the bounded test-branch commit/push. After its Cloudflare build, test
only Settings/model bootstrap first and keep `main` frozen.

### Merchant-owned model bootstrap correction — 4 August 2026

Subset 1 login/configuration checks passed on `08de61a`, but Shopify rejected
the first content-definition mutation because `access.admin` was supplied for
a merchant-owned type. The mutation failed before any later model creation, so
repeated clicks did not create duplicates. The local fix omits app-reserved
Admin access while preserving content Storefront access and storefront-private
rollback revisions. Settings now shows live Ready/Missing state for all three
models, and bootstrap re-queries Shopify before reporting 3/3 success.
TypeScript and five safeguards pass. The owner approved this bounded
test-branch commit/push; after Cloudflare builds it, repeat only Settings/model
bootstrap.

A full Admin-operation signature scan found no second access/schema mismatch.
Admin navigation, overview and preview links now use `prefetch={false}` so
unopened Shopify-backed pages cannot request data in the background. No cache,
database or runtime setting was added. The reported two-minute preview failure
had recovered to Home HTTP 200 and expected Admin 307; use Cloudflare Metrics
invocation status to distinguish a platform transient from resource errors.

### Admin QA Subset 1 pass — 5 August 2026

Commit `cee1fe1` is live on the test branch. The owner confirmed all three model
statuses Ready, successful 3/3 verification, persistence after refresh and a
second harmless verification with no duplicates/errors. Continue with only the
Pages subset: Product Cards, including automatic discovery and card-image
control for a newly created Shopify product, passed. Pages subsequently passed,
including permanent deletion of its temporary test record.

### Shopify-backed Shop pages — 5 August 2026

The owner clarified the future Joggers/Pants workflow. The approved test-branch
implementation adds `/admin/shop-pages` and generic `/shop/[handle]` rendering
for existing published Shopify collections. Products and collection membership
remain Shopify-only and appear automatically. DAWN Admin can upload
desktop/mobile banners directly into Shopify Files, set heading/introduction,
choose full-banner, split or text-only presentation, publish/hide, preview and
restore recent versions. It reuses the existing content/revision metaobjects,
so setup remains 3/3 with no new scope, secret, database or cache. Navigation
shows `/shop/[handle]` destinations. Existing T-shirt/Hoodie, inventory,
product-card, product-page, BAG and checkout logic is unchanged. TypeScript,
the production build, five safeguards and lint pass. Focused live Shop pages
QA found that Shopify currently has zero collections. The pushed follow-up
shows an explicit Shopify-first empty state, combines Shop pages into one
GraphQL read, deduplicates concurrent client-credential exchanges, uses
Shopify-supported revision sorting and exposes safe actionable API errors.
Create one temporary Shopify collection for the next focused QA; keep `main`
frozen.
The temporary collection and responsive draft preview subsequently passed on
desktop and mobile emulation. Admin now shows labelled saved thumbnails for
both banner references. The follow-up later pushed to the test branch exposes
T-Shirts/Hoodies in Shop pages for presentation-only responsive banners, keeps their existing
product filters unchanged, and adds owner-confirmed removal of only the DAWN
presentation metaobject. Collection deletion remains Shopify-only. TypeScript,
the optimized production build, all five safeguards and lint pass.

### Ordered collection sections and card badges — 6 August 2026

The approved local completion adds ordered Shopify collection sections to any
Shop page using the existing `dawn_content_section` model. T-Shirts can render
DAWN Original, Polos and DAWN Street in Admin-defined order with optional
responsive banners; Shopify alone owns membership, and matching home cards show
the configured collection label. `custom.badge` is now edited beside the card
image, making Settings 4/4 after bootstrap. Content Admin is simplified to
named supported page-section choices with generated handles. No product,
variant, inventory, BAG, checkout or product-page mutation path changed.

Commit `ed4b71e` is pushed; live Settings 4/4 and Product Cards passed. During
Content/Shop QA, repeated clicks on a slow create produced duplicates and a
full-width Shop banner placed copy below the image. Pushed commit `b11e84f`
disables pending Admin submissions, adds owner-only permanent Content-section
deletion with its revision cleanup, and overlays editable copy on responsive
desktop/mobile hero media. Full-width Shop/group banners, Home Promotion,
Afterlight Hero and Studio mobile Hero are covered; card/split layouts and all
commerce code remain unchanged. Build, TypeScript, five safeguards and lint
pass.

One known implementation gap remains: `/shop` still renders all Storefront
products. Before launch, change it to a dedicated published Shopify collection
such as `new-drop`, so NEW DROP membership is controlled only in Shopify. Do
not hardcode product lists or add product-management controls to DAWN Admin.

Exact next action: wait for the latest test-branch Cloudflare build, then run
Pending QA Set 1 from `docs/PROJECT_DAWN_PENDING_QA.txt` and continue one subset
at a time. Keep `main` frozen.

### Shopify product improvements and image-fit fix - 7 August 2026

Commits `25d8c02` and `b1026ec` are pushed to the test branch and owner-verified
on its Cloudflare preview. Shopify compare-at pricing now displays a variant's
current and struck-through original price on cards and product pages. Product
Details, Material & Fit and Care read public Shopify product metafields; exact
Shopify Color swatches/names select the matching color-and-size variant and its
tagged gallery. Shared tagged media remains in each gallery. The main viewer
uses contain fitting on desktop/mobile so new Shopify images are never zoomed
or cropped.

The Settings bootstrap now checks eight definitions: content section, revision,
card image, badge, material, fit, care and product details. The former 4/4
Admin pass remains valid for the original models, but the owner must run the
idempotent 8/8 check as the first current Admin QA action. No commerce-write
path was added to DAWN Admin. Build and safeguards passed; `main` is frozen.

Exact next action: run Set 1 in `docs/PROJECT_DAWN_PENDING_QA.txt`, starting
with Settings 8/8, then proceed one QA set at a time.

### Admin QA Sets 2 and 4 correction checkpoint - 9 August 2026

The owner passed Sets 1 and 3. Set 2 found that multiple Home Promotion records
competed for the fixed Afterlight slot. Set 4 found that child groups were
restricted to products also in the parent collection and repeated their heading
as an unwanted card tag.

The local, unpushed test-branch correction adds a distinct repeatable Home
showcase type with responsive image, editable copy/link, ordering, owner removal
and six semantic homepage positions, including directly below Products. Fixed
single slots reject duplicates. DAWN Worlds cards use equal aligned columns,
image ratios and copy baselines without changing their existing links.
Content history retains the two newest prior snapshots. Shop groups now fetch
each chosen Shopify collection directly; group tags are removed while Shopify
product badges remain. Home and `/shop` prefer `new-drop`; fixed routes prefer
`t-shirts` and `hoodies`, with prior safe fallbacks until each exists. Mobile
View Piece is hidden and its badge is smaller.

TypeScript, optimized build, five safeguards and lint pass locally. No commit,
push, deployment or Shopify mutation occurred. `main` remains frozen.

Exact next action: push only the scoped test-branch changes, then run focused
QA Set 2 before Set 4 from `docs/PROJECT_DAWN_PENDING_QA.txt`.

### Admin QA Sets 1–5 pass and draft preview correction - 9 August 2026

The owner confirmed Sets 1–5 pass; Sets 6–7 wait for real products. A final
scoped fix makes saved unpublished Shop collection sections render inside an
authenticated `dawn-preview=1` Preview Page. Public requests remain on the
Storefront API path, where draft and hidden records are excluded. No commerce
or Shopify membership behavior changed. Exact next action: push this correction
and confirm one unchecked T-Shirts section appears only in signed preview.

### Shop catalogue layout refinement - 9 August 2026

The legacy ALL/T-SHIRTS/HOODIES count strip is removed from `/shop`, fixed Shop
routes and every dynamic `/shop/{handle}` page. A route-only compact flag reduces
text, full-banner, split and optional group-banner height on desktop/mobile so
products begin inside the first viewport. The shared component keeps its prior
default outside `/shop`; Home, Studio, Afterlight, product pages and
`/collections/{handle}` remain unchanged. TypeScript, all five safeguards and
scoped lint pass locally; `main` remains frozen. Exact next action: push only the
test branch and run the Final Shop Catalogue Layout Confirmation in the pending
QA file.

### Multi-colour product-card quick-add - 9 August 2026

A scoped refinement replaces the multi-colour card redirect with
compact swatch-only selection in a slim row below the image, never over it. It
filters the already-loaded live variants,
preserves M-first/next-size fallback, scopes Maximum in Bag per colour,
auto-selects the sole in-stock colour and disables sold-out colours. Swatch
selection performs no fetch. BAG, live availability refresh, server checkout
validation and Shopify hosted-checkout enforcement are unchanged. Optimized
build, TypeScript, five safeguards and full lint pass with zero errors. `main`
remains frozen. Exact next action: run the focused multi-colour quick-add
confirmation on the latest test-branch preview.

A focused follow-up keeps the Admin-configured card image before any swatch
selection, then prioritizes the exact selected Shopify variant image used by
BAG over the first tagged gallery image. No inventory or network path changed.

### 12 August 2026 - Payment/order test phase complete

Razorpay is approved and active, with the GST certificate recorded. The Shopify
All-in-one Razorpay Payment Gateway is authorized and active in Test mode; Bogus
Gateway is deactivated. Owner-verified test results: recoverable Netbanking
failure; captured Netbanking success visible in Razorpay Test dashboard; matching
paid Shopify order; correct committed/available inventory; separate fulfillment
with dummy tracking and shipping-confirmation email; and Shopify
cancellation/refund with Restock inventory and customer notification. No real
money moved.

Shopify Self-serve returns/cancellations and Default return/cancellation rules
remain off. DAWN uses email-only support for approved exchange/replacement and
does not allow cancellation after dispatch. The internal procedure is
`docs/REPLACEMENT_EXCHANGE_WORKFLOW.txt`.

Admin QA Sets 1-5 passed. Sets 6-7 remain deferred until real catalogue data is
entered. Current test branch is `codex/shopify-headless-migration` at `a859d8a`;
`main` remains frozen. The next phase is remaining Phase 3A storefront
hardening: responsive UX, accessibility, performance, SEO and analytics. Final
catalogue/inventory entry and live-mode payment/refund testing remain launch
gates.

### 14 August 2026 - Phase 2B legal/contact release ready

Shopify business, policy, checkout, domestic shipping and tax configuration is
complete. Matching headless About, Privacy, Terms, Return / Exchange, Shipping
and Contact routes use the Shopify-accepted Sarvottam Complex Road Adarsh Nagar
principal address, a seven-day exchange window, no routine returns, no
cancellation after dispatch, and the confirmed processing/delivery estimates.
Legal headings are bold and title case. The Snitch-style six-link footer is
balanced on desktop, stacks centrally on mobile, and centers Instagram/Facebook
icons.

The Contact form sends from `website@forms.dawnclothing.in` through Resend to
`dawncares@dawnclothing.in`, with customer Reply-To, server validation,
same-origin enforcement and a honeypot. `RESEND_API_KEY` is a required
Cloudflare secret and is not stored in source. TypeScript, six safeguards,
optimized Next build and the full OpenNext bundle pass locally. Exact next
action: push the test branch, verify all six pages/footer on preview desktop and
mobile, then submit one real Contact message and confirm inbox/Reply-To.

### 16 August 2026 - Phase 2B policy/contact QA complete

The owner confirmed every focused desktop/mobile check passed for About,
Privacy, Terms, Return / Exchange, Shipping and Contact, including bold
title-case headings, the six-link footer, centered social icons, validation and
real Resend delivery/Reply-To. The Contact success response promises a reply
within 1–2 business days. Public support phone lines are removed from Contact
and About customer care; the Grievance contact phone remains. Afterlight and
repeatable homepage showcase content is centered on desktop/mobile with safe
long-title wrapping.

The verified code checkpoint is `8b06f16` on
`codex/shopify-headless-migration`; documentation closeout follows it on the
same branch. `main` remains frozen. Completed: Admin QA Sets 1–5, Razorpay
test-mode payment/order lifecycle, Shopify policy configuration, Phase 2B
website QA and Contact-email verification. Deferred to the launch gate: real
catalogue/inventory, vendor-approved courier/return address and Shiprocket,
Admin Sets 6–7, final real-order notifications and one controlled live
payment/refund.

Exact next action: begin Phase 3A storefront hardening with a read-only
desktop/mobile baseline audit of UX, accessibility, performance and technical
SEO, then implement only the first confirmed issue on the test branch.

### 16 August 2026 - Cloudflare build-minute optimization complete

Workers Builds for `dawn-clothing` now includes `*` and excludes `docs/*`,
`*.md` and `*.txt`. Documentation-only pushes are skipped, while any push that
contains application or configuration changes continues through the existing
production/non-production build flow. The owner supplied a confirming dashboard
screenshot. Nothing else changed: production branch remains `main`, preview
branch builds remain enabled, and runtime code, variables, secrets, API token,
routes, domains, active deployments, Shopify and `main` are untouched. Do not
delete old Worker versions merely to save quota; they do not consume build
minutes or request quota and remain useful for rollback.

Exact next action: begin Phase 3A storefront hardening with the required
read-only startup audit, then implement only the first confirmed issue on
`codex/shopify-headless-migration`.

### 16 August 2026 - Phase 3A keyboard accessibility and SEO local checkpoint

The approved local hardening adds a skip link, visible keyboard focus, inert
closed drawers, modal BAG/mobile-navigation focus trapping, Escape close and
focus restoration. It also adds generated robots/sitemap routes, canonical URLs
and Shopify-backed Product/Offer JSON-LD. Product, inventory, BAG mutation,
checkout and payment safeguards are unchanged. TypeScript, seven source
safeguards, lint and the optimized build pass; the build generated both SEO
routes using the expected local Shopify fallback. Nothing was committed,
pushed, deployed or changed externally; `main` remains frozen.

Exact next action: continue remaining Phase 3A hardening locally, then use one
combined test-branch push and preview for keyboard and SEO owner QA.

### 16 August 2026 - Phase 3A product gallery 4:5 local checkpoint

Product detail galleries now use one 4:5 portrait viewport across desktop,
tablet and mobile. The desktop layout is centered with a capped 760px media
column and 520px buy panel; breadcrumb, heading, price and description spacing
were refined. Media remains `object-fit: contain`, so there is no storefront
crop or artificial zoom. Three exact 1600x2000 WebP Shopify test examples are
in `output/shopify-product-examples/`.

No ProductDetail behavior, Shopify catalogue query, variant/inventory logic,
BAG mutation, checkout safeguard or Admin code changed. TypeScript, seven
source safeguards, lint and optimized build pass. Nothing was committed,
pushed, deployed or changed externally; `main` remains frozen.

Exact next action: complete remaining Phase 3A performance hardening, then make
the owner-approved combined test-branch push and QA keyboard/SEO/product layout
on the preview.

### 16 August 2026 - Phase 3A final pre-push spacing refinement

The Home-only manifesto statement was removed from storefront rendering. The
marquee-to-products gap is now 56px desktop / 48px mobile, and the product
accordions-to-related-products gap is 64px desktop / 52px mobile. The
Afterlight manifesto and Shopify-backed Admin content model remain unchanged.
TypeScript, seven safeguards, lint and optimized build pass. Commerce and Admin
safeguards are unchanged.

Exact next action: push this combined Phase 3A checkpoint to
`codex/shopify-headless-migration`, then owner-QA Home and one product page on
desktop and mobile.

### 16 August 2026 - Combined Phase 3A checkpoint pushed

The verified combined code checkpoint is `0943f2f` on
`codex/shopify-headless-migration`. It contains keyboard accessibility,
technical SEO, the responsive 4:5 product gallery and the approved Home/product
spacing refinements. `main` remains frozen. User-owned files and local Shopify
image examples were not staged or pushed.

Exact next action: after the Cloudflare branch preview completes, owner-QA Home
and one product page at desktop and mobile widths.

### 16 August 2026 - Phase 3A typography local checkpoint

DM Serif Display covers storefront/Admin headings and product names; Manrope
covers navigation, prices, descriptions, options, buttons and supporting text.
Responsive display sizes are reduced, product breadcrumb/drop rows are removed
and the mobile product panel is compacted. Product, inventory, BAG, checkout and
Admin action logic is unchanged. Headless BAG/cart styling is included, while
Shopify-hosted checkout typography remains a Shopify Checkout branding task.

TypeScript, seven safeguards, lint and production build pass. Nothing was
committed, pushed, deployed or changed externally; `main` remains frozen.

Exact next action: owner-review Home, one product page and Admin at desktop and
mobile widths, then approve the single test-branch push.

### 16 August 2026 - Typography checkpoint pushed

Verified code commit `3fb9a3c` is pushed to
`codex/shopify-headless-migration`; remote `main` remains frozen at `ba4cfcc`.
User-owned files remain unstaged and unpushed.

Exact next action: after the preview finishes, owner-QA Home, one product page
and Admin at desktop and mobile widths.

### 16 August 2026 - Phase 3A discount/offer local checkpoint

The local branch now has Shopify Cart API discount-code apply/remove,
deduplication, invalid-code rollback, automatic/code discount display and
Shopify-calculated BAG totals. Repeatable Shopify-backed Public Promotions feed
compact product/BAG offer cards; code cards Copy on product and Apply in BAG,
while blank-code records label automatic offers. Product size controls are
circular and stay in one responsive row.

Inventory limits, unavailable-line recovery and both checkout stock validations
remain unchanged. TypeScript, seven safeguards, lint and production build pass.

Exact next action: push the scoped test-branch checkpoint, then run the focused
discount/offer preview QA documented in `docs/PROJECT_DAWN_PENDING_QA.txt`.

### 16 August 2026 - Discount/offer checkpoint pushed

Verified code commit `8336fc3` is pushed to
`codex/shopify-headless-migration`; remote `main` remains frozen at `ba4cfcc`.
User-owned files remain unstaged and unpushed.

Exact next action: after the preview finishes, run the focused empty-offer,
single-code and automatic-discount QA in the pending QA file.

### 16 August 2026 - Shopify-only discounts and compact price details ready

Public offer discovery now reads only active Shopify discounts tagged
`storefront` through the server-only Admin API (`read_discounts`). DAWN
Exclusive and influencer discounts stay private when untagged. The prior DAWN
Admin Public Promotions interface/save path is removed; existing records remain
untouched and unused. Shopify still owns eligibility, combinations, calculated
amounts and hosted checkout display.

The BAG has a closed expandable Discount Code control above Bag Total, Coupon
Discount and Grand Total. Home Drop 001 and product Other Pieces typography and
spacing are compacted, and the obsolete first-drop description is removed.
TypeScript, seven safeguards, lint and optimized production build pass; all
inventory, quantity, BAG mutation and checkout-stock protections remain intact.

Exact next action: push this scoped checkpoint, approve `read_discounts` for
the installed DAWN Shopify app, then run `docs/PROJECT_DAWN_PENDING_QA.txt`.

### 16 August 2026 - Shopify-only discount/layout checkpoint pushed

Verified commit `e04d928` is pushed only to
`codex/shopify-headless-migration`; remote `main` remains frozen at `ba4cfcc`.
User-owned files remain unstaged and unpushed.

Exact next action: add `read_discounts` to the DAWN Shopify app, release and
approve the scope change, tag SUPER10 with `storefront`, then run the focused
discount/layout preview QA.
