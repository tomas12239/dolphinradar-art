import React from "react";
import Link from "next/link";
import { HomeSearchWidget } from "@/components/HomeSearchWidget";
import { SampleReportClient } from "@/components/SampleReportClient";
import {
  ADVANTAGES,
  HOME_FAQS,
  HOME_USE_CASES,
  TOOLKIT_ITEMS,
} from "@/lib/sample-data";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export default function HomePage() {
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: SITE_CONFIG.brandName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: absoluteUrl("/"),
        description: SITE_CONFIG.shortDescription,
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((item) => ({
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

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-eyebrow">
            <span>Public Instagram Analytics &amp; AI Insights</span>
          </div>
          <h1>
            Your All-in-One Instagram Tracker
            <span className="hero-accent">
              Track, Analyze, and Understand Public Activity with Ease
            </span>
          </h1>
          <p className="hero-lead">
            <strong>DolphinRadar</strong> turns publicly available Instagram signals into clean
            follow timelines, engagement summaries, and AI interest clouds—without requiring your
            Instagram login or touching private accounts.
          </p>

          <div className="trust-row">
            <span className="trust-item">
              <span className="trust-check" aria-hidden="true">✓</span>
              No Instagram Login
            </span>
            <span className="trust-item">
              <span className="trust-check" aria-hidden="true">✓</span>
              Rich Public Data
            </span>
            <span className="trust-item">
              <span className="trust-check" aria-hidden="true">✓</span>
              AI-Powered Summaries
            </span>
            <span className="trust-item">
              <span className="trust-check" aria-hidden="true">✓</span>
              100% Anonymous
            </span>
          </div>

          <HomeSearchWidget />
        </div>
      </section>

      {/* Interactive Report Preview Section */}
      <section className="section section-tinted" id="preview">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Interactive Preview</span>
            <h2>See What an Instagram Activity Report Looks Like</h2>
            <p>
              Switch between demo creator profiles, inspect recent follows and unfollows, explore
              AI Interest Clouds, and test CSV export right in your browser.
            </p>
          </div>
          <SampleReportClient />
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Built for Real Workflows</span>
            <h2>DolphinRadar Meets All Your Instagram Analysis Needs</h2>
            <p>
              Whether you are vetting brand ambassadors, monitoring competitors, or researching
              audience trends, every report focuses on clarity over clutter.
            </p>
          </div>
          <div className="grid-3">
            {HOME_USE_CASES.map((item) => (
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

      {/* Advantages Section */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Privacy &amp; Compliance First</span>
            <h2>DolphinRadar Advantages</h2>
            <p>
              Designed from day one to keep your own Instagram account untouched while surfacing
              structured insights from public profiles.
            </p>
          </div>
          <div className="grid-4">
            {ADVANTAGES.map((adv) => (
              <article key={adv.title} className="card">
                <h3>{adv.title}</h3>
                <p>{adv.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Simple 3-Step Flow</span>
            <h2>How to Use DolphinRadar</h2>
            <p>Go from a public Instagram handle to structured AI insights in three straightforward steps.</p>
          </div>
          <div className="grid-3">
            <article className="card">
              <span className="badge">Step 01</span>
              <h3>Enter a Public Username</h3>
              <p>
                Type any public Instagram handle or paste a profile link. No browser extension,
                mobile app download, or Instagram password is ever requested.
              </p>
            </article>
            <article className="card">
              <span className="badge">Step 02</span>
              <h3>Review Structured Activity</h3>
              <p>
                Inspect chronological follow changes, engagement cadence, and AI-grouped topic tags
                organized in one clean dashboard.
              </p>
            </article>
            <article className="card">
              <span className="badge">Step 03</span>
              <h3>Export &amp; Share Insights</h3>
              <p>
                Download CSV tables for client decks, influencer shortlists, or ongoing weekly
                tracking without manual copy-pasting.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Instagram Toolkit Grid */}
      <section className="section section-tinted" id="toolkit">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">All-in-One Instagram Toolkit</span>
            <h2>Focused Utilities for Every Creator &amp; Marketer</h2>
            <p>
              Jump directly into specialized tools—from anonymous public story previews to instant
              engagement calculators and hashtag generators.
            </p>
          </div>
          <div className="grid-3">
            {TOOLKIT_ITEMS.map((tool) => (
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
                    Open {tool.shortTitle} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Common Questions</span>
            <h2>Frequently Asked Questions</h2>
            <p>Clear answers on how DolphinRadar handles public Instagram data, privacy, and reports.</p>
          </div>
          <div className="faq-list">
            {HOME_FAQS.map((item, idx) => (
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

      {/* Bottom CTA */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="cta-box">
            <h2>Ready to Explore Cleaner Instagram Insights?</h2>
            <p>
              Inspect our full interactive sample report or run our free engagement calculator and
              hashtag generator in seconds—no Instagram login required.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href="/sample-report"
                className="btn"
                style={{ background: "#ffffff", color: "var(--primary)" }}
              >
                Open Sample Report
              </Link>
              <Link
                href="/tools"
                className="btn"
                style={{ background: "rgba(255,255,255,0.16)", color: "#ffffff", borderColor: "rgba(255,255,255,0.35)" }}
              >
                Browse Free Toolkit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
