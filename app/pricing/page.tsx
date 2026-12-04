import type { Metadata } from "next";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { SITE_CONFIG, buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { pricing: t, pricingPlans } = getMessages("en");

export const metadata: Metadata = buildPageMetadata({
  path: "/pricing",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function PricingPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">{t.kicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.heading}
          </h1>
          <p>{t.subtitle}</p>
        </div>

        <PageVisualBanner path="/pricing" compact />

        <div className="grid-3">
          {pricingPlans.map((plan) => (
            <article
              key={plan.id}
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20,
                borderColor: plan.id === "pro" ? "var(--primary)" : undefined,
                boxShadow: plan.id === "pro" ? "var(--shadow-primary)" : undefined,
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 22 }}>{plan.name}</h2>
                  {plan.badge && (
                    <span className="badge" style={{ marginBottom: 0 }}>
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p style={{ marginBottom: 18 }}>{plan.tagline}</p>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                  <strong style={{ fontSize: 34, letterSpacing: "-0.03em" }}>{plan.annualPrice}</strong>
                  <span style={{ color: "var(--text-muted)", fontSize: 14 }}>{t.annualSuffix}</span>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 18 }}>
                  {t.monthlyPrefix} {plan.monthlyPrice}{t.monthlySuffix}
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

              <Link
                href={plan.id === "agency" ? "/contact" : "/sample-report"}
                className={`btn ${plan.id === "pro" ? "btn-primary" : "btn-secondary"}`}
                style={{ width: "100%" }}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>

        <div
          className="card"
          style={{ marginTop: 32, background: "var(--surface)", textAlign: "center" }}
        >
          <h3>{t.customHeading}</h3>
          <p style={{ marginTop: 8 }}>
            {t.customPrefix}{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)", fontWeight: 600 }}>
              {SITE_CONFIG.contactEmail}
            </a>{" "}
            {t.customMiddle}{" "}
            <Link href="/refund-policy" style={{ color: "var(--primary)", textDecoration: "underline" }}>
              {t.refundLinkText}
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
