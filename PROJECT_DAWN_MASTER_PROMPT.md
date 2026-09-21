# PROJECT DAWN — CANONICAL MIGRATION AND CONTINUATION PROMPT

> Last updated: 2026-09-21 (Asia/Kolkata)
>
> **Current-status override — 5 September 2026:** production is live on
> `main` at `b13db46`. Active Worker
> `b3f07983-8945-4d39-9870-7334630c7460` has production cart and checkout
> enabled. The current handoff files supersede historical instructions below
> that say to freeze main or leave commerce flags off.
>
> **Current-status override — 21 September 2026:** `main` is `98ae1a3` and
> contains the reviewed Judge.me + R2 review release and floating Add to Bag
> bar. Ads are running; Meta Pixel, Google Search Console and current SEO are
> complete. Read `docs/CURRENT_STATE.md`; it supersedes all historical branch,
> release and browse-only statements below.
>
> This file is the canonical handoff for continuing Project Dawn on another laptop, another Codex task, or another OpenAI account. It intentionally contains no passwords, API-token values, private keys, or `.env` contents.

## Copy/paste this prompt into the new task

You are continuing **Project Dawn**, a custom headless clothing storefront. The project folder open in your workspace is the most complete local copy. Work carefully from this folder and preserve its existing design, animations, content, source code, and Git history.

### 1. First actions — read-only only

Before editing, installing, deploying, or changing any external service:

1. Confirm the workspace root and read this file completely:
   - `C:\Users\Sweet\Project Dawn\PROJECT_DAWN_MASTER_PROMPT.md` on the current laptop.
   - On another laptop, use the equivalent absolute path inside the opened Project Dawn folder.
2. Read, if present:
   - `<PROJECT_ROOT>\AGENTS.md`
   - `<PROJECT_ROOT>\README.md`
   - every `AGENTS.md` in relevant subdirectories
   - every Markdown file under `<PROJECT_ROOT>\docs` whose name contains `HANDOFF`, `CHECKLIST`, `ROADMAP`, `LAUNCH`, `SHOPIFY`, or `CLOUDFLARE`
   - `docs\CURRENT_STATE.md`, `docs\PROJECT_DAWN_PENDING_QA.txt`,
     `PROJECT_DAWN_HANDOFF_MASTER_PROMPT.md`, `PROJECT_PLAN.md` and `README.md`
3. Perform a concise, read-only Git assessment:
   - current branch and `git status`
   - configured remotes
   - recent commit history
   - local branches and remote-tracking branches
   - tracked modifications, untracked files, and ignored local files
   - ahead/behind state relative to the relevant remote branch
4. Inspect the project structure, `package.json`, lockfile, framework configuration, Cloudflare/Wrangler configuration, Shopify modules, and documentation.
5. Inspect only environment-variable **names and requirements**. Never print, reveal, copy into chat, commit, or upload any secret value.
6. Report the verified state briefly before doing any write or external action.
   Include the current phase, passed milestones, remaining phase-wise checklist,
   pending QA subset and one exact next action. Do not assume this handoff's Git
   branch or commit is still current; verify it.

During this initial assessment, do **not** pull, push, merge, reset, clean, discard, delete, install, reformat, migrate, deploy, change DNS, rotate credentials, or edit files.

### 2. User and collaboration style

The owner wants a fast, calm, step-by-step collaboration:

- Do one clearly bounded step at a time.
- Use the least time and complexity genuinely required for the task.
- Do not get stuck in repeated checks, long command loops, excessive documentation reviews, or speculative redesigns.
- Do not over-test. Test in proportion to the risk, and stop when the acceptance check passes.
- Lead with the result and keep explanations short unless the owner asks for detail.
- Before any consequential external change, explain exactly what page or setting is involved.
- At the end of each completed step:
  1. update this handoff and the relevant live checklist/document;
  2. briefly state which pages/services were visited and which operations were performed;
  3. give a short recap and the single recommended next action.
- Never use the Codex/ChatGPT in-app browser. The owner has experienced crashes with it. Open and test external pages only in **Google Chrome**, unless the owner explicitly requests something else.
- Preserve the exact visual identity: advanced animations, transitions, desktop experience, responsive behavior, product layouts, typography, and content structure.
- Do not replace the existing architecture or redesign the site unless explicitly approved.
- Never expose secrets in terminal output, screenshots, chat, documentation, Git, or deployment logs.
- Never delete/reset/clean/discard existing work without explicit approval.
- Do not push `main` without first validating the intended changes through the preview branch and receiving approval.

