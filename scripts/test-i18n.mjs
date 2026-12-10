import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const EN_PATH = path.join(ROOT, "i18n/en.json");
const LOCALES_DIR = path.join(ROOT, "i18n/locales");
const NON_DEFAULT = [
  "fr", "de", "es", "pt", "it", "nl", "pl", "sv", "da", "tr", "ru", "ja", "ko", "ar",
];

// 1. Validate all 15 locale files exist and share exact key schema & invariants
const en = JSON.parse(fs.readFileSync(EN_PATH, "utf8"));
const enKeys = Object.keys(en);
assert.equal(enKeys.length, 19, "Expected 19 top-level keys in i18n/en.json");
assert.equal(en.toolkitItems.length, 13, "Expected 13 toolkit items");
assert.equal(en.faqs.length, 20, "Expected 20 homepage FAQs");
assert.equal(en.pricingPlans.length, 3, "Expected 3 pricing plans");
assert.equal(Object.keys(en.pageVisualAlts).length, 24, "Expected 24 page visual alts");

for (const loc of NON_DEFAULT) {
  const file = path.join(LOCALES_DIR, `${loc}.json`);
  assert.ok(fs.existsSync(file), `Missing locale file: ${file}`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.deepEqual(Object.keys(data), enKeys, `Top-level key order mismatch in ${loc}`);
  assert.equal(data.meta.brandName, "DolphinRadar", `brandName mutated in ${loc}`);
  assert.equal(data.toolkitItems.length, 13, `toolkitItems count mismatch in ${loc}`);
  assert.deepEqual(
    data.toolkitItems.map((t) => t.slug),
    en.toolkitItems.map((t) => t.slug),
    `Tool slugs mismatch in ${loc}`,
  );
  assert.deepEqual(
    data.pricingPlans.map((p) => [p.id, p.monthlyPrice, p.annualPrice]),
    en.pricingPlans.map((p) => [p.id, p.monthlyPrice, p.annualPrice]),
    `Pricing invariants mismatch in ${loc}`,
  );
  assert.notEqual(data.home.h1Line1, en.home.h1Line1, `home.h1Line1 untranslated in ${loc}`);
  assert.notEqual(data.meta.siteTitle, en.meta.siteTitle, `meta.siteTitle untranslated in ${loc}`);
}

// 2. Verify physical split & zero static bulk imports in i18n/index.ts
const indexSrc = fs.readFileSync(path.join(ROOT, "i18n/index.ts"), "utf8");
for (const loc of NON_DEFAULT) {
  assert.ok(
    indexSrc.includes(`import("./locales/${loc}.json")`),
    `Expected dynamic import("./locales/${loc}.json") in i18n/index.ts`,
  );
  assert.ok(
    !new RegExp(`^import\\s+.*locales/${loc}\\.json`, "m").test(indexSrc),
    `Found forbidden static import of ${loc}.json in i18n/index.ts`,
  );
}

// 3. Verify middleware never redirects "/" to "/en" and has no Accept-Language locale detection
const mwSrc = fs.readFileSync(path.join(ROOT, "middleware.ts"), "utf8");
assert.ok(!mwSrc.includes("accept-language"), "middleware must not auto-redirect via Accept-Language");
assert.ok(!mwSrc.includes("LOCALE_DETECTION"), "middleware must not use LOCALE_DETECTION");
assert.ok(mwSrc.includes('pathname === "/en"'), "middleware should canonicalize /en -> /");

// 4. Verify GoogleOneTap uses FedCM opt-in and cleanup
const oneTapSrc = fs.readFileSync(path.join(ROOT, "components/GoogleOneTap.tsx"), "utf8");
assert.ok(oneTapSrc.includes("use_fedcm_for_prompt: true"), "GoogleOneTap must set use_fedcm_for_prompt: true");
assert.ok(oneTapSrc.includes("cancel?.()"), "GoogleOneTap must cancel prompt on unmount");

// 5. Verify glossary doc exists
const glossaryPath = path.join(ROOT, "docs/i18n-keyword-glossary.md");
assert.ok(fs.existsSync(glossaryPath), "Missing docs/i18n-keyword-glossary.md");
const glossary = fs.readFileSync(glossaryPath, "utf8");
for (const loc of NON_DEFAULT) {
  assert.ok(glossary.includes(`/${loc}/`), `Glossary missing section for /${loc}/`);
}

console.log(`PASS: All i18n unit & architectural assertions passed across 15 locales (en + ${NON_DEFAULT.length}).`);
