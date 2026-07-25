# DAWN Cloudflare and D1 runbook

This is the owner-facing reference for DAWN's Cloudflare infrastructure. It
keeps routine checks repeatable and prevents staging work from accidentally
changing production.

## Ownership

- Cloudflare owner: the official DAWN admin mailbox
- Source repository: private `prateekjoshi154/project-dawn`
- Cloudflare credentials are stored by Wrangler outside this repository.
- No API token, OAuth token, password or provider secret belongs in Git.

## Environments

| Environment | Worker name | D1 database | Region | Current state |
| --- | --- | --- | --- | --- |
| Staging | `dawn-clothing-staging` | `dawn-commerce-staging` | APAC | Schema installed and verified |
| Production | `dawn-clothing-production` | `dawn-commerce-production` | APAC | Empty; reserved for launch |

Both Workers use the application binding name `DB`. Environment-specific IDs
are non-secret infrastructure identifiers stored in `wrangler.jsonc`.

## What Wrangler is

Wrangler is Cloudflare's official command-line administration tool. It creates
and inspects D1 databases, applies migrations, deploys Workers and reads logs.
It is not part of the running storefront. A deployed site continues running if
Wrangler is unavailable, and the same operations remain available through the
Cloudflare dashboard and API.

The project pins a tested Wrangler version. `scripts/run-wrangler.mjs` also uses
the computer's trusted certificate store, which is required on the current
corporate laptop without weakening HTTPS security.

The production dependency audit was clean when this infrastructure was
prepared. Development-only tool advisories are tracked separately and never
justify a forced downgrade or disabling security checks.

## Safe routine commands

Run these from the project folder:

```text
npm run cloudflare:whoami
npm run db:staging:list
npm run db:staging:apply
npm run db:production:list
```

`db:staging:apply` applies only migration files that have not already been
recorded. It creates a D1 backup before each migration.

Do not run `npm run db:production:apply` casually. Before a production
migration:

1. Commit and push the exact migration.
2. Apply and test it in staging.
3. Confirm the staging database integrity and application behavior.
4. Confirm a current D1 backup is available.
5. Apply to production during a planned release.

## DNS and Zoho safety

`dawnclothing.in` remains registered and DNS-managed at Hostinger. Creating the
Cloudflare account and D1 databases did not change DNS.

Before any future nameserver change, copy and verify every Zoho MX, SPF, DKIM,
DMARC and other required DNS record inside Cloudflare. Do not change
nameservers until the records match and a rollback copy exists.

## Deployment boundary

The current ChatGPT Sites prototype and the DAWN-owned Cloudflare account are
separate hosting surfaces. The account-owned D1 databases are final DAWN
infrastructure. A direct Cloudflare staging deployment will happen only after
the admin authentication boundary is adapted and tested for Cloudflare.

The Worker authentication boundary is prepared to validate Cloudflare Access
JWT signatures, issuer and application audience. Before staging deployment:

1. Create the DAWN Zero Trust team domain.
2. Create an Access application for the staging Worker.
3. Allow only the approved admin email and require the chosen login/MFA method.
4. Configure Cloudflare's standard `POLICY_AUD` variable and
   `ADMIN_ALLOWED_EMAILS` outside Git. `TEAM_DOMAIN` is the public
   `https://dawnclothing.cloudflareaccess.com` origin stored in the
   environment configuration.
5. Test login, logout, rejection and role checks before enabling any write.

Staging uses `CLOUDFLARE_ACCESS_SCOPE=all`, so the entire Worker fails closed
until Access is fully configured. Production uses
`CLOUDFLARE_ACCESS_SCOPE=admin`, keeping the storefront public while requiring
verified Access identity for `/admin` and `/api/admin`.

Both environments use `keep_vars`, so a routine deployment preserves
dashboard-managed values such as `POLICY_AUD` and `ADMIN_ALLOWED_EMAILS`.

Production deployment, production migration and domain cutover are separate
approved actions.
