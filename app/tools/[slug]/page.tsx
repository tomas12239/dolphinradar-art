import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolInteractiveClient } from "@/components/ToolInteractiveClient";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { tools: t, toolkitItems } = getMessages("en");

export function generateStaticParams() {
  return toolkitItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolkitItems.find((item) => item.slug === slug);
  if (!tool) return { title: t.notFoundTitle };
  return {
    title: tool.metaTitle.replace(/\s*\|\s*DolphinRadar$/, ""),
    description: tool.metaDescription,
    alternates: {
      canonical: absoluteUrl(`/tools/${tool.slug}`),
    },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = toolkitItems.find((item) => item.slug === slug);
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
          <h1>{tool.name}</h1>
          <p className="hero-lead">{tool.description}</p>
          <ToolInteractiveClient mode={tool.mode as "lookup" | "hashtags" | "calculator" | "shadowban"} />
        </div>
      </section>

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

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">{t.faqKicker}</span>
            <h2>
              {t.faqHeadingPrefix} {tool.shortTitle}
            </h2>
          </div>
          <div className="faq-list">
            {tool.faqs.map((item) => (
              <details key={item.q} className="faq-item" open>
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
    </>
  );
}