### 3. Project identity and architecture

- Project: **DAWN clothing website**
- Public domain: `https://dawnclothing.in`
- GitHub repository: `https://github.com/prateekjoshi154/project-dawn`
- Git production branch: `main`
- Preview/recovery branch used during the Shopify migration: `codex/shopify-headless-migration`
- Frontend: custom **Next.js** storefront, deployed as a Cloudflare Worker through OpenNext/Wrangler.
- Commerce backend: **Shopify headless**.
- Shopify store domain: `18f0ev-51.myshopify.com`
- Shopify Headless storefront name: **Dawn Website**
- Branded Shopify subdomain: `shop.dawnclothing.in`
- Cloudflare Worker: `dawn-clothing`
- Production Worker URL: `https://dawn-clothing.dawnclothing.workers.dev`
- Preview Worker pattern: `*-dawn-clothing.dawnclothing.workers.dev`
- Domain registrar: **Hostinger**.
- Authoritative DNS and web proxy: **Cloudflare**.
- Business email: **Zoho Mail**; its MX, SPF, DKIM, verification, and DMARC records must be preserved as DNS-only records.

Architecture boundaries:

- Shopify owns products, variants, inventory, discounts, cart, hosted checkout, orders, customers, payment-provider configuration, shipping rules, and taxes.
- The Next.js/Cloudflare application owns the custom customer-facing design, animations, editorial content, layout, and storefront interactions.
- Product and variant media should ultimately come from Shopify.
- Hero images, banners, Studio/editorial assets, and other non-commerce visual content currently live with the repository and are bundled into the Cloudflare deployment.
- No D1 database should become a second source of truth for Shopify commerce data.
- A future custom admin/CMS may control editorial sections, pages, navigation, preview, and SEO, but must stay separate from Shopify commerce operations.

### 4. Exact source-of-truth locations

Canonical handoff and recovery entry point:

- `<PROJECT_ROOT>\PROJECT_DAWN_MASTER_PROMPT.md` — this file; always read first and keep current.
- `<PROJECT_ROOT>\README.md` — project overview and local setup instructions.
- `<PROJECT_ROOT>\docs\` — read every relevant handoff, checklist, roadmap, launch, Shopify, and Cloudflare Markdown file found here. File names may evolve; do not guess or ignore them.

Important implementation/configuration entry points to inspect rather than rewrite blindly:

- `<PROJECT_ROOT>\package.json`
- the committed package lockfile
- `<PROJECT_ROOT>\wrangler.jsonc` or the actual committed Wrangler configuration
- `<PROJECT_ROOT>\open-next.config.ts` if present
- `<PROJECT_ROOT>\next.config.ts` or the active Next.js config
- `<PROJECT_ROOT>\lib\shopify\catalog.server.ts`
- all files under `<PROJECT_ROOT>\lib\shopify`
- the active cart provider/store and cart UI components (locate with `rg`, because names may change)
- product listing/card components and product-detail routes (locate with `rg`)
- global navigation, bag/cart drawer/page, checkout action, and post-checkout return handling
- the public/static asset folders containing hero, Studio, banner, campaign, and product-placeholder assets
- `.env.example` or other committed environment templates, if present

Do not infer an exact commit SHA from this document. GitHub and the local copy may have advanced; verify Git before continuing.

### 5. Secret and environment-variable policy

The Shopify Storefront private token and any other private credentials must exist only in approved secret stores or ignored local environment files.

- Never commit `.env`, `.env.local`, `.dev.vars`, token exports, credentials, certificates, or private configuration.
- Never print their values.
- For a laptop move, transfer needed secrets separately through a secure method; GitHub is not a secret backup.
- Verify `.gitignore` before doing any Git operation involving local configuration.
- Cloudflare build/runtime secret values must remain encrypted in Cloudflare.
- It is safe to document variable names and where each one is configured, but not their values.
- If a token may have appeared in a screenshot, log, or commit, stop and recommend rotating it before continuing.

Known Shopify environment requirements must be confirmed against the current code and templates. In particular, verify the Shopify store domain, Storefront API version, public/private Storefront token usage, and any public site URL/checkout return URL variables. Do not invent missing names; derive them from the actual source.

### 6. Cloudflare Git deployment configuration

The intended Cloudflare Git integration is:

- Repository: `prateekjoshi154/project-dawn`
- Production branch: `main`
- Root directory: `/`
- Build command: `npm run build:cloudflare`
- Production deploy command: `npm run deploy:cloudflare`
- Non-production builds: enabled
- Non-production deploy command: `npm run upload:cloudflare`
- Shopify private Storefront token: encrypted Cloudflare build/runtime secret, never plaintext in Git.

Expected behavior:

- A push to `codex/shopify-headless-migration` creates/updates a non-production Worker version and a branch-specific preview URL.
- A push to `main` builds and deploys production, which serves `dawnclothing.in` through the `dawn-clothing` Worker custom domain.
- First test locally when practical, then preview branch, then production `main` after approval.
- Never assume a build succeeded merely because Git push succeeded. Check the relevant Cloudflare deployment result once, then test the intended URL.

### 7. Verified completed progress as of this handoff

Infrastructure and launch:

- The custom Next.js storefront is live at `https://dawnclothing.in` through Cloudflare.
- `www.dawnclothing.in` is proxied and redirects permanently to the root domain while preserving the path/query string.
- Cloudflare is authoritative DNS; Hostinger remains the registrar.
- Zoho mail records were preserved, and inbound/outbound mail was tested successfully after the nameserver migration.
- Cloudflare Git integration is connected to the GitHub repository.
- Desktop and mobile storefront reviews had passed before Phase 2 work.

