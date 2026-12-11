"use client";

import React, { useState } from "react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { resolvePlanSku } from "@/lib/payment-catalog";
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
    <div style={{ display: "grid", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className={`tab-btn${annual ? " active" : ""}`}
          onClick={() => setAnnual(true)}
        >
          <span>{controls.annualToggle}</span>
        </button>
        <button
          type="button"
          className={`tab-btn${!annual ? " active" : ""}`}
          onClick={() => setAnnual(false)}
        >
          <span>{controls.monthlyToggle}</span>
        </button>
      </div>

      <style>{`@media (max-width: 768px) { .mobile-paid-first { order: -1; } }`}</style>
      <div className="grid-3">
        {pricingPlans.map((plan) => {
          const sku = resolvePlanSku(plan.id || plan.name, annual);
          const displayPrice = annual ? plan.annualPrice : plan.monthlyPrice;
          const isPro = plan.id === "pro";
          const ctaLabel =
            plan.id === "starter"
              ? controls.ctaStarter
              : plan.id === "pro"
                ? controls.ctaPro
                : controls.ctaAgency;

          return (
            <article
              key={plan.id}
              className={`card${isPro ? " mobile-paid-first" : ""}`}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: compact ? 18 : 20,
                borderColor: isPro ? "var(--primary)" : undefined,
                boxShadow: isPro && !compact ? "var(--shadow-primary)" : undefined,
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
                  <strong style={{ fontSize: compact ? 30 : 34, letterSpacing: "-0.03em" }}>
                    {displayPrice}
                  </strong>
                  <span style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
                    {annual ? t.annualSuffix : controls.monthlyUnit}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                  {annual
                    ? `${t.monthlyPrefix} ${plan.monthlyPrice}${t.monthlySuffix}`
                    : controls.saveAnnualTemplate.replace("{price}", plan.annualPrice)}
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
                <CheckoutButton
                  productId={sku}
                  label={ctaLabel}
                  locale={locale}
                  loadingLabel={controls.checkoutLoading}
                  errorFallback={controls.checkoutError}
                  failedFallback={controls.checkoutFailed}
                  className={`btn ${isPro ? "btn-primary" : "btn-secondary"}`}
                  style={{ width: "100%" }}
                />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
