"use client";

import React, { useState } from "react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { getPlanDisplayPricing, resolvePlanSku } from "@/lib/payment-catalog";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

interface PricingCardsClientProps {
  compact?: boolean;
  locale?: Locale;
  pricing: Pick<Messages["pricing"], "annualSuffix" | "monthlyPrefix" | "monthlySuffix">;
  pricingPlans: Messages["pricingPlans"];
  controls: Messages["ui"]["pricingControls"];
}

export function PricingCardsClient({
  compact = false,
  locale = DEFAULT_LOCALE,
  pricing: t,
  pricingPlans,
  controls,
}: PricingCardsClientProps) {
  const [annual, setAnnual] = useState(false);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Low-friction one-time entry pass: $2.00 cheaper than $4.49/mo competitors */}
      <div
        className="card"
        style={{
          padding: compact ? "18px 20px" : "20px 24px",
          borderColor: "var(--primary)",
          background:
            "linear-gradient(135deg, rgba(99, 91, 255, 0.06) 0%, rgba(139, 92, 246, 0.03) 100%)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ flex: "1 1 320px", display: "grid", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="badge" style={{ marginBottom: 0 }}>
              <span>One-Time Pass · No Subscription</span>
            </span>
            <span
              className="notranslate"
              translate="no"
              style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)" }}
            >
              100 Credits · Up to 20 Full 12-Module Reports
            </span>
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, color: "var(--text)" }}>
            Instant Report Pass —{" "}
            <span className="notranslate" translate="no" style={{ color: "var(--primary)" }}>
              $2.49
            </span>{" "}
            <span
              className="notranslate"
              translate="no"
              style={{
                fontSize: 13.5,
                fontWeight: 600,
                color: "var(--text-muted)",
                textDecoration: "line-through",
                marginInlineEnd: 4,
              }}
            >
              $4.49
            </span>
            <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text-secondary)" }}>
              one-time (Save $2.00)
            </span>
          </div>
          <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
            Unlock all 12 intelligence modules: live Instagram profiles, Reels leaderboard, Story Highlights, 6-card AI persona, 7-platform handle radar, authenticity audit, side-by-side compare & CSV/JSON exports.
          </div>
        </div>
        <div style={{ flex: "0 1 280px", width: "100%", display: "grid", gap: 6 }}>
          <CheckoutButton
            productId="quick_pass"
            provider="stripe"
            label="Unlock Instant Pass — $2.49"
            sublabel="Apple Pay · Google Pay · Card · Instant Delivery"
            locale={locale}
            loadingLabel={controls.checkoutLoading}
            errorFallback={controls.checkoutError}
            failedFallback={controls.checkoutFailed}
            className="btn btn-primary"
            style={{ width: "100%" }}
          />
          <CheckoutButton
            productId="quick_pass"
            provider="whop"
            variant="link"
            label="Or pay $2.49 with Whop checkout →"
            locale={locale}
            loadingLabel="Opening Whop checkout..."
            errorFallback={controls.checkoutError}
            failedFallback={controls.checkoutFailed}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className={`tab-btn${!annual ? " active" : ""}`}
          onClick={() => setAnnual(false)}
        >
          <span>{controls.monthlyToggle}</span>
        </button>
        <button
          type="button"
          className={`tab-btn${annual ? " active" : ""}`}
          onClick={() => setAnnual(true)}
        >
          <span>{controls.annualToggle}</span>
        </button>
      </div>

      <div className="grid-3">
        {pricingPlans.map((plan) => {
          const sku = resolvePlanSku(plan.id || plan.name, annual);
          const livePricing = getPlanDisplayPricing(plan.id || plan.name);
          const monthlyStr = livePricing ? livePricing.monthlyDisplay : plan.monthlyPrice;
          const annualStr = livePricing ? livePricing.annualMonthlyDisplay : plan.annualPrice;
          const displayPrice = annual ? annualStr : monthlyStr;
          const isStarter = plan.id === "starter";
          const isPro = plan.id === "pro";
          const ctaLabel = isStarter
            ? controls.ctaStarter
            : isPro
              ? controls.ctaPro
              : controls.ctaAgency;

          return (
            <article
              key={plan.id}
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: compact ? 18 : 20,
                borderColor: isStarter ? "var(--primary)" : undefined,
                boxShadow: isStarter && !compact ? "var(--shadow-primary)" : undefined,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  {compact ? (
                    <h3 style={{ margin: 0 }}>{plan.name}</h3>
                  ) : (
                    <h2 style={{ margin: 0, fontSize: 22 }}>{plan.name}</h2>
                  )}
                  {plan.badge && (
                    <span className="badge" style={{ marginBottom: 0 }}>
                      <span>{plan.badge}</span>
                    </span>
                  )}
                </div>
                <p style={{ marginBottom: 16 }}>{plan.tagline}</p>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                  <strong
                    className="notranslate"
                    translate="no"
                    style={{ fontSize: compact ? 30 : 34, letterSpacing: "-0.03em" }}
                  >
                    {displayPrice}
                  </strong>
                  <span style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
                    {annual ? t.annualSuffix : controls.monthlyUnit}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                  {annual
                    ? `${livePricing ? `${livePricing.annualTotalDisplay}/yr · ` : ""}${t.monthlyPrefix} ${monthlyStr}${t.monthlySuffix}`
                    : controls.saveAnnualTemplate.replace("{price}", annualStr)}
                </div>

                <ul className="bullet-list">
                  {plan.features.map((feat) => (
                    <li key={feat}>
                      <span className="bullet-dot">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {sku && (
                <div style={{ display: "grid", gap: 6, width: "100%" }}>
                  <CheckoutButton
                    productId={sku}
                    provider="stripe"
                    label={ctaLabel}
                    sublabel="Apple Pay · Google Pay · Card · Secure Stripe"
                    locale={locale}
                    loadingLabel={controls.checkoutLoading}
                    errorFallback={controls.checkoutError}
                    failedFallback={controls.checkoutFailed}
                    className={`btn ${isStarter ? "btn-primary" : "btn-secondary"}`}
                    style={{ width: "100%" }}
                  />
                  <CheckoutButton
                    productId={sku}
                    provider="whop"
                    variant="link"
                    label="Or pay with Whop checkout →"
                    locale={locale}
                    loadingLabel="Opening Whop checkout..."
                    errorFallback={controls.checkoutError}
                    failedFallback={controls.checkoutFailed}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