Shopify catalogue:

- The Headless sales channel/storefront is configured.
- Five provisional products exist:
  1. Cycle at Dawn Tee
  2. Metro Pulse Tee
  3. Night Transit Tee
  4. Skyline Anime Tee
  5. Local Frequency Tee
- Standard size options: `XS`, `S`, `M`, `L`, `XL`, `XXL`.
- Current designs, garment colours, vendor, pricing, and final inventory are provisional pending physical samples and vendor selection.
- Temporary QA inventory was used for controlled cart/checkout tests and has
  been reset to zero for all 30 variants. Overselling remains disabled.
- SKUs are intentionally optional for now. Shopify product/variant IDs are the commerce identifiers. SKUs can be bulk-added later when operationally useful.

Cart and checkout:

- Shopify catalogue data is connected to the custom Next.js storefront.
- Product selection and add-to-cart work.
- Cart/bag state persists per browser session/device.
- Quantity updates and item removal work.
- The custom storefront redirects to Shopify hosted checkout.
- Storefront password protection was removed so hosted checkout is accessible.
- Shipping was configured as **Dawn Delivery** at ₹99.
- Automatic free shipping over ₹700 was configured using the automatic discount **DAWN EXCLUSIVE**.
- Checkout was visually confirmed to display ₹99 struck through and `FREE` when the threshold is met.
- Shopify's test/bogus payment gateway is active.
- A successful test payment and order were completed; test order `#1001` was created.

Domain/checkout branding:

- `shop.dawnclothing.in` was added to Shopify and connected through Cloudflare.
- It is intended to provide a branded Shopify checkout/account/order domain instead of exposing the random Shopify subdomain where Shopify permits.
- Do not transfer the registrar/domain to Shopify. Do not delete the Shopify Online Store/Horizon theme merely because the project is headless; keep it as a safe fallback until the complete return flow is verified.

### 8. Current synchronized stopping point

As of 3 August 2026, the branded checkout/account return flow, Buy again
deactivation, Bogus Gateway matrix, cart resilience, inventory race,
cancellation/restocking, zero-stock cleanup, India-only Shopify Admin review,
Gurugram fulfilment configuration and authenticated notification tests are
complete. The `/cart` compatibility behavior is verified on
`codex/shopify-headless-migration` but is not yet promoted to production.
Razorpay onboarding and Video KYC are submitted; approval is pending. The
internal policy pack is drafted but must not be published with unresolved
legal/GST/return-address fields.

The seven canonical remaining topics are:

