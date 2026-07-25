import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

async function render(pathname = "/", options = {}) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      method: options.method,
      body: options.body,
      headers: { accept: "text/html", ...options.headers },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
      ...options.env,
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

const ownerAccess = {
  headers: {
    "oai-authenticated-user-email": "owner@dawnclothing.in",
    "oai-authenticated-user-full-name": "DAWN%20Owner",
    "oai-authenticated-user-full-name-encoding": "percent-encoded-utf-8",
  },
};

test("server-renders the DAWN storefront", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="en-IN">/i);
  assert.match(html, /<title>DAWN\b/i);
  assert.match(html, /aria-label="DAWN home"/i);
  assert.match(html, /src="\/images\/dawn-logo-header\.png"/i);
  assert.match(html, /ORIGINALS FOR/i);
  assert.match(html, /DROP 001 \/ FIRST LIGHT/i);
  assert.match(html, /href="\/products\/cycle-at-dawn-oversized-tee"/i);
  assert.match(html, /Cycle at Dawn Tee/i);
  assert.match(html, /Grid Hoodie/i);
  assert.match(html, /href="\/studio"/i);
  assert.match(html, /href="\/collections\/afterlight"/i);
  assert.match(html, /THREE WAYS/i);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|Codex is working/i);
});

test("server-renders the Studio and Afterlight editorial pages", async () => {
  const [studioResponse, afterlightResponse] = await Promise.all([
    render("/studio"),
    render("/collections/afterlight"),
  ]);

  assert.equal(studioResponse.status, 200);
  assert.equal(afterlightResponse.status, 200);

  const [studioHtml, afterlightHtml] = await Promise.all([
    studioResponse.text(),
    afterlightResponse.text(),
  ]);

  assert.match(studioHtml, /DAWN STUDIO/i);
  assert.match(studioHtml, /FORM STUDY/i);
  assert.match(afterlightHtml, /AFTERLIGHT/i);
  assert.match(afterlightHtml, /DEPARTURE/i);
  assert.match(afterlightHtml, /WAVELENGTH/i);
});

test("serves the safe catalogue through the database-ready API boundary", async () => {
  const response = await render("/api/catalog");
  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^application\/json\b/i,
  );

  const result = await response.json();
  assert.equal(result.currency, "INR");
  assert.equal(result.source, "prototype");
  assert.ok(Array.isArray(result.products));
  assert.ok(result.products.length > 0);
  assert.ok(
    result.products.some(
      (product) => product.slug === "cycle-at-dawn-oversized-tee",
    ),
  );
});

test("protects and server-renders the private admin foundation", async () => {
  const anonymousResponse = await render("/admin");
  assert.ok([302, 303, 307, 308].includes(anonymousResponse.status));
  assert.match(
    anonymousResponse.headers.get("location") ?? "",
    /\/signin-with-chatgpt\?return_to=/,
  );

  const deniedResponse = await render("/admin", {
    headers: {
      "oai-authenticated-user-email": "not-an-admin@example.com",
    },
  });
  assert.equal(deniedResponse.status, 404);

  const previousAllowlist = process.env.ADMIN_ALLOWED_EMAILS;
  process.env.ADMIN_ALLOWED_EMAILS = "owner@dawnclothing.in";
  const [overviewResponse, productsResponse, addProductResponse] = await Promise.all([
    render("/admin", ownerAccess),
    render("/admin/products", ownerAccess),
    render("/admin/products/new", ownerAccess),
  ]).finally(() => {
    if (previousAllowlist === undefined) {
      delete process.env.ADMIN_ALLOWED_EMAILS;
    } else {
      process.env.ADMIN_ALLOWED_EMAILS = previousAllowlist;
    }
  });
  assert.equal(overviewResponse.status, 200);
  assert.equal(productsResponse.status, 200);
  assert.equal(addProductResponse.status, 200);

  const [overviewHtml, productsHtml, addProductHtml] = await Promise.all([
    overviewResponse.text(),
    productsResponse.text(),
    addProductResponse.text(),
  ]);

  assert.match(overviewHtml, /DAWN ADMIN/i);
  assert.match(overviewHtml, /Store setup/i);
  assert.match(overviewHtml, /href="\/admin\/pages"/i);
  assert.match(overviewHtml, /href="\/admin\/navigation"/i);
  assert.doesNotMatch(overviewHtml, /FREE PAN-INDIA SHIPPING/i);
  assert.match(productsHtml, /Cycle at Dawn Tee/i);
  assert.match(productsHtml, /Source:/i);
  assert.match(productsHtml, /Source:[\s\S]*prototype/i);
  assert.match(productsHtml, /href="\/admin\/products\/new"/i);
  assert.match(productsHtml, /Add product/i);
  assert.match(addProductHtml, /Add product/i);
  assert.match(addProductHtml, /nothing appears in the store yet/i);
  assert.match(addProductHtml, /Product details/i);
});

