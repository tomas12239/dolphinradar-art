import React from "react";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { PricingCardsClient } from "@/components/PricingCardsClient";
import { getPlanDisplayPricing } from "@/lib/payment-catalog";
import { SampleReportClient } from "@/components/SampleReportClient";
import { PaySuccessClient } from "@/components/PaySuccessClient";
import { LegalDocumentView } from "@/components/LegalDocumentView";
import { absoluteUrl, SITE_CONFIG } from "@/lib/site-config";
import { localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

export function SampleReportView({
  locale,
  messages,
  initialHandle,
}: {
  locale: Locale;
  messages: Messages;
  initialHandle?: string;
}) {
  const { sampleReport: t, ui, pageVisualAlts } = messages;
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

        <PageVisualBanner
          path="/sample-report"
          alt={pageVisualAlts["/sample-report"]}
          compact
        />

        <h2 style={{ fontSize: 20, margin: "0 0 16px", color: "var(--text-secondary)", fontWeight: 700 }}>
          {t.tabs.overview}
        </h2>
        <SampleReportClient
          initialHandle={initialHandle}
          locale={locale}
          t={t}
          sampleLabels={ui.sampleLabels}
        />

        <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
          <Link href={localizePath("/pricing", locale)} className="btn btn-primary">
            <span>Unlock Unlimited Tracking Plans →</span>
          </Link>
          <Link href={localizePath("/tools", locale)} className="btn btn-outline">
            <span>{t.bottomCta}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ToolsIndexView({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  const { tools: t, toolkitItems, pageVisualAlts } = messages;
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">{t.indexKicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.indexHeading}
          </h1>
          <p>{t.indexSubtitle}</p>
        </div>

        <PageVisualBanner path="/tools" alt={pageVisualAlts["/tools"]} compact />

        <div className="grid-3">
          {toolkitItems.map((tool) => (
            <article
              key={tool.slug}
              className="card"
              style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}
            >
              <div>
                <span className="badge">{tool.badge}</span>
                <h2>{tool.name}</h2>
                <p>{tool.description}</p>
              </div>
              <div>
                <Link
                  href={localizePath(`/tools/${tool.slug}`, locale)}
                  className="btn btn-primary btn-sm"
                >
                  {t.launchCta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingView({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  const { pricing: t, pricingPlans, ui, pageVisualAlts, meta } = messages;
  const pricingUrl = absoluteUrl(localizePath("/pricing", locale));
  const homeUrl = absoluteUrl(localizePath("/", locale));
  const parseUsd = (raw: string) => {
    const m = raw.replace(/,/g, "").match(/\d+(?:\.\d{1,2})?/);
    return m ? Number(m[0]).toFixed(2) : "0";
  };
  const pricingJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pricingUrl}#app`,
    name: meta.brandName,
    description: t.subtitle,
    url: pricingUrl,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: locale,
    offers: [
      {
        "@type": "Offer",
        name: `${meta.brandName} Free Public Profile Lookup`,
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: homeUrl,
        description: "Free browser public Instagram profile checks and sample reports.",
      },
      {
        "@type": "Offer",
        name: `${meta.brandName} Instant Report Pass (100 Credits)`,
        price: "2.49",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: `${pricingUrl}#quick-pass`,
        description: "$2.49 one-time pass for 100 credits (up to 20 full 12-module Instagram reports).",
      },
      ...pricingPlans.flatMap((plan) => {
        const livePricing = getPlanDisplayPricing(plan.id || plan.name);
        const annualNum = livePricing ? livePricing.annualMonthlyNumeric : parseUsd(plan.annualPrice);
        const monthlyNum = livePricing ? livePricing.monthlyNumeric : parseUsd(plan.monthlyPrice);
        const annualLabel = livePricing ? livePricing.annualMonthlyDisplay : plan.annualPrice;
        const monthlyLabel = livePricing ? livePricing.monthlyDisplay : plan.monthlyPrice;
        return [
          {
            "@type": "Offer",
            name: `${meta.brandName} ${plan.name} (Annual)`,
            price: annualNum,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `${pricingUrl}#${plan.id}-annual`,
            description: `${annualLabel}${t.annualSuffix} — ${plan.tagline}`,
          },
          {
            "@type": "Offer",
            name: `${meta.brandName} ${plan.name} (Monthly)`,
            price: monthlyNum,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `${pricingUrl}#${plan.id}-monthly`,
            description: `${monthlyLabel}${t.monthlySuffix} — ${plan.tagline}`,
          },
        ];
      }),
    ],
  };

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(pricingJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="container">
        <div className="section-head" style={{ marginBottom: 24 }}>
          <span className="section-kicker">{t.kicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.heading}
          </h1>
          <p>{t.subtitle}</p>
        </div>

        <PricingCardsClient
          locale={locale}
          pricing={t}
          pricingPlans={pricingPlans}
          controls={ui.pricingControls}
        />

        <div
          className="card"
          style={{ marginTop: 32, background: "var(--surface)", textAlign: "center" }}
        >
          <h3>{t.customHeading}</h3>
          <p style={{ marginTop: 8 }}>
            {t.customPrefix}{" "}
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              style={{ color: "var(--primary)", fontWeight: 600 }}
            >
              {SITE_CONFIG.contactEmail}
            </a>{" "}
            {t.customMiddle}{" "}
            <Link
              href={localizePath("/refund-policy", locale)}
              style={{ color: "var(--primary)", textDecoration: "underline" }}
            >
              {t.refundLinkText}
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

export function FaqView({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  const { faq: t, faqs, pageVisualAlts } = messages;
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">{t.kicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.heading}
          </h1>
          <p>{t.subtitle}</p>
        </div>

        <PageVisualBanner path="/faq" alt={pageVisualAlts["/faq"]} compact />

        <div className="faq-list">
          {faqs.map((item, idx) => (
            <details key={item.q} className="faq-item" open={idx < 2}>
              <summary>
                <span>{item.q}</span>
                <span aria-hidden="true" style={{ color: "var(--primary)" }}>
                  +
                </span>
              </summary>
              <div className="faq-body">{item.a}</div>
            </details>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 36 }}>
          <Link href={localizePath("/contact", locale)} className="btn btn-primary">
            {t.contactCta}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ContactView({
  messages,
}: {
  messages: Messages;
}) {
  const { contact: t } = messages.legal;
  return (
    <div className="prose-wrap">
      <span className="badge">{t.badge}</span>
      <h1>{t.heading}</h1>
      <p>{t.intro}</p>
      <PageVisualBanner path="/contact" alt={messages.pageVisualAlts["/contact"]} compact />
      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ marginTop: 0 }}>{t.cardTitle}</h2>
        <p style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>
          <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>
        </p>
        <p style={{ margin: 0 }}>{t.cardNote}</p>
      </div>
      <h2>{t.optOutTitle}</h2>
      <p>
        {t.optOutPrefix}{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>{" "}
        {t.optOutSuffix}
      </p>
    </div>
  );
}

export function LegalPageView({
  locale,
  messages,
  kind,
}: {
  locale: Locale;
  messages: Messages;
  kind: "about" | "privacy" | "terms" | "refund" | "cookie";
}) {
  const { legal, footer, tools, pageVisualAlts } = messages;
  const pathMap = {
    about: "/about",
    privacy: "/privacy",
    terms: "/terms",
    refund: "/refund-policy",
    cookie: "/cookie-policy",
  } as const;

  const basePath = pathMap[kind];
  const doc = legal[kind];
  const ctaLabel = kind === "about" ? legal.about.cta : undefined;
  const ctaHref = kind === "about" ? "/sample-report" : undefined;

  return (
    <LegalDocumentView
      locale={locale}
      path={basePath}
      badge={doc.badge}
      heading={doc.heading}
      effectiveDate={kind === "about" ? undefined : legal.effectiveDate}
      intro={doc.intro}
      summaryPoints={doc.summaryPoints}
      sections={doc.sections}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
      legalMeta={legal}
      footerLinks={footer.links}
      breadcrumbHome={tools.breadcrumbHome}
      visualAlt={pageVisualAlts[basePath]}
    />
  );
}

export function SignInView({
  locale,
  messages,
  callbackUrl,
  error,
}: {
  locale: Locale;
  messages: Messages;
  callbackUrl?: string;
  error?: string;
}) {
  const t = messages.ui.auth;
  const safeCallback =
    callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : localizePath("/", locale);
  const googleHref = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(safeCallback)}`;

  return (
    <section className="section" style={{ paddingTop: 72, paddingBottom: 96 }}>
      <div className="container" style={{ maxWidth: 460, margin: "0 auto" }}>
        <div
          className="card"
          style={{
            padding: 32,
            display: "grid",
            gap: 18,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "1.65rem", margin: 0 }}>{t.heading}</h1>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--text-secondary)" }}>
            {t.lead}
          </p>

          {error && (
            <div
              role="alert"
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                background: "var(--danger-soft)",
                color: "var(--danger)",
                fontSize: 13,
              }}
            >
              {t.errorTemplate.replace("{error}", error)}
            </div>
          )}

          <a href={googleHref} className="btn btn-primary" style={{ width: "100%" }}>
            <span>{t.continueWithGoogle}</span>
          </a>

          <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
            {t.legalPrefix}{" "}
            <Link href={localizePath("/terms", locale)} style={{ textDecoration: "underline" }}>
              <span>{t.termsLink}</span>
            </Link>{" "}
            {t.legalAnd}{" "}
            <Link href={localizePath("/privacy", locale)} style={{ textDecoration: "underline" }}>
              <span>{t.privacyLink}</span>
            </Link>
            .
          </div>
        </div>
      </div>
    </section>
  );
}

export function PaySuccessView({
  locale,
  messages,
  orderNo,
}: {
  locale: Locale;
  messages: Messages;
  orderNo: string;
}) {
  return (
    <section className="section" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <div className="container" style={{ maxWidth: 620, margin: "0 auto" }}>
        <PaySuccessClient
          orderNo={orderNo}
          locale={locale}
          t={messages.ui.paySuccess}
          creditsUnit={messages.ui.auth.creditsUnit}
        />
      </div>
    </section>
  );
}

export function NotFoundView({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  const { notFound: t } = messages;
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", maxWidth: 600 }}>
        <span className="badge">{t.badge}</span>
        <h1 style={{ fontSize: 38, margin: "8px 0 12px" }}>{t.heading}</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{t.body}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href={localizePath("/", locale)} className="btn btn-primary">
            {t.homeCta}
          </Link>
          <Link href={localizePath("/sample-report", locale)} className="btn btn-outline">
            {t.sampleCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