1. Phase 2A production promotion and smoke test of the verified `/cart` fix.
2. Phase 2C Razorpay integration and controlled real-payment/refund QA.
3. Phase 2B legal, GST, vendor/courier and policy finalization.
4. Phase 3A secure content-only admin and Shopify content integration.
5. Phase 3A responsive UX, accessibility, performance, SEO and analytics.
6. Official-launch final catalogue, inventory and operational configuration.
7. Final transactional QA, approved production release and marketing enablement.

The owner selected topic `4`, Phase 3A secure content platform, as the next
workstream. First receive and structure the owner's admin-panel requirements;
do not implement before they are supplied. Topic `5` can follow. Topics `3`
and `2` wait for GST/Razorpay. At the launch gate, topic `6` final catalogue/
operations comes before the combined topic `1` production promotion and topic
`7` real-payment/end-to-end QA/release pass. The detailed current source is
`docs/CURRENT_STATE.md`; this section supersedes the historical checkpoint
below.

Verified checkpoint after the 6 August 2026 implementation push: test branch
`codex/shopify-headless-migration`, `HEAD` and upstream `b11e84f`, ahead/behind
`0/0`; `origin/main` remains `ba4cfcc`, with the test branch 24 commits ahead
and 0 behind. Local `main` is stale at `eb100c4`. This handoff sync is expected
to add one documentation-only commit above `b11e84f`; verify refs before acting.
Preserve the known user-owned modified/untracked files listed in the portable
handoff and never bulk-stage or clean the worktree.

All remaining development and QA stays on the test branch and its Cloudflare
preview. Keep `main` frozen. After Phase 3A, supported Razorpay test/dummy
flows, final catalogue/operations and the complete preview matrix pass, promote
the exact final commit to `main` once. Smoke-test production with commerce
flags off, then enable both `SHOPIFY_CART_ENABLED` and
`SHOPIFY_CHECKOUT_ENABLED` for the controlled real order/refund. Any failure
turns the flags off and returns the fix to the test branch.

#### Historical checkpoint — resolved; do not resume from here

The last successful end-to-end test exposed a return-flow issue:

- Checkout and payment succeeded.
- The Shopify order/account page worked.
- **Continue shopping** returned to the default Shopify Online Store/Horizon theme instead of `https://dawnclothing.in`.
- **Buy again** can open Shopify's native cart rather than the custom DAWN bag/cart.
- Some checkout URLs may still show the old `18f0ev-51.myshopify.com` host instead of the intended branded `shop.dawnclothing.in` host.

The next agent must resolve this as one focused task, without deleting Horizon or changing the architecture:

1. Verify `shop.dawnclothing.in` is fully connected, TLS-ready, and used by Shopify for checkout/account surfaces where supported.
2. Inspect Shopify checkout/customer-account configuration and the headless storefront setup for a supported storefront/return URL setting.
3. Configure Shopify's post-purchase/continue-shopping destination to `https://dawnclothing.in` if Shopify exposes a supported setting.
4. If Shopify does not expose that setting on the current plan, implement the smallest supported fallback—such as a clearly branded return-to-store link on the order status/account experience—without fragile theme hacks.
5. Verify the full flow once: custom storefront → bag → hosted checkout → test success → order status/account → return to `dawnclothing.in`.
6. Document the verified limitation of `Buy again` if Shopify necessarily owns that flow; do not promise custom-cart behavior unless it is actually supported and tested.

Use current official Shopify documentation for any plan/API limitation that could have changed. Do not guess.

### 9. Historical Phase 2 plan — completed or superseded

The list below records the earlier sequence and must not be treated as the
current next action. Use the seven-topic roadmap above.

1. Fix and verify the branded checkout/account/return flow described above.
2. Run the remaining bogus-gateway outcomes:
   - card number/value `2`: declined transaction
   - card number/value `3`: gateway failure
   - verify the customer receives a clear error and no paid order is created.
3. Confirm cart loading, unavailable-item, network-error, and retry states are understandable and do not freeze the storefront.
4. Confirm legal business name, store address, policies, taxes, shipping zones, notification sender, and Zoho notification deliverability.
5. Choose and onboard the real India payment provider:
   - preferred direction discussed: Razorpay with UPI and cards, subject to Shopify's current supported provider list, fees, KYC, and account approval;
   - **Cards Onsite by 1Razorpay** is card-focused and is not automatically the complete UPI/COD solution;
   - COD is a separate Shopify manual-payment decision and should be enabled only after the operational process is ready.
