import React from "react";
import Link from "next/link";
import { HomeSearchWidget } from "@/components/HomeSearchWidget";
import { SampleReportClient } from "@/components/SampleReportClient";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export default function HomePage() {
  const m = getMessages("en");
  const { home, useCases, advantages, toolkitItems, faqs, meta } = m;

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
            <strong>{home.leadBrand}</strong> {home.leadBody}
          </p>

          <div className="trust-row">
            {home.trustBadges.map((badge) => (
              <span key={badge} className="trust-item">
                <span className="trust-check" aria-hidden="true">✓</span>
                {badge}
              </span>
            ))}
          </div>

          <HomeSearchWidget />
        </div>
      </section>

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

      <section className="section" id="features">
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

      <section className="section section-tinted">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.advantagesSection.kicker}</span>
            <h2>{home.advantagesSection.heading}</h2>
            <p>{home.advantagesSection.subtitle}</p>
          </div>
          <div className="grid-4">
            {advantages.map((adv) => (
              <article key={adv.title} className="card">
                <h3>{adv.title}</h3>
                <p>{adv.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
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

      <section className="section section-tinted" id="toolkit">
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
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}
              >
                <div>
                  <span className="badge">{tool.badge}</span>
                  <h3>{tool.name}</h3>
                  <p>{tool.description}</p>
                </div>
                <div>
                  <Link href={`/tools/${tool.slug}`} className="btn btn-secondary btn-sm">
                    {home.toolkitSection.openPrefix} {tool.shortTitle} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{home.faqSection.kicker}</span>
            <h2>{home.faqSection.heading}</h2>
            <p>{home.faqSection.subtitle}</p>
          </div>
          <div className="faq-list">
            {faqs.map((item, idx) => (
              <details key={item.q} className="faq-item" open={idx === 0}>
                <summary>
                  <span>{item.q}</span>
                  <span aria-hidden="true" style={{ color: "var(--primary)", fontSize: 18 }}>+</span>
                </summary>
                <div className="faq-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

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
                {home.ctaSection.primaryCta}
              </Link>
              <Link
                href="/tools"
                className="btn"
                style={{ background: "rgba(255,255,255,0.16)", color: "#ffffff", borderColor: "rgba(255,255,255,0.35)" }}
              >
                {home.ctaSection.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
