# Headless Shopify Magic Checkout trial

Status: implemented locally on `codex/razorpay-magic-checkout`, disabled by
default. No deployment, payment, Shopify order, stock change or provider-account
configuration has been performed by this implementation.

## Provider setup required

Ask Razorpay to connect the Shopify store to the merchant ID using its Magic
Shopify app and authorise the headless Shopify APIs. Ordinary Magic dashboard
access alone does not establish this connection. The documented endpoints
return authorization failures until Razorpay completes it.

Official guide:
https://razorpay.com/docs/payments/magic-checkout/shopify/custom/web-integration-nextjs

Configure the trial environment only after linking:

- `RAZORPAY_MAGIC_ENABLED=true`: opt-in runtime setting; absent/false keeps
  Shopify hosted checkout.
- `RAZORPAY_KEY_ID`: the linked account's public key ID (server configuration,
  returned only when starting checkout).
- `RAZORPAY_KEY_SECRET`: server-only secret. Never put it in a public variable,
  source control, chat, logs or browser code.

## Admin switch and isolation

`Admin > Checkout` provides an owner-only Native / Magic choice using the
existing authenticated session, CSRF and same-origin checks. Missing/unreadable
settings default to Native. Magic can only be selected when the environment
flag and credentials are configured. Both the flag and saved choice must allow
Magic before the pop-up can start.

Preferences are stored in private `dawn_checkout_settings` metaobjects using a
SHA-256-derived handle for the exact website hostname (including local port).
Localhost, each preview host and the live domain have independent preferences,
even when connected to the same Shopify shop. No normal content record is
changed. The definition and preference are created only on an explicit owner
save; merely building or viewing the page does not create Shopify data.

Main has not been merged, pushed or deployed. Live checkout has not been
switched. Future production activation requires a separately configured
production environment and an owner save on the production hostname.

Do not change `wrangler.jsonc` to enable production during the trial. The guide
specifies live keys; confirm with Razorpay whether a linked sandbox/test MID is
available before attempting any payment. Do not assume test keys can access
the Shopify Magic endpoints.

## Implemented flow

1. The existing `/api/checkout` rereads the cookie-owned Shopify cart and checks
   availability/quantity as before. Prices never come from the browser.
2. When opted in, the server sends current Shopify variant/product IDs,
   quantities, full cart token, notes and attributes to
   `magic/checkout/shopify`, then calls `magic/order/shopify`.
3. The browser loads the Razorpay adapter and SDK on checkout interaction, opens
   the pop-up and passes the existing coupon explicitly. Multiple applied codes
   use native checkout because the documented prefill supports only one code.
4. The completion endpoint validates the signed, HttpOnly order session and
   Razorpay HMAC signature, and fetches payment status server-side. Only an INR
   payment captured against that order proceeds to `1cc/shopify/complete`.
5. After confirmed Shopify order creation, redirect only to an HTTPS order URL
   on the original Shopify checkout host or configured store/site host. Clear
   only the cart that initiated payment; retain signed confirmation for replay.

SDK initialization failures may fall back to native Shopify checkout before a
payment starts. After a success callback, confirmation failure retains a receipt
in memory and tab session storage. The checkout button retries confirmation
rather than collecting payment again. Session storage contains payment IDs and
the returned signature, never account credentials. The signed server session
expires after one hour. Closing the tab, blocked storage, session expiry,
overlapping checkouts across tabs and a lost provider-completion response still
require reconciliation testing; do not treat browser callbacks as durable
order recovery. There is no new merchant webhook/reconciliation service yet.

## Activation acceptance tests — still required

Local verification: production Next.js build and TypeScript passed using local
fallback catalogue data (production Admin secrets are not installed locally).
Scoped lint passed; existing image warnings in CommerceShell are unrelated.
Run `npm run test:checkout` for mocked provider/security tests, and `npm test`
for the build, existing source-integrity checks and checkout tests together.
These checks do not prove real provider authorization or transaction behavior.

- Verify the Shopify app/MID link and endpoint authorization.
- Confirm an ordinary prepaid purchase creates exactly one Shopify order with
  correct customer, products, variants, quantities, taxes and shipping.
- Confirm inventory decreases at the correct location; cancellation/refund and
  restocking follow the store's operational settings.
- Compare automatic offers and entered codes with the native checkout total.
  Test free shipping and discount combinations; confirm excluded cases use the
  fallback without losing savings.
- Test last-item concurrent purchases. Razorpay documents a post-payment stock
  race with automatic refund by default; leave overselling disabled.
- Test close/reopen, failed payment, double-clicks, refresh after payment,
  confirmation retries, network loss, two tabs, paid-order reconciliation and
  support recovery. Confirm provider completion is idempotent on retry.
- Test mobile UPI intent/return and the order-status URL on the custom domain.
- Configure and verify GA4/Meta purchase attribution in Razorpay. Current code
  sends source origin only; it does not yet forward GA/Meta session identifiers
  or emit new purchase events.
- Confirm COD/partial-COD callback shape and payment verification with Razorpay
  before enabling those methods. This first adapter implements the documented
  captured-prepaid callback; COD and deposits are NOT verified as implemented.
- Confirm platform eligibility and merchant terms for the provider-managed flow.

## Performance and requests

No Razorpay script loads while browsing. Checkout adds the small adapter import
and, when enabled, the provider SDK. Normal cart reads have a few additional
Shopify fields (product ID, note and attributes), without extra requests.

With Magic enabled: the existing checkout Worker invocation adds two Razorpay
subrequests and one uncached Shopify Admin preference query (token renewal may
add a request when necessary). Native selection while the trial flag is on
only reads the preference; with the flag off no preference query is made on
checkout. A successful payment adds one completion Worker invocation with
two subrequests (payment verification and Shopify order completion through
Razorpay). A replay with signed confirmation needs no provider request.
Retries, provider-hosted checkout traffic and future webhooks are separate;
no claim of zero latency or exact production cost is made.

## Cashfree parallel trial

Cashfree public guides found:

- https://www.cashfree.com/docs/payments/checkout/integration-one-click-checkout
- https://www.cashfree.com/docs/payments/checkout/offers/shopify
- https://www.cashfree.com/docs/payments/checkout/cod/configure

The custom-site guide documents OCC fields on PG orders but not automatic
Shopify order/inventory integration. Request the headless Shopify handoff guide
and app connection before implementing that bridge. Keep a separate branch.