6. Complete real-provider test mode/KYC configuration if supported, then one controlled live low-value payment test after explicit approval.
7. Retest the entire purchase flow when final vendor, colours, images, prices, SKUs (if needed), weights, and real inventory are entered. The code should not require changes merely because inventory values change.

### 10. Phase 3 scope detail — still applicable when topic 4 or 5 is selected

Custom admin v1:

- Basic secure session authentication and roles; no Cloudflare Zero Trust or separate identity provider.
- Create, edit, reorder, duplicate, hide, and restore approved editorial sections.
- Manage custom pages, navigation links, homepage banners, landing/promo blocks, and SEO fields.
- Draft preview and rollback/version history.
- Keep commerce logic out of this panel. Products, orders, customers, inventory, discounts, checkout, shipping, taxes, and payments stay in Shopify Admin.
- Advanced operations such as creating a new approved section type and optionally linking it into navigation should be modern and seamless, but schema-driven and safe—not arbitrary code generation in production.

Storefront hardening:

- Complete mobile/responsive refinement across supported widths.
- Accessibility, keyboard navigation, focus states, reduced-motion behavior, and motion safety.
- Performance/Core Web Vitals and image optimization without sacrificing the intended visual design.
- Sitemap, robots, canonical URLs, page/product metadata, Open Graph data, and product structured data.
- Analytics and marketing tracking with consent/privacy considerations.
- Cross-device and cross-browser cart/checkout testing.
- Successful, declined, cancelled, and provider-failure checkout tests.
- Final production payment, email, shipping, tax, policy, and order-notification verification.
- Replace all provisional commerce data with approved final vendor data, then do the final launch test.
- Begin official marketing only after the production checklist passes.

### 11. Product-management principles

- Normal ongoing product work must happen in Shopify Admin: add product, colours, sizes, colour-specific media, price, inventory, status, collections, and SEO.
- Do not require a hand-authored CSV for each new product. Use Shopify's UI for routine product creation; CSV/API is for controlled bulk operations only.
- Colour-specific images should be assigned to the matching variants once final sample photography exists.
- Current prototype material is 230 GSM compact cotton jersey; treat garment claims as provisional until the vendor/sample is approved.
- Inventory and price changes in Shopify should flow to the custom storefront without a code change or Cloudflare redeploy, subject to any intentional cache/revalidation behavior in the actual code.

### 12. Safe Git workflow

Before every code step, verify the active branch and worktree state. Preserve unrelated user changes.

Preferred release flow:

1. Keep `main` frozen and work only on `codex/shopify-headless-migration`.
2. Run focused local checks, commit intentionally and exclude secrets, caches,
   build output, `.pnpm-store/`, existing `tmp/` and unrelated files.
3. Push milestones to the test branch and verify its Cloudflare preview.
4. Finish all planned development, supported provider test/dummy flows, final
   catalogue/operations and pre-launch QA on that branch.
5. If `origin/main` changes, integrate it into the test branch and repeat QA.
6. Freeze the exact approved commit, fast-forward/merge it into `main` once and
   verify the production Cloudflare deployment with commerce flags off.
7. Enable both production commerce flags for the controlled real order/refund.
   Disable them on failure and fix on the test branch; launch only after pass.

Never force-push, rewrite history, reset, clean, or change remotes without explicit approval.

### 13. New-laptop recovery/setup procedure

The owner already has a ZIP backup of the complete project. Use it as a safety copy; do not overwrite it.

1. Open the transferred Project Dawn folder.
2. Perform the read-only assessment in Section 1.
3. Compare the transferred folder with `https://github.com/prateekjoshi154/project-dawn` without discarding either side.
4. Preserve local-only assets and documentation before reconciling Git.
5. Install/update Git, a supported Node.js LTS version, and project tooling only after the assessment and with approval.
6. Use the committed lockfile (`npm ci` when appropriate) rather than casually upgrading all dependencies.
7. Transfer ignored environment files/secrets separately and securely; never copy them into Git or chat.
8. Verify GitHub authentication, Shopify access, Cloudflare access/Wrangler authentication, Hostinger access, and Zoho access one at a time.
9. Verify locally, then Cloudflare preview, then production. Do not start by redeploying production.

