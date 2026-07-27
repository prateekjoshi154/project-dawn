# DAWN current state and recovery handoff

Last updated: 27 July 2026 (IST)

This file is the first place to read after a restart, crash, laptop transfer, or
new Codex task. It records completed work, the exact stopping point, and the
next safe action. It must never contain tokens, passwords, customer data, or
other secrets.

## Resume in this order

1. Read this file.
2. Read `docs/IMPLEMENTATION_CHECKLIST.md`.
3. Read `docs/PRODUCTION_ARCHITECTURE.md`.
4. Run `git status --short --branch`.
5. Continue only the **Exact next action** below.

## Non-negotiable operating rules

- Never use the Codex in-app browser for this project. Use Google Chrome.
- Do not reveal or paste private tokens, admin tokens, credentials, or payment
  data into chat, documentation, Git, screenshots, or command output.
- Do not deploy, push, merge, change DNS, run migrations, or configure payments
  without an explicit checkpoint and user approval.
- Preserve the existing storefront design, pages, responsive behaviour,
  animations, artwork, and source assets.
- Work one verified checklist step at a time and update this handoff after each
  completed milestone.

## Git checkpoint

- Repository: `prateekjoshi154/project-dawn`
- Current branch: `codex/shopify-headless-migration`
- Current committed checkpoint:
  `1098f329371ba57f41b03534228ca5c2f4b39364`
- Commit: `Migrate storefront foundation to Shopify headless architecture`
- This branch has not been pushed or deployed.
- `main` remains unchanged.
- `tmp/` is an existing untracked transferred preview folder. Do not delete,
  clean, add, or commit it without a separate review.

## Architecture checkpoint

- Next.js 16 + React 19 storefront and animations are preserved.
- Cloudflare Workers will host Next.js through OpenNext.
- Shopify is the commerce source of truth for products, variants, inventory,
  cart, checkout, payments, customers, and orders.
- Shopify also stores editable content through pages, menus, Files, and
  metaobjects.
- Shopify native admin handles commerce.
- The future DAWN `/admin` panel handles only approved content, sections, pages,
  navigation, preview, and publishing.
- Cloudflare D1, Cloudflare Access/Zero Trust, ImageKit, and a separate custom
  commerce database are not part of the final architecture.
- The original master brief referred to Cloudflare Pages. Current Cloudflare
  guidance and the verified adapter require a Cloudflare Worker deployment for
  full-stack Next.js through OpenNext. The minimal Worker is only the Next.js
  runtime; it is not the retired custom D1/Access backend.

## Verified local baseline

- Portable Node.js and npm are available through `dawn.cmd`.
- `npm run build` passes.
- Source-integrity tests pass.
- Lint passes with no errors; the remaining image warnings are documented and
  intentional until Shopify CDN image handling is connected.
- OpenNext and Wrangler are installed and configured, but this branch has not
  been deployed.
- A typed, server-first Shopify Storefront API client is implemented.
- `npm run shopify:verify` passes against the live store without printing
  credentials.

## Shopify checkpoint

- Shopify store owner access is confirmed.
- A paid Shopify plan has been purchased.
- The official Headless sales channel is installed.
- The headless storefront is named **Dawn Website**.
- Store domain: `18f0ev-51.myshopify.com`.
- The public and private Storefront tokens are configured in ignored local
  environment storage. Their values are not documented or committed.
- The authenticated Storefront API probe succeeds.
- The Shopify catalogue currently contains zero products, so the public site
  intentionally remains on its local fallback catalogue.
- Storefront permissions were saved and manually verified:

  - Enabled: product listings, product inventory, content, read checkout, write
    checkout, and metaobjects.
  - Disabled: product tags, pickup locations, customer read/write/tags, selling
    plans, bulk read/write, bundles, and Shop Pay instalment pricing.

Customer accounts are optional for the first release. If added later, use
Shopify's Customer Account API rather than the legacy Storefront customer
permissions.

## Secret/configuration status

- `.env.local` is ignored by Git.
- It contains the previously configured allowed-admin-email setting, the
  Shopify store domain, and the public/private Storefront tokens.
- No Shopify Admin API token is configured.
- Never copy environment values into this handoff. Record only whether each
  variable is configured.
- `scripts/configure-shopify-local.ps1` safely updates Shopify values from the
  clipboard without printing them and clears copied tokens afterward.

## Exact next action

Configure Shopify's basic store identity before creating products: confirm the
store name, India/INR market and currency, business address, inventory
location, and customer-facing contact details. Do not invent the legal
business address; obtain it from the user if Shopify does not already have it.

After store identity is verified, define the DAWN product/variant model and
create the first product in Shopify before replacing any local catalogue data.

## Verification commands

Run from the repository root:

```powershell
.\dawn.cmd npm run build
.\dawn.cmd npm test
.\dawn.cmd npm run lint
```

Do not run `npm run deploy` until the launch checklist reaches the Cloudflare
preview step and the user explicitly approves deployment.
