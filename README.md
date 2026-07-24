# Project Dawn

Private source repository for **DAWN**, a modern clothing and streetwear brand
being developed for a pan-India launch at `dawnclothing.in`.

## Current status

The repository contains the working storefront, responsive shopping pages,
product-detail galleries, cart interactions, original product mockups and
transparent print artwork. The production commerce schema is now defined;
the protected admin shell and its first read-only catalogue view are in place.
Catalogue editing, media, payments and fulfilment integrations are the next
phase.

## Local development

Requirements: Node.js `>=22.13.0`.

```bash
npm install
npm run dev
```

On a Windows computer without administrator access, install the verified
project-local runtime and run commands through the DAWN launcher:

```powershell
.\setup-node.cmd
.\dawn.cmd npm run dev
```

The portable runtime is stored in `.tools/` and is intentionally not committed.

Useful checks:

```bash
npm run lint
npm test
```

## Repository map

- `app/` — storefront pages, protected admin workspace, styling and API routes
- `lib/catalog.ts` — current prototype product catalogue
- `public/images/` — website imagery, product mockups, and print-ready artwork
- `db/` and `drizzle/` — database schema and migration foundation
- `docs/PRODUCTION_ARCHITECTURE.md` — production data, media and security boundaries
- `docs/IMPLEMENTATION_CHECKLIST.md` — master delivery checklist and owner self-service boundaries
- `worker/` and `vite.config.ts` — current Cloudflare/vinext prototype runtime
- `BRAND_FOUNDATION.md` — initial DAWN brand and visual direction
- `PROJECT_PLAN.md` — product and implementation planning

## Security baseline

- Secrets and API keys must be supplied through environment variables.
- `.env*`, dependencies, build outputs, local tooling data, and generated
  working files are excluded from Git.
- Payment-card data, CVV, and UPI credentials must never be stored by DAWN.
- Production changes should use reviewed commits, staging, migrations, backups,
  and server-side payment verification.

## Production note

This is currently a prototype. It must not be treated as a production commerce
system until the backend, database, authentication, payment gateway, security
controls, monitoring, and deployment pipeline are implemented and tested.
