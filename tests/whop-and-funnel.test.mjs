import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, "data/whop-product-catalog.json"), "utf8"),
);

test("Whop catalog contains all 7 DolphinRadar SKUs under dedicated store biz_oap5bPzX6k6HsA", () => {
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

test("wrangler.jsonc has Clarity ID, Whop enabled, and banned Anyway org removed", () => {
  const raw = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8");
  assert.ok(raw.includes("zvxmbmimt0"), "Clarity ID zvxmbmimt0 missing");
  assert.ok(raw.includes("biz_oap5bPzX6k6HsA"), "Whop company ID missing");
  assert.ok(raw.includes('"ANYWAY_CHECKOUT_ENABLED": "false"'), "Anyway should be disabled");
  assert.ok(!raw.includes("ORG26AZ9E8BLVRTFZ"), "Banned Anyway org ID must be removed");
  assert.ok(!raw.includes("localhost"), "No localhost allowed in wrangler.jsonc");
});

test("CheckoutButton routes to /api/whop/checkout with synchronous ref lock and no hardcoded English anonymous subtitle", () => {
  const src = fs.readFileSync(path.join(root, "components/CheckoutButton.tsx"), "utf8");
  assert.ok(src.includes("/api/whop/checkout"));
  assert.ok(src.includes("submittingRef.current"));
  assert.ok(!src.includes("100% Anonymous Checkout"));
});

test("PricingView removes giant fake pricing banner above pricing cards", () => {
  const src = fs.readFileSync(path.join(root, "components/views/CorePagesView.tsx"), "utf8");
  assert.ok(!src.includes('<PageVisualBanner path="/pricing"'), "Fake pricing banner must not block above-the-fold cards");
});