test("cryptographically verifies Cloudflare Access before admin routes", async () => {
  const issuer = "https://dawn-test.cloudflareaccess.com";
  const audience = "dawn-staging-audience";
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const publicJwk = await exportJWK(publicKey);
  publicJwk.alg = "RS256";
  publicJwk.kid = "dawn-test-key";
  publicJwk.use = "sig";

  const validToken = await new SignJWT({
    email: "owner@dawnclothing.in",
    name: "DAWN Owner",
  })
    .setProtectedHeader({ alg: "RS256", kid: publicJwk.kid })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);

  const invalidAudienceToken = await new SignJWT({
    email: "owner@dawnclothing.in",
  })
    .setProtectedHeader({ alg: "RS256", kid: publicJwk.kid })
    .setIssuer(issuer)
    .setAudience("wrong-audience")
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);

  const accessEnvironment = {
    AUTH_PROVIDER: "cloudflare-access",
    TEAM_DOMAIN: issuer,
    POLICY_AUD: audience,
  };
  const previousAllowlist = process.env.ADMIN_ALLOWED_EMAILS;
  const originalFetch = globalThis.fetch;
  process.env.ADMIN_ALLOWED_EMAILS = "owner@dawnclothing.in";
  globalThis.fetch = async (input, init) => {
    const url =
      input instanceof Request ? input.url : new URL(input).toString();
    if (url === `${issuer}/cdn-cgi/access/certs`) {
      return Response.json({ keys: [publicJwk] });
    }
    return originalFetch(input, init);
  };

  const [
    validResponse,
    invalidAudienceResponse,
    missingTokenResponse,
    publicResponse,
    lockedStagingResponse,
    logoutResponse,
  ] = await Promise.all([
    render("/admin", {
      headers: { "cf-access-jwt-assertion": validToken },
      env: accessEnvironment,
    }),
    render("/admin", {
      headers: {
        "cf-access-jwt-assertion": invalidAudienceToken,
        ...ownerAccess.headers,
      },
      env: accessEnvironment,
    }),
    render("/admin", {
      headers: ownerAccess.headers,
      env: accessEnvironment,
    }),
    render("/", {
      env: { AUTH_PROVIDER: "cloudflare-access" },
    }),
    render("/", {
      env: {
        AUTH_PROVIDER: "cloudflare-access",
        CLOUDFLARE_ACCESS_SCOPE: "all",
      },
    }),
    render("/signout-with-chatgpt", {
      env: { AUTH_PROVIDER: "cloudflare-access" },
    }),
  ]).finally(() => {
    globalThis.fetch = originalFetch;
    if (previousAllowlist === undefined) {
      delete process.env.ADMIN_ALLOWED_EMAILS;
    } else {
      process.env.ADMIN_ALLOWED_EMAILS = previousAllowlist;
    }
  });

  assert.equal(validResponse.status, 200);
  assert.equal(invalidAudienceResponse.status, 403);
  assert.equal(missingTokenResponse.status, 401);
  assert.equal(publicResponse.status, 200);
  assert.equal(lockedStagingResponse.status, 503);
  assert.equal(logoutResponse.status, 302);
  assert.equal(
    logoutResponse.headers.get("location"),
    "http://localhost/cdn-cgi/access/logout",
  );

  const html = await validResponse.text();
  assert.match(html, /DAWN ADMIN/i);
});

