import React from "react";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { ToolInteractiveClient } from "@/components/ToolInteractiveClient";
import { absoluteUrl } from "@/lib/site-config";
import { resolveSectionVariant } from "@/lib/tool-section-variants";
import { localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

export interface RichSection {
  heading: string;
  paragraphs?: string[];
  items?: { title: string; body: string }[];
}

export interface RichToolItem {
  slug: string;
  name: string;
  shortTitle: string;
  badge: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  mode: string;
  heroTitle?: string;
  trustBadges?: string[];
  highlights: string[];
  howToSteps: string[];
  richSections?: RichSection[];
  faqs: { q: string; a: string }[];
  finalCta?: { heading: string; body: string; ctaText: string; href: string };
}

function stripStepPrefix(title: string): string {
  return title.replace(
    /^(?:(?:Step|Étape|Schritt|Paso|Passo|Fase|Stap|Krok|Steg|Trin|Adım|Шаг|ステップ|الخطوة)\s*\d+\s*[:：\-]|(?:\d+\s*단계\s*[:：\-]))\s*/i,
    "",
  );
}

function splitCompareLabels(
  heading: string,
  fallbackLeft: string,
  fallbackRight: string,
): [string, string] {
  const match = heading.split(/\s+(?:vs\.?|contro|contra|contre|против|مقابل)\s+|\s*[対對]\s*/i);
  if (match.length === 2 && match[0].trim() && match[1].trim()) {
    return [
      match[0].replace(/^Understanding\s+/i, "").trim(),
      match[1].split(":")[0].trim(),
    ];
  }
  return [fallbackLeft, fallbackRight];
}

export function ToolDetailView({
  locale,
  messages,
  tool,
}: {
  locale: Locale;
  messages: Messages;
  tool: RichToolItem;
}) {
  const { tools: t, searchWidget, pageVisualAlts } = messages;
  const baseToolPath = `/tools/${tool.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t.breadcrumbHome,
            item: absoluteUrl(localizePath("/", locale)),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t.breadcrumbToolkit,
            item: absoluteUrl(localizePath("/tools", locale)),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.name,
            item: absoluteUrl(localizePath(baseToolPath, locale)),
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" style={{ paddingBottom: 40 }}>
        <div className="container hero-inner">
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 14 }}>
            <Link href={localizePath("/", locale)}>{t.breadcrumbHome}</Link> /{" "}
            <Link href={localizePath("/tools", locale)}>{t.breadcrumbToolkit}</Link> /{" "}
            <span style={{ color: "var(--primary)", fontWeight: 600 }}>{tool.shortTitle}</span>
          </div>
          <span className="badge">{tool.badge}</span>
          <h1>{tool.heroTitle || tool.name}</h1>
          <p className="hero-lead">{tool.description}</p>
          {tool.trustBadges && tool.trustBadges.length > 0 && (
            <div className="trust-row">
              {tool.trustBadges.map((b) => (
                <span key={b} className="trust-item">
                  <span className="trust-check" aria-hidden="true">
                    ✓
                  </span>
                  <span>{b}</span>
                </span>
              ))}
            </div>
          )}
          <ToolInteractiveClient
            mode={tool.mode as "lookup" | "hashtags" | "calculator" | "shadowban"}
            locale={locale}
            tools={t}
            searchWidget={searchWidget}
          />
        </div>
      </section>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 8 }}>
        <PageVisualBanner
          path={baseToolPath}
          alt={(pageVisualAlts as Record<string, string>)[baseToolPath]}
          compact
        />
      </div>

      {tool.richSections && tool.richSections.length > 0 ? (
        tool.richSections.map((sec, idx) => {
          const variant = resolveSectionVariant(tool.slug, idx, sec);
          const tinted = idx % 2 === 0;

          if (variant === "editorial") {
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container">
                  <div className="editorial-split">
                    <div>
                      <span className="section-kicker">{tool.shortTitle}</span>
                      <h2>{sec.heading}</h2>
                    </div>
                    <div className="editorial-copy">
                      {(sec.paragraphs || []).map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (variant === "steps") {
            const count = sec.items?.length || 3;
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container">
                  <div className="section-head">
                    <span className="section-kicker">{t.sectionLabels.steps}</span>
                    <h2>{sec.heading}</h2>
                    {sec.paragraphs?.[0] && <p>{sec.paragraphs[0]}</p>}
                  </div>
                  <div className={`timeline-grid${count === 4 ? " timeline-grid-4" : ""}`}>
                    {sec.items!.map((item, sIdx) => (
                      <div key={item.title} className="timeline-step">
                        <span className="step-circle">0{sIdx + 1}</span>
                        <h3>{stripStepPrefix(item.title)}</h3>
                        <p>{item.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (variant === "why") {
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container">
                  <div className="section-head">
                    <span className="section-kicker">{t.sectionLabels.why}</span>
                    <h2>{sec.heading}</h2>
                    {sec.paragraphs?.[0] && <p>{sec.paragraphs[0]}</p>}
                  </div>
                  <div className="checklist-grid">
                    {sec.items!.map((item) => (
                      <div key={item.title} className="checklist-row">
                        <span className="checklist-icon" aria-hidden="true">
                          ✓
                        </span>
                        <div>
                          <h3>{item.title}</h3>
                          <p>{item.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (variant === "compare") {
            const paras = sec.paragraphs || [];
            const [leftLabel, rightLabel] = splitCompareLabels(
              sec.heading,
              t.sectionLabels.compareLeft,
              t.sectionLabels.compareRight,
            );
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container">
                  <div className="section-head">
                    <span className="section-kicker">{t.sectionLabels.compare}</span>
                    <h2>{sec.heading}</h2>
                  </div>
                  <div className="compare-split">
                    <div className="compare-pane">
                      <span className="badge">{leftLabel}</span>
                      <p>{paras[0]}</p>
                    </div>
                    <div className="compare-pane compare-pane-alt">
                      <span className="badge">{rightLabel}</span>
                      <p>{paras.slice(1).join(" ")}</p>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (variant === "case") {
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container" style={{ maxWidth: 900 }}>
                  <div className="section-head" style={{ marginBottom: 24 }}>
                    <span className="section-kicker">{t.sectionLabels.case}</span>
                    <h2>{sec.heading}</h2>
                  </div>
                  <div className="callout-case">
                    {(sec.paragraphs || []).map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (variant === "notice") {
            return (
              <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
                <div className="container" style={{ maxWidth: 920 }}>
                  <div className="section-head" style={{ marginBottom: 24 }}>
                    <span className="section-kicker">{t.sectionLabels.notice}</span>
                    <h2>{sec.heading}</h2>
                  </div>
                  <div className="notice-box">
                    <ul className="notice-list">
                      {(sec.paragraphs || []).map((p) => (
                        <li key={p}>
                          <span style={{ color: "var(--primary)", fontWeight: 800 }}>•</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            );
          }

          return (
            <section key={sec.heading} className={`section${tinted ? " section-tinted" : ""}`}>
              <div className="container">
                <div className="section-head">
                  <h2>{sec.heading}</h2>
                  {sec.paragraphs?.[0] && <p>{sec.paragraphs[0]}</p>}
                </div>
                <div className={sec.items && sec.items.length === 3 ? "grid-3" : "grid-2"}>
                  {(sec.items || []).map((item) => (
                    <article key={item.title} className="card">
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          );
        })
      ) : (
        <section className="section section-tinted">
          <div className="container">
            <div className="grid-2">
              <article className="card">
                <span className="badge">{t.highlightsBadge}</span>
                <h2>{t.highlightsHeading}</h2>
                <ul className="bullet-list">
                  {tool.highlights.map((h) => (
                    <li key={h}>
                      <span className="bullet-dot">✓</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="card">
                <span className="badge">{t.howToBadge}</span>
                <h2>{t.howToHeading}</h2>
                <ol style={{ margin: "14px 0 0", paddingInlineStart: 20, color: "var(--text-secondary)" }}>
                  {tool.howToSteps.map((step) => (
                    <li key={step} style={{ marginBottom: 10 }}>
                      {step}
                    </li>
                  ))}
                </ol>
              </article>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{t.faqKicker}</span>
            <h2>
              {t.faqHeadingPrefix} {tool.shortTitle}
            </h2>
          </div>
          <div className="faq-list">
            {tool.faqs.map((item, idx) => (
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
        </div>
      </section>

      {messages.toolkitItems.length > 1 && (
        <section className="section section-tinted">
          <div className="container">
            <div className="section-head">
              <span className="section-kicker">{t.breadcrumbToolkit}</span>
              <h2>{messages.footer.columns.toolkit}</h2>
            </div>
            <div className="grid-3">
              {(() => {
                const others = messages.toolkitItems.filter((item) => item.slug !== tool.slug);
                const idx = messages.toolkitItems.findIndex((item) => item.slug === tool.slug);
                const start = Math.max(0, idx) % others.length;
                const picked = [];
                for (let i = 0; i < Math.min(3, others.length); i++) {
                  picked.push(others[(start + i) % others.length]);
                }
                return picked.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={localizePath(`/tools/${rel.slug}`, locale)}
                    className="card"
                    style={{ display: "block" }}
                  >
                    <span className="badge" style={{ marginBottom: 10 }}>{rel.badge}</span>
                    <h3>{rel.shortTitle}</h3>
                    <p>{rel.description}</p>
                  </Link>
                ));
              })()}
            </div>
          </div>
        </section>
      )}

      {tool.finalCta && (
        <section className="section" style={{ paddingTop: 10 }}>
          <div className="container">
            <div className="cta-box">
              <h2>{tool.finalCta.heading}</h2>
              <p>{tool.finalCta.body}</p>
              <Link
                href={localizePath(tool.finalCta.href, locale)}
                className="btn"
                style={{ background: "#ffffff", color: "var(--primary)" }}
              >
                <span>{tool.finalCta.ctaText}</span>
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
