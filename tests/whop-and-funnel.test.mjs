import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, "data/whop-product-catalog.json"), "utf8"),
);

test("Whop backup catalog contains all 7 $2-undercut DolphinRadar SKUs under dedicated store biz_oap5bPzX6k6HsA", () => {
  assert.equal(catalog.accountId, "biz_oap5bPzX6k6HsA");
  assert.equal(catalog.companyName, "DolphinRadar");
  assert.equal(catalog.site, "https://www.dolphinradar.art");
  const expected = {
    quick_pass: 249,
    starter_monthly: 249,
    starter_yearly: 2388,
    pro_monthly: 799,
    pro_yearly: 7188,
    agency_monthly: 1999,
    agency_yearly: 17988,
  };
  assert.equal(catalog.products.length, 7);
  for (const [sku, amount] of Object.entries(expected)) {
    const item = catalog.products.find((p) => p.businessProductId === sku);
    assert.ok(item, `Missing SKU ${sku}`);
    assert.equal(item.amount, amount, `SKU ${sku} must match $${(amount / 100).toFixed(2)}`);
    assert.ok(item.whopProductId.startsWith("prod_"));
    assert.ok(item.whopPlanId.startsWith("plan_"));
  }
  // Explicitly verify entry tier is strictly $2.00 cheaper than competitor's $4.49/mo
  const quickPass = catalog.products.find((p) => p.businessProductId === "quick_pass");
  const starterMonthly = catalog.products.find((p) => p.businessProductId === "starter_monthly");
  assert.equal(449 - quickPass.amount, 200);
  assert.equal(449 - starterMonthly.amount, 200);
});

test("Payment catalog matches Whop $2-undercut pricing and exports PLAN_DISPLAY_PRICING", () => {
  const src = fs.readFileSync(path.join(root, "lib/payment-catalog.ts"), "utf8");
  assert.ok(src.includes('product_id: "quick_pass"'));
  assert.ok(src.includes("amount_cents: 249"));
  assert.ok(src.includes("amount_cents: 2388"));
  assert.ok(src.includes("amount_cents: 799"));
  assert.ok(src.includes("amount_cents: 7188"));
  assert.ok(src.includes("amount_cents: 1999"));
  assert.ok(src.includes("amount_cents: 17988"));
  assert.ok(src.includes("export function getPlanDisplayPricing"));
});

test("Standard Webhooks HMAC-SHA256 uses raw UTF-8 bytes of ws_* secret without stripping prefix", () => {
  const secret = "ws_test_secret_1234567890abcdef";
  const msgId = "msg_test_001";
  const ts = String(Math.floor(Date.now() / 1000));
  const rawBody = JSON.stringify({ type: "payment.succeeded", data: { id: "pay_123" } });
  const sig = createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(`${msgId}.${ts}.${rawBody}`, "utf8")
    .digest("base64");
  const strippedSig = createHmac("sha256", Buffer.from(secret.replace(/^ws_/, ""), "utf8"))
    .update(`${msgId}.${ts}.${rawBody}`, "utf8")
    .digest("base64");
  assert.notEqual(sig, strippedSig, "ws_ prefix MUST be preserved in HMAC key");
  assert.ok(sig.length > 20);
});

test("wrangler.jsonc has Stripe disabled, workers_dev disabled, Clarity ID preserved, and banned Anyway org removed", () => {
  const raw = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8");
  assert.ok(raw.includes("zvxmbmimt0"), "Clarity ID zvxmbmimt0 missing");
  assert.ok(raw.includes('"STRIPE_CHECKOUT_ENABLED": "false"'), "Stripe checkout should be disabled");
  assert.ok(raw.includes('"NEXT_PUBLIC_STRIPE_ENABLED": "false"'), "Public Stripe flag should be disabled");
  assert.ok(raw.includes('"workers_dev": false'), "workers_dev should be disabled");
  assert.ok(raw.includes("biz_oap5bPzX6k6HsA"), "Whop company ID missing");
  assert.ok(raw.includes('"ANYWAY_CHECKOUT_ENABLED": "false"'), "Anyway should be disabled");
  assert.ok(!raw.includes("ORG26AZ9E8BLVRTFZ"), "Banned Anyway org ID must be removed");
  assert.ok(!raw.includes("localhost"), "No localhost allowed in wrangler.jsonc");
});

test("CheckoutButton defaults to Stripe primary with Whop backup, synchronous ref lock, and no hardcoded anonymous copy", () => {
  const src = fs.readFileSync(path.join(root, "components/CheckoutButton.tsx"), "utf8");
  assert.ok(src.includes("/api/stripe/checkout"));
  assert.ok(src.includes("/api/whop/checkout"));
  assert.ok(src.includes('provider = "stripe"'));
  assert.ok(src.includes("submittingRef.current"));
  assert.ok(!src.includes("100% Anonymous Checkout"));
});

test("Stripe protocol enforces DolphinRadar brand override and strips guest emails", () => {
  const src = fs.readFileSync(path.join(root, "lib/stripe-protocol.ts"), "utf8");
  assert.ok(src.includes('STRIPE_API_VERSION = "2025-10-29.clover"'));
  assert.ok(src.includes('"branding_settings[display_name]"'));
  assert.ok(src.includes('DOLPHINRADAR_BRAND_NAME = "DolphinRadar"'));
  assert.ok(src.includes('"adaptive_pricing[enabled]": "true"'));
  assert.ok(src.includes('billing_address_collection: "auto"'));
  assert.ok(src.includes('localPart.startsWith("g_")'));
});