test("rejects unauthorised, cross-origin and invalid admin product writes", async () => {
  const anonymousResponse = await render("/api/admin/products", {
    method: "POST",
    headers: {
      origin: "http://localhost",
      "content-type": "application/json",
    },
    body: "{}",
  });
  assert.equal(anonymousResponse.status, 403);

  const previousAllowlist = process.env.ADMIN_ALLOWED_EMAILS;
  process.env.ADMIN_ALLOWED_EMAILS = "owner@dawnclothing.in";
  const [crossOriginResponse, invalidResponse, oversizedResponse] = await Promise.all([
    render("/api/admin/products", {
      method: "POST",
      headers: {
        ...ownerAccess.headers,
        origin: "https://attacker.example",
        "content-type": "application/json",
      },
      body: "{}",
    }),
    render("/api/admin/products", {
      method: "POST",
      headers: {
        ...ownerAccess.headers,
        origin: "http://localhost",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        requestId: "c06398a8-9fae-4e05-a93d-ab622356f192",
      }),
    }),
    render("/api/admin/products", {
      method: "POST",
      headers: {
        ...ownerAccess.headers,
        origin: "http://localhost",
        "content-type": "application/json",
      },
      body: JSON.stringify({ description: "x".repeat(33_000) }),
    }),
  ]).finally(() => {
    if (previousAllowlist === undefined) {
      delete process.env.ADMIN_ALLOWED_EMAILS;
    } else {
      process.env.ADMIN_ALLOWED_EMAILS = previousAllowlist;
    }
  });

  assert.equal(crossOriginResponse.status, 403);
  assert.equal(invalidResponse.status, 400);
  assert.equal(oversizedResponse.status, 413);
  const invalidResult = await invalidResponse.json();
  assert.equal(invalidResult.ok, false);
  assert.ok(invalidResult.fields.name);
  assert.ok(invalidResult.fields.sizes);
});

test("keeps product creation private, atomic and server-authorised", async () => {
  const [route, service, validator, form, gitignore] = await Promise.all([
    readFile(new URL("../app/api/admin/products/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/admin-product-service.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/product-draft-input.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/products/new/AddProductForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../.gitignore", import.meta.url), "utf8"),
  ]);

  assert.match(route, /authorizeAdminRequest/);
  assert.match(route, /MAX_BODY_BYTES/);
  assert.match(route, /validateProductDraft/);
  assert.match(service, /d1\.batch\(statements\)/);
  assert.match(service, /'draft'/);
  assert.match(service, /product\.create_draft/);
  assert.match(service, /product-draft:\$\{input\.requestId\}/);
  assert.doesNotMatch(service, /status:\s*input\./);
  assert.match(validator, /Keep the first draft to 32 variants or fewer/);
  assert.match(form, /Save private draft/);
  assert.match(form, /Not visible on dawnclothing\.in/);
  assert.match(gitignore, /\.env\*/);
});