### 14. Mandatory concise response after the new agent's assessment

The new agent's first report should contain only:

- verified workspace and technology stack;
- current Git branch/status and ahead/behind state;
- committed/pushed work versus modified/untracked/ignored local work;
- required environment-variable names and whether each is present, without values;
- whether the current local build can be safely verified;
- any transfer risk or missing local-only asset;
- the single exact next action recommended.

Unless the actual repository state contradicts this handoff, the next action
should be:

> Report the verified Phase 3A test-preview deployment. The owner next tests
> zero-inventory greying and repeats the prior storefront commerce regressions.
> After that passes, provide the full admin configuration and QA sequence.
> Keep production `main` frozen and do not restart completed Phase 2 tests.

### 15. Latest Phase 3A checkpoint — test preview deployed

On 3 August 2026, content-admin v1 and the approved storefront catalogue/card
changes were committed as `a1d7557` and pushed to
`codex/shopify-headless-migration`. Cloudflare non-production version
`780e0c39-360a-49ad-af62-1704bae2b29c` is active on the branch preview.
`origin/main` remains frozen at `ba4cfcc`; local `main` remains stale at
`eb100c4`.

The successful Shopify catalogue is now authoritative, the local Grid Hoodie is
removed and fully sold-out listing cards receive subtle presentation-only
greying. Product pages, live size availability, M-first/next-stocked quick add,
BAG recovery and checkout safeguards remain unchanged.

The secure `/admin` uses signed allowlisted sessions, roles, CSRF/origin checks,
secure cookies and login throttling. It manages approved Shopify Files and
section/revision metaobjects, `dawn.card_image`, Pages and the
`dawn-main-menu` menu. It contains no product, variant, price, inventory, order,
customer, fulfilment or payment mutation. Cached storefront content/navigation/
page reads retain repository fallbacks, and generic Shopify collection/page
routes are present.

Optimized build, five source safeguards and lint passed. No Shopify Admin
mutation ran. Configure/test only after owner approval using
`docs/ADMIN_CONTENT_PLATFORM.md`; new variable names are
`SHOPIFY_ADMIN_API_VERSION`, `ADMIN_PASSWORD`, `ADMIN_OWNER_EMAILS` and
optional `ADMIN_VIEWER_EMAILS` in addition to the already documented Admin
token/session/allowlist variables.

Preview QA then exposed a reveal-animation regression rather than catalogue
removal: a live availability re-render could overwrite the DOM-added
`is-visible` class and return product cards to zero opacity. Code commit
`d7604bd` uses a persistent `data-revealed` marker instead and slightly increases
the fully sold-out listing-card grey treatment. Product-page presentation and
all Shopify catalogue, per-size availability, M-first fallback,
maximum-in-BAG, cart and checkout logic remain unchanged. TypeScript, five
source safeguards and optimized build pass. Retest on the latest test-branch
deployment; keep `main` frozen.

On 4 August the owner confirmed the corrected zero-inventory, cart and checkout
tests pass, then released and installed the scoped **DAWN Content Admin** Dev
Dashboard app. Shopify's current flow uses 24-hour client-credential access
tokens. Commit `a53e20c` adds server-only `SHOPIFY_ADMIN_CLIENT_ID` and
`SHOPIFY_ADMIN_CLIENT_SECRET` support, expiry-aware reuse, automatic renewal and
one `401` retry; legacy static-token support remains optional. No commerce file
changed. Deploy this commit, add encrypted preview/admin-login configuration and
bootstrap the Shopify content models once as owner. Keep `main` frozen.

The owner then configured the approved Cloudflare runtime values. The first
rebuild remained fail closed because Wrangler omitted dashboard-managed
plaintext values. `wrangler.jsonc` now sets `keep_vars: true`, preserving those
values across preview uploads without storing credentials in Git. Push that
focused fix, sign in on the stable branch preview and run **Create or verify
models** once.