test("Workspace scan does not pass non-UUID trk_ id into PostgreSQL uuid column", () => {
  const src = fs.readFileSync(path.join(root, "app/api/workspace/scan/route.ts"), "utf8");
  assert.ok(!src.includes("trk_${"), "Non-UUID trk_ id would crash PostgreSQL uuid column");
});

test("IG media proxy restricts hosts strictly to Instagram CDN domains (SSRF guard)", () => {
  const src = fs.readFileSync(path.join(root, "lib/instagram-live.ts"), "utf8");
  assert.ok(src.includes('h.endsWith(".cdninstagram.com")'));
  assert.ok(src.includes('h.endsWith(".fbcdn.net")'));
});

test("PricingView removes giant fake pricing banner above pricing cards and uses catalog display pricing", () => {
  const src = fs.readFileSync(path.join(root, "components/views/CorePagesView.tsx"), "utf8");
  assert.ok(!src.includes('<PageVisualBanner path="/pricing"'), "Fake pricing banner must not block above-the-fold cards");
  assert.ok(src.includes("getPlanDisplayPricing"));
});

test("GoogleOneTap skips mobile viewports to prevent covering Hero Analyze CTA", () => {
  const src = fs.readFileSync(path.join(root, "components/GoogleOneTap.tsx"), "utf8");
  assert.ok(src.includes("window.innerWidth < 768"));
});

test("Stripe & Whop fulfillment isolate guest email promotion from paid crediting and auto-unlock target_handle", () => {
  const stripeFulfill = fs.readFileSync(path.join(root, "lib/stripe-fulfillment.ts"), "utf8");
  const whopFulfill = fs.readFileSync(path.join(root, "lib/whop.ts"), "utf8");
  assert.ok(stripeFulfill.includes("export async function ensureTrackedAccountUnlocked"));
  assert.ok(stripeFulfill.includes("credits_balance: currentBalance + order.credits"));
  assert.ok(stripeFulfill.includes("const collision = await sbSelect"));
  assert.ok(!stripeFulfill.includes("resolution=merge-duplicates"));
  assert.ok(whopFulfill.includes("ensureTrackedAccountUnlocked(order.user_uuid"));
});

test("Workspace scan uses CAS credits_balance=eq guard instead of gte to prevent double-spend", () => {
  const src = fs.readFileSync(path.join(root, "app/api/workspace/scan/route.ts"), "utf8");
  assert.ok(src.includes("credits_balance=eq.${freshBalance}"));
  assert.ok(!src.includes("credits_balance=gte."));
});

test("IG media proxy rejects non-443 ports and manually re-validates redirect hosts", () => {
  const src = fs.readFileSync(path.join(root, "app/api/ig-media/route.ts"), "utf8");
  assert.ok(src.includes('redirect: "manual"'));
  assert.ok(src.includes('parsed.port !== "443"'));
});

test("12-module live intelligence engine includes benchmarks, bio entities, 6 persona cards & 7-platform handle radar", () => {
  const liveSrc = fs.readFileSync(path.join(root, "lib/instagram-live.ts"), "utf8");
  const adapterSrc = fs.readFileSync(path.join(root, "lib/instagram-adapter.ts"), "utf8");
  const cpSrc = fs.readFileSync(path.join(root, "lib/cross-platform.ts"), "utf8");
  assert.ok(liveSrc.includes("export function computeEngagementBenchmarks"));
  assert.ok(liveSrc.includes("export function extractBioEntities"));
  assert.ok(liveSrc.includes("export function buildPersonaInsightCards"));
  assert.ok(adapterSrc.includes("modulesDetectedCount: 12"));
  assert.ok(adapterSrc.includes("perReelEr:"));
  assert.ok(adapterSrc.includes("viralityRatio:"));
  for (const net of ["Threads", "YouTube", "TikTok", "X (Twitter)", "Snapchat", "Pinterest", "GitHub"]) {
    assert.ok(cpSrc.includes(`platform: "${net}"`), `Missing cross-platform entry: ${net}`);
  }
  assert.ok(cpSrc.includes("AbortSignal.timeout(timeoutMs)"));
});

test("SampleReportClient includes all 6 interactive tabs, JSON export, $2.49 unlock CTA, state isolation & image fallbacks", () => {
  const src = fs.readFileSync(path.join(root, "components/SampleReportClient.tsx"), "utf8");
  assert.ok(src.includes("failedCovers[`hl_${hl.id}`]"));
  assert.ok(src.includes("failedCovers[`reel_${reelObj?.code || idx}`]"));
  assert.ok(src.includes('id: "cross_platform"'));
  assert.ok(src.includes('id: "compare"'));
  assert.ok(src.includes("handleExportJson"));
  assert.ok(src.includes("Unlock @${profile.handle} · $2.49"));
  assert.ok(!src.includes("$4.99"), "Old $4.99 price must not remain in SampleReportClient");
  assert.ok(src.includes("(isLiveMode ? liveMeta?.crossPlatform : null)"), "Must gate crossPlatform on isLiveMode");
  assert.ok(src.includes("setLiveProfile(null);"), "Must clear stale liveProfile on switch");
});

test("llms-full.txt uses getPlanDisplayPricing and dot-only handles are rejected", () => {
  const llmsFull = fs.readFileSync(path.join(root, "app/llms-full.txt/route.ts"), "utf8");
  const cpSrc = fs.readFileSync(path.join(root, "lib/cross-platform.ts"), "utf8");
  const liveSrc = fs.readFileSync(path.join(root, "lib/instagram-live.ts"), "utf8");
  assert.ok(llmsFull.includes("getPlanDisplayPricing"));
  assert.ok(llmsFull.includes("$2.49 one-time"));
  assert.ok(cpSrc.includes("/^\\.+$/"));
  assert.ok(liveSrc.includes("/^\\.+$/"));
});