test("keeps storefront code, catalogue and product artwork connected", async () => {
  const [page, layout, appShell, storefront, studioPage, afterlightPage, catalogue, catalogService, commerceShell, productPage, productDetail, globalStyles] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/AppShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/Storefront.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/studio/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/collections/afterlight/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/catalog.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/catalog-service.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/CommerceShell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/ProductDetail.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<Storefront products=\{products\}/);
  assert.match(page, /getStorefrontCatalog/);
  assert.match(layout, /<AppShell products=\{products\}/);
  assert.match(layout, /getStorefrontCatalog/);
  assert.match(layout, /lang="en-IN"/);
  assert.match(appShell, /pathname\.startsWith\("\/admin"\)/);
  assert.match(appShell, /<CommerceShell products=\{products\}/);
  assert.match(storefront, /home-takeover/);
  assert.match(storefront, /takeover-story/);
  assert.doesNotMatch(storefront, /className="story-section"/);
  assert.match(studioPage, /studio-lookbook/);
  assert.match(afterlightPage, /kinetic-sequence/);
  assert.match(catalogue, /cycle-at-dawn-oversized-tee/);
  assert.match(catalogue, /grid-heavyweight-hoodie/);
  assert.match(catalogService, /await import\("\.\.\/db"\)/);
  assert.match(catalogService, /prototypeProducts/);
  assert.match(catalogService, /source: "database"/);
  assert.match(productPage, /generateStaticParams/);
  assert.match(productPage, /<ProductDetail product=\{product\}/);
  assert.match(productDetail, /aria-label="Show previous product photo"/);
  assert.match(productDetail, /aria-label="Show next product photo"/);
  assert.match(productDetail, /id="active-product-image"/);
  assert.match(productDetail, /product-gallery-\$\{product\.category\}/);
  assert.match(globalStyles, /mode-model img \{ object-fit: contain/);
  assert.match(globalStyles, /product-card-image\.is-model/);
  assert.match(globalStyles, /mode-guide img \{ object-fit: contain/);
  assert.match(globalStyles, /animation-timeline: view\(\)/);
  assert.match(globalStyles, /prefers-reduced-motion: reduce/);
  assert.match(globalStyles, /announcement-marquee/);
  assert.doesNotMatch(globalStyles, /gallery-media\.mode-split-/);
  assert.match(globalStyles, /product-gallery-t-shirts \.gallery-media\.mode-full img/);
  assert.doesNotMatch(globalStyles, /button\.is-active > \.gallery-media \{ box-shadow:[^}]*sunrise/);
  assert.equal((catalogue.match(/teeGuide,/g) ?? []).length, 5);
  assert.equal((catalogue.match(/cardImageMode: "model"/g) ?? []).length, 5);
  assert.match(commerceShell, /announcement-track/);
  assert.match(commerceShell, /href="\/collections\/afterlight">AFTERLIGHT/);
  assert.doesNotMatch(commerceShell, /\bCOD\b|cash on delivery/i);
  assert.doesNotMatch(productDetail, /\bCOD\b|cash on delivery/i);

  const requiredArtwork = [
    "../public/images/products/cycle-at-dawn/mockup-front-back.png",
    "../public/images/products/cycle-at-dawn/art-front.png",
    "../public/images/products/cycle-at-dawn/art-back.png",
    "../public/images/products/metro-pulse/mockup-front-back.png",
    "../public/images/products/night-transit/mockup-front-back.png",
    "../public/images/products/skyline-anime/mockup-front-back.png",
    "../public/images/products/local-frequency/mockup-front-back.png",
    "../public/images/product-grid-hoodie.png",
    "../public/images/dawn-logo-header.png",
    "../public/images/products/cycle-at-dawn/model-front.webp",
    "../public/images/products/cycle-at-dawn/model-back.webp",
    "../public/images/products/metro-pulse/model-front.webp",
    "../public/images/products/metro-pulse/model-back.webp",
    "../public/images/products/night-transit/model-front.webp",
    "../public/images/products/night-transit/model-back.webp",
    "../public/images/products/skyline-anime/model-front.webp",
    "../public/images/products/skyline-anime/model-back.webp",
    "../public/images/products/local-frequency/model-front.webp",
    "../public/images/products/local-frequency/model-back.webp",
    "../public/images/product-guides/tee-240-gsm-size-guide.webp",
    "../public/images/editorial/hero-dawn.webp",
    "../public/images/editorial/studio-form.webp",
    "../public/images/editorial/studio-orbit.webp",
    "../public/images/editorial/studio-signal.webp",
  ];

  await Promise.all(
    requiredArtwork.map((path) => access(new URL(path, import.meta.url))),
  );
});

test("defines the production commerce data foundation", async () => {
  const [
    schema,
    hosting,
    architecture,
    envExample,
    migration,
    packageManifest,
  ] = await Promise.all([
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(
      new URL("../docs/PRODUCTION_ARCHITECTURE.md", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
    readFile(
      new URL(
        "../drizzle/0000_thankful_supreme_intelligence.sql",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  for (const table of [
    "products",
    "product_variants",
    "inventory",
    "media_assets",
    "orders",
    "payments",
    "shipments",
    "content_blocks",
    "audit_logs",
  ]) {
    assert.match(schema, new RegExp(`"${table}"`));
  }

  assert.match(hosting, /"d1": "DB"/);
  assert.match(schema, /imagekit_file_id/);
  assert.match(schema, /checkout_idempotency_key/);
  assert.match(schema, /signature_verified/);
  assert.match(architecture, /never card numbers, CVV or UPI credentials/i);
  assert.match(envExample, /IMAGEKIT_PRIVATE_KEY/);
  assert.doesNotMatch(envExample, /=\S+/);
  assert.doesNotMatch(
    migration,
    /^\s*(?:DROP|DELETE\s+FROM|TRUNCATE)\b/im,
  );
  assert.match(packageManifest, /"next": "16\.2\.11"/);
  assert.match(packageManifest, /"postcss": "8\.5\.23"/);
  assert.match(packageManifest, /"sharp": "0\.35\.3"/);
});

test("keeps Cloudflare staging and production safely isolated", async () => {
  const [wranglerSource, wrapper, accessVerifier, runbook, packageManifest] =
    await Promise.all([
      readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
      readFile(new URL("../scripts/run-wrangler.mjs", import.meta.url), "utf8"),
      readFile(new URL("../worker/admin-access.ts", import.meta.url), "utf8"),
      readFile(
        new URL("../docs/CLOUDFLARE_RUNBOOK.md", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../package.json", import.meta.url), "utf8"),
    ]);

  const wrangler = JSON.parse(wranglerSource);
  const staging = wrangler.env.staging.d1_databases[0];
  const production = wrangler.env.production.d1_databases[0];

  assert.equal(staging.binding, "DB");
  assert.equal(production.binding, "DB");
  assert.equal(staging.database_name, "dawn-commerce-staging");
  assert.equal(production.database_name, "dawn-commerce-production");
  assert.notEqual(staging.database_id, production.database_id);
  assert.equal(staging.migrations_dir, "drizzle");
  assert.equal(production.migrations_dir, "drizzle");
  assert.equal(wrangler.env.staging.vars.AUTH_PROVIDER, "cloudflare-access");
  assert.equal(wrangler.env.production.vars.AUTH_PROVIDER, "cloudflare-access");
  assert.equal(wrangler.env.staging.vars.CLOUDFLARE_ACCESS_SCOPE, "all");
  assert.equal(wrangler.env.production.vars.CLOUDFLARE_ACCESS_SCOPE, "admin");
  assert.equal(wrangler.env.staging.keep_vars, true);
  assert.equal(wrangler.env.production.keep_vars, true);
  assert.equal(
    wrangler.env.staging.vars.TEAM_DOMAIN,
    "https://dawnclothing.cloudflareaccess.com",
  );

  assert.match(wrapper, /NODE_USE_SYSTEM_CA/);
  assert.doesNotMatch(wrapper, /NODE_TLS_REJECT_UNAUTHORIZED/);
  assert.match(accessVerifier, /jwtVerify/);
  assert.match(accessVerifier, /algorithms:\s*\["RS256"\]/);
  assert.match(accessVerifier, /issuer/);
  assert.match(accessVerifier, /audience/);
  assert.match(packageManifest, /db:staging:apply/);
  assert.match(packageManifest, /db:production:list/);
  assert.match(runbook, /Production.*Empty; reserved for launch/i);
  assert.match(runbook, /did not change DNS/i);
  assert.doesNotMatch(
    `${wranglerSource}\n${runbook}`,
    /dawnadmin@dawnclothing\.in/i,
  );
});