A follow-up cleanup declares only genuine secrets in `secrets.required`: the
Storefront private token, Shopify Admin client secret, admin session secret and
admin password. Client ID and email lists are plaintext. Wrangler rejects an
upload missing a genuine secret, while `keep_vars` preserves dashboard
variables. Login readiness still requires at least one owner. Storefront
commerce code is unchanged and missing production commerce flags stay safely
disabled.

The wider Worker audit confirms the existing plaintext site URL, Shopify domain
and Storefront API version are public constants source-controlled in
`wrangler.jsonc` and recreated on upload. Private bindings are required secrets;
optional cart/checkout flags persist and default off. Safeguards assert this
contract so future code changes cannot silently weaken it.

Later read-only checks proved the latest `007cee86-...` URL and stable branch
alias already reached the same configured login build, so the URL redirect did
not explain the invalid credential. The redirect/build metadata and hash
generator are removed by the focused test-branch cleanup. Login uses one
encrypted `ADMIN_PASSWORD`, with constant-time digest comparison, while emails
remain plaintext. The owner has configured the password Secret and authorized
the cleanup push. After the Cloudflare build succeeds, sign in and run **Create
or verify models** once. `main`, storefront and commerce remain unchanged.

The first authenticated live admin pass then exposed three Shopify Admin
GraphQL 2026-07 schema mismatches: metafield identifier owner-type placement,
Page SEO fields and Admin menu lookup by handle. Focused local fixes use the
current identifier, Page SEO metafields and `menus` connection. They also add
explicit owner-confirmed Page deletion, clearer preview/publish guidance,
full-route revalidation for immediately selected card images and self-clearing
Admin notices. Shopify Pages remain the CMS for DAWN-rendered pages; products,
inventory, BAG and checkout are unchanged. Local validation passes and the
owner approved the focused test-branch commit/push. After its Cloudflare build,
test Settings/model bootstrap first and continue one bounded subset at a time.

The live bootstrap on `08de61a` confirmed login and configuration but exposed
one further Shopify rule: GraphQL-created merchant-owned metaobject definitions
must not specify app-reserved `access.admin`. The rejected first mutation made
the repeated clicks harmless and prevented later model creation. A local fix
removes only that invalid access field, displays live Ready/Missing state for
all three models and re-queries for 3/3 before success. TypeScript and all five
safeguards pass. The owner approved the focused test-branch push; after its
Cloudflare build, repeat only Settings/model bootstrap. Keep storefront
commerce and `main` untouched.

The remaining Admin GraphQL operations were rechecked with no second schema
mismatch found. Admin links explicitly disable prefetch to avoid background
Shopify reads for unopened sections, without adding a cache, datastore or new
setting. The briefly unavailable preview recovered to HTTP 200; Cloudflare
invocation metrics are required to prove any earlier resource-limit cause.

Test-branch commit `cee1fe1` subsequently passed the complete Settings/model
bootstrap subset: 3/3 Ready, refresh persistence and repeated idempotent verify.
Product Cards then passed, including immediate storefront selection,
restoration, commerce regression checks and automatic discovery/card-image
control for a newly created Shopify product. Pages also passed through permanent
temporary-page cleanup.

The owner then clarified future category creation: Shopify collections remain
the only product-membership source, while DAWN should render handles such as
`/shop/joggers`. The approved test-branch Shop pages implementation adds that generic
route and an Admin presentation editor for responsive Shopify Files banners,
heading/introduction, full/split/text-only layouts, publish/hide, preview and
rollback. It reuses the existing 3/3 content models and adds no collection or
product mutation, new scope, secret, database or cache. Existing storefront and
commerce flows are unchanged. Run focused preview QA next; keep `main` frozen.

The first Shop pages preview correctly found zero Shopify collections. A
focused pushed follow-up now explains that collections must be created,
published and populated in Shopify, combines Shop pages into one Shopify read,
shares concurrent cold-start authentication and corrects revision sorting to
Shopify's supported `updated_at`. No cache, new scope or commerce mutation was
added. Create one temporary Shopify collection for the next focused QA.
The responsive draft banner test passed on desktop and mobile emulation. The
Admin editor now shows separate labelled saved desktop/mobile thumbnails;
the same labels are added to Content locally. The unpushed follow-up also makes
the fixed T-Shirts/Hoodies routes presentation-editable without altering their
Shopify product filtering and adds safe removal of only the DAWN presentation
record. Shopify remains the sole collection-delete surface. Owner approval is
required before push.

