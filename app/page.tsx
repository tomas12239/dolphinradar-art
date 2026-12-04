import React from "react";
import Link from "next/link";
import { HomeSearchWidget } from "@/components/HomeSearchWidget";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { SampleReportClient } from "@/components/SampleReportClient";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export default function HomePage() {
  const m = getMessages("en");
  const { home, useCases, advantages, toolkitItems, pricingPlans, pricing, faqs, meta } = m;

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: meta.brandName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: absoluteUrl("/"),
        description: meta.shortDescription,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      {/* 01 Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-eyebrow">
            <span>{home.eyebrow}</span>
          </div>
          <h1>
            {home.h1Line1}
            <span className="hero-accent">{home.h1Line2}</span>
          </h1>
          <p className="hero-lead">
            <strong translate="no" className="notranslate">
              {home.leadBrand}
            </strong>{" "}
            {home.leadBody}
          </p>

          <div className="trust-row">
            {home.trustBadges.map((badge) => (
              <span key={badge} className="trust-item">
                <span className="trust-check" aria-hidden="true">
                  ✓
                </span>
                <span>{badge}</span>
              </span>
            ))}
          </div>

          <HomeSearchWidget />
        </div>
      </section>

      {/* 02 Interactive Sample Report */}
      <section className="section section-tinted" id="preview">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.previewSection.kicker}</span>
            <h2>{home.previewSection.heading}</h2>
            <p>{home.previewSection.subtitle}</p>
          </div>
          <SampleReportClient />
        </div>
      </section>

      {/* 03 What Is an Instagram Activity Tracker? */}
      <section className="section" id="what-is">
        <div className="container" style={{ maxWidth: 880 }}>
          <div className="section-head" style={{ marginBottom: 28 }}>
            <span className="section-kicker">{home.whatIsSection.kicker}</span>
            <h2>{home.whatIsSection.heading}</h2>
          </div>
          <PageVisualBanner path="/" priority />
          <div className="card" style={{ padding: "30px 32px" }}>
            {home.whatIsSection.paragraphs.map((para, idx) => (
              <p
                key={para}
                style={{
                  fontSize: 16,
                  lineHeight: 1.75,
                  marginBottom: idx === home.whatIsSection.paragraphs.length - 1 ? 0 : 14,
                }}
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 04 What You Can Analyze */}
      <section className="section section-tinted" id="features">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.featuresSection.kicker}</span>
            <h2>{home.featuresSection.heading}</h2>
            <p>{home.featuresSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {useCases.map((item) => (
              <article key={item.title} className="card">
                <span className="badge">{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul className="bullet-list">
                  {item.bullets.map((b) => (
                    <li key={b}>
                      <span className="bullet-dot">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 05 How It Works */}
      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.howToSection.kicker}</span>
            <h2>{home.howToSection.heading}</h2>
            <p>{home.howToSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {home.howToSection.steps.map((step) => (
              <article key={step.badge} className="card">
                <span className="badge">{step.badge}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 06 Why Choose Us */}
      <section className="section section-tinted" id="why-choose">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.advantagesSection.kicker}</span>
            <h2>{home.advantagesSection.heading}</h2>
            <p>{home.advantagesSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {advantages.map((adv) => (
              <article key={adv.title} className="card">
                <h3>{adv.title}</h3>
                <p>{adv.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 07 Who Is It For? */}
      <section className="section" id="who-is-it-for">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.whoSection.kicker}</span>
            <h2>{home.whoSection.heading}</h2>
            <p>{home.whoSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {home.whoSection.audiences.map((aud) => (
              <article key={aud.title} className="card">
                <h3>{aud.title}</h3>
                <p>{aud.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 08 Data Coverage & Limitations */}
      <section className="section section-tinted" id="data-coverage">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.dataCoverageSection.kicker}</span>
            <h2>{home.dataCoverageSection.heading}</h2>
            <p>{home.dataCoverageSection.subtitle}</p>
          </div>
          <div className="grid-2">
            {home.dataCoverageSection.cards.map((card) => (
              <article key={card.title} className="card">
                <span className="badge">{card.badge}</span>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 09 Free Instagram Toolkit */}
      <section className="section" id="toolkit">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.toolkitSection.kicker}</span>
            <h2>{home.toolkitSection.heading}</h2>
            <p>{home.toolkitSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {toolkitItems.map((tool) => (
              <article
                key={tool.slug}
                className="card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 18,
                }}
              >
                <div>
                  <span className="badge">{tool.badge}</span>
                  <h3>{tool.name}</h3>
                  <p>{tool.description}</p>
                </div>
                <div>
                  <Link href={`/tools/${tool.slug}`} className="btn btn-secondary btn-sm">
                    <span>
                      {home.toolkitSection.openPrefix} {tool.shortTitle} →
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10 Pricing & Plans */}
      <section className="section section-tinted" id="pricing">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.pricingSection.kicker}</span>
            <h2>{home.pricingSection.heading}</h2>
            <p>{home.pricingSection.subtitle}</p>
          </div>
          <div className="grid-3">
            {pricingPlans.map((plan) => (
              <article
                key={plan.id}
                className="card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 18,
                  borderColor: plan.id === "pro" ? "var(--primary)" : undefined,
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <h3 style={{ margin: 0 }}>{plan.name}</h3>
                    {plan.badge && (
                      <span className="badge" style={{ marginBottom: 0 }}>
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p style={{ marginBottom: 14 }}>{plan.tagline}</p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 14 }}>
                    <strong style={{ fontSize: 30, letterSpacing: "-0.02em" }}>{plan.annualPrice}</strong>
                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{pricing.annualSuffix}</span>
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
                  <span>{plan.cta}</span>
                </Link>
              </article>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 26 }}>
            <Link href="/pricing" className="btn btn-outline btn-sm">
              <span>{home.pricingSection.viewAllCta}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 11 FAQ Section (20 Questions) */}
      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.faqSection.kicker}</span>
            <h2>{home.faqSection.heading}</h2>
            <p>{home.faqSection.subtitle}</p>
          </div>
          <div className="faq-list">
            {faqs.map((item, idx) => (
              <details key={item.q} className="faq-item" open={idx < 2}>
                <summary>
                  <span>{item.q}</span>
                  <span aria-hidden="true" style={{ color: "var(--primary)", fontSize: 18 }}>
                    +
                  </span>
                </summary>
                <div className="faq-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12 Final CTA */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="cta-box">
            <h2>{home.ctaSection.heading}</h2>
            <p>{home.ctaSection.body}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href="/sample-report"
                className="btn"
                style={{ background: "#ffffff", color: "var(--primary)" }}
              >
                <span>{home.ctaSection.primaryCta}</span>
              </Link>
              <Link
                href="/tools"
                className="btn"
                style={{
                  background: "rgba(255,255,255,0.16)",
                  color: "#ffffff",
                  borderColor: "rgba(255,255,255,0.35)",
                }}
              >
                <span>{home.ctaSection.secondaryCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
