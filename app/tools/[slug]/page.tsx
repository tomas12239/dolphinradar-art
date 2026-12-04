import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { ToolInteractiveClient } from "@/components/ToolInteractiveClient";
import { absoluteUrl, buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

interface RichSection {
  heading: string;
  paragraphs?: string[];
  items?: { title: string; body: string }[];
}

interface RichToolItem {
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

const { tools: t, toolkitItems } = getMessages("en");
const typedItems = toolkitItems as unknown as RichToolItem[];

function classifySection(sec: RichSection): "steps" | "why" | "compare" | "case" | "notice" | "editorial" | "cards" {
  const h = sec.heading.toLowerCase();
  const hasItems = Boolean(sec.items && sec.items.length > 0);
  if (hasItems && (h.startsWith("how ") || sec.items!.some((i) => i.title.startsWith("Step ")))) {
    return "steps";
  }
  if (hasItems && h.startsWith("why ")) {
    return "why";
  }
  if (!hasItems && (h.includes(" vs.") || h.includes(" vs ") || h.includes("difference"))) {
    return "compare";
  }
  if (!hasItems && (h.includes("example") || h.includes("formula") || h.includes("calculation") || h.includes("for brands") || h.includes("churn"))) {
    return "case";
  }
  if (!hasItems && (h.includes("limitation") || h.includes("privacy") || h.includes("accuracy") || h.includes("coverage") || h.includes("guarantee"))) {
    return "notice";
  }
  if (!hasItems) {
    return "editorial";
  }
  return "cards";
}

export function generateStaticParams() {
  return typedItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = typedItems.find((item) => item.slug === slug);
  if (!tool) return { title: t.notFoundTitle };
  return buildPageMetadata({
    path: `/tools/${tool.slug}`,
    title: tool.metaTitle.replace(/\s*\|\s*DolphinRadar$/, ""),
    description: tool.metaDescription,
  });
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = typedItems.find((item) => item.slug === slug);
  if (!tool) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: t.breadcrumbToolkit, item: absoluteUrl("/tools") },
          { "@type": "ListItem", position: 3, name: tool.name, item: absoluteUrl(`/tools/${tool.slug}`) },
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
            <Link href="/">{t.breadcrumbHome}</Link> / <Link href="/tools">{t.breadcrumbToolkit}</Link> /{" "}
            <span style={{ color: "var(--primary)", fontWeight: 600 }}>{tool.shortTitle}</span>
          </div>
          <span className="badge">{tool.badge}</span>
          <h1>{tool.heroTitle || tool.name}</h1>
          <p className="hero-lead">{tool.description}</p>
          {tool.trustBadges && tool.trustBadges.length > 0 && (
            <div className="trust-row">
              {tool.trustBadges.map((b) => (
                <span key={b} className="trust-item">
                  <span className="trust-check" aria-hidden="true">✓</span>
                  <span>{b}</span>
                </span>
              ))}
            </div>
          )}
          <ToolInteractiveClient mode={tool.mode as "lookup" | "hashtags" | "calculator" | "shadowban"} />
        </div>
      </section>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 8 }}>
        <PageVisualBanner path={`/tools/${tool.slug}`} compact />
      </div>

      {tool.richSections && tool.richSections.length > 0 ? (
        tool.richSections.map((sec, idx) => {
          const variant = classifySection(sec);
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
                        <h3>{item.title.replace(/^Step\s+\d+:\s*/i, "")}</h3>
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
                        <span className="checklist-icon" aria-hidden="true">✓</span>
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
            const vsMatch = sec.heading.split(/\s+vs\.?\s+/i);
            const leftLabel =
              vsMatch.length === 2 ? vsMatch[0].replace(/^Understanding\s+/i, "").trim() : t.sectionLabels.compareLeft;
            const rightLabel =
              vsMatch.length === 2 ? vsMatch[1].split(":")[0].trim() : t.sectionLabels.compareRight;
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
                <ol style={{ margin: "14px 0 0", paddingLeft: 20, color: "var(--text-secondary)" }}>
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
                  <span aria-hidden="true" style={{ color: "var(--primary)" }}>+</span>
                </summary>
                <div className="faq-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {tool.finalCta && (
        <section className="section" style={{ paddingTop: 10 }}>
          <div className="container">
            <div className="cta-box">
              <h2>{tool.finalCta.heading}</h2>
              <p>{tool.finalCta.body}</p>
              <Link
                href={tool.finalCta.href}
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