### 16. Ordered collection sections and Shopify-backed badges — 6 August 2026

The owner approved the local completion of the Shop pages model. Any Shop page
can now reference ordered Shopify collections with optional desktop/mobile
banners, headings and copy. This supports DAWN Original, Polos and DAWN Street
on T-Shirts without copying products or adding collection mutations. Current
Shopify membership drives each section; matching home cards show its label.

Product Cards now edits `custom.badge` beside `dawn.card_image`; Settings moves
from 3/3 to 4/4 after one idempotent verify on the deployed preview. Content
Admin exposes named supported page-section choices and generated internal
handles. Existing inventory, size availability, maximum-in-bag, product page,
BAG and checkout code is unchanged. Commit `ed4b71e` is pushed; live Settings
4/4 and Product Cards passed.

Content/Shop QA then exposed duplicate creation from repeated slow clicks and
full-width Shop copy below the banner. Pushed commit `b11e84f` disables
pending mutation buttons, adds owner-only Content-section deletion with private
revision cleanup, and overlays editable text on responsive desktop/mobile hero
media. Full-width Shop/group banners, Home Promotion, Afterlight Hero and the
Studio mobile Hero are covered; intentional cards/split layouts stay unchanged.
Build, TypeScript, five safeguards and lint pass. Continue one subset at a time
from `docs/PROJECT_DAWN_PENDING_QA.txt`.

Known remaining implementation: `/shop` still renders every Storefront product.
Before launch it must read a dedicated Shopify collection such as `new-drop`,
so NEW DROP membership stays Shopify-managed. Do not hardcode product lists.
`main` stays frozen.

### 17. Shopify product improvements and image-fit fix - 7 August 2026

Commits `25d8c02` and `b1026ec` are pushed to
`codex/shopify-headless-migration` and owner-verified on the test preview.
Shopify compare-at pricing now displays the current and original struck-through
price per variant on the custom product cards and product page. Product Details,
Material & Fit and Care are public Shopify product metafields. Exact Shopify
Color swatches/names select their matching variant and tagged color gallery,
with shared media retained. The main product viewer contains Shopify images on
desktop/mobile to prevent new media from being cropped.

The Settings model check is now 8/8: content section, revision, card image,
badge, material, fit, care and product details. The original 4/4 Admin pass is
historical; re-run the idempotent 8/8 Settings check first, then continue Set 1
in `docs/PROJECT_DAWN_PENDING_QA.txt`. DAWN Admin still has no commerce-write
controls. Keep `main` frozen.

### 18. Admin QA Sets 2 and 4 correction checkpoint - 9 August 2026

The owner passed Sets 1 and 3. The local test-branch correction for Sets 2 and
4 adds a separate repeatable Home showcase type without changing fixed slots;
cards support responsive media, copy/link editing, ordering, removal and
six semantic homepage positions, including directly below Products. Fixed
single slots reject duplicates and each content record retains only its two
newest previous snapshots. The three DAWN Worlds cards are aligned to equal
columns, image ratios and copy baselines while keeping their existing links.

Configured Shop groups fetch their Shopify collections independently of the
parent page collection. Collection-title card tags are removed; Shopify product
badges remain. Home and `/shop` prefer `new-drop`; T-Shirts/Hoodies prefer their
same-named Shopify collections, with compatibility fallbacks until those
collections exist. Mobile View Piece is hidden and badges are smaller.

TypeScript, optimized build, all five safeguards and lint pass. No commit,
push, deployment or Shopify mutation occurred; `main` remains frozen. Push the
scoped test-branch patch next, then run focused QA Set 2 before Set 4.

### 19. Admin QA Sets 1–5 pass and draft preview correction - 9 August 2026

Sets 1–5 pass; Sets 6–7 are deferred until real launch products exist. The
authenticated `dawn-preview=1` path now renders saved unpublished Shop
collection sections, while normal public requests continue through the
Storefront API and exclude draft/hidden records. Push this scoped correction,
confirm one private draft section, then continue the T-shirt collection test.

## End of migration prompt

When updating this file, add only verified facts, keep secrets out, and preserve enough context that a fresh agent can continue without reading the old chat history.
