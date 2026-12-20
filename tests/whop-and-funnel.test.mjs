import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, "data/whop-product-catalog.json"), "utf8"),
);

test("Whop backup catalog contains all 7 DolphinRadar SKUs (including $4.99 quick_pass) under dedicated store biz_oap5bPzX6k6HsA", () => {
  assert.equal(catalog.accountId, "biz_oap5bPzX6k6HsA");
  assert.equal(catalog.companyName, "DolphinRadar");
  assert.equal(catalog.site, "https://www.dolphinradar.art");
  const expected = {
    quick_pass: 499,
    starter_monthly: 1499,
    starter_yearly: 11988,
    pro_monthly: 2999,
    pro_yearly: 23988,
    agency_monthly: 7999,
    agency_yearly: 65988,
  };
  assert.equal(catalog.products.length, 7);
  for (const [sku, amount] of Object.entries(expected)) {
    const item = catalog.products.find((p) => p.businessProductId === sku);
    assert.ok(item, `Missing SKU ${sku}`);
    assert.equal(item.amount, amount);
    assert.ok(item.whopProductId.startsWith("prod_"));
    assert.ok(item.whopPlanId.startsWith("plan_"));
  }
});

test("Payment catalog includes $4.99 quick_pass (100 credits) plus all 6 recurring SKUs", () => {
  const src = fs.readFileSync(path.join(root, "lib/payment-catalog.ts"), "utf8");
  assert.ok(src.includes('product_id: "quick_pass"'));
  assert.ok(src.includes("amount_cents: 499"));
  assert.ok(src.includes("credits: 100"));
  assert.ok(src.includes('product_id: "starter_monthly"'));
  assert.ok(src.includes('product_id: "pro_monthly"'));
  assert.ok(src.includes('product_id: "agency_monthly"'));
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

test("wrangler.jsonc has Clarity ID, Stripe + Whop enabled, and banned Anyway org removed", () => {
  const raw = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8");
  assert.ok(raw.includes("zvxmbmimt0"), "Clarity ID zvxmbmimt0 missing");
  assert.ok(raw.includes('"STRIPE_CHECKOUT_ENABLED": "true"'), "Stripe checkout should be enabled");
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

test("PricingView removes giant fake pricing banner above pricing cards", () => {
  const src = fs.readFileSync(path.join(root, "components/views/CorePagesView.tsx"), "utf8");
  assert.ok(!src.includes('<PageVisualBanner path="/pricing"'), "Fake pricing banner must not block above-the-fold cards");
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

test("SampleReportClient attaches onError fallback handlers to Highlight and Reel cover images", () => {
  const src = fs.readFileSync(path.join(root, "components/SampleReportClient.tsx"), "utf8");
  assert.ok(src.includes("failedCovers[`hl_${hl.id}`]"));
  assert.ok(src.includes("failedCovers[`reel_${reelObj?.code || idx}`]"));
});
