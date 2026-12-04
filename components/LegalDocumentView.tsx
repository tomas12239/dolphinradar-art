import React from "react";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export interface PolicySection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocumentProps {
  path: string;
  badge: string;
  heading: string;
  effectiveDate?: string;
  intro: string;
  summaryPoints?: string[];
  sections: PolicySection[];
  ctaLabel?: string;
  ctaHref?: string;
}

export function LegalDocumentView({
  path,
  badge,
  heading,
  effectiveDate,
  intro,
  summaryPoints,
  sections,
  ctaLabel,
  ctaHref,
}: LegalDocumentProps) {
  const { legal, footer, tools } = getMessages("en");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: tools.breadcrumbHome, item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: heading, item: absoluteUrl(path) },
    ],
  };

  const relatedLinks = [
    { href: "/about", label: footer.links.about },
    { href: "/privacy", label: footer.links.privacy },
    { href: "/terms", label: footer.links.terms },
    { href: "/refund-policy", label: footer.links.refund },
    { href: "/cookie-policy", label: footer.links.cookie },
    { href: "/contact", label: footer.links.contact },
  ].filter((item) => item.href !== path);

  return (
    <div className="prose-wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 14 }}>
        <Link href="/">{tools.breadcrumbHome}</Link> /{" "}
        <span style={{ color: "var(--primary)", fontWeight: 600 }}>{heading}</span>
      </div>

      <span className="badge">{badge}</span>
      <h1>{heading}</h1>
      {effectiveDate && (
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 4, marginBottom: 18 }}>
          {effectiveDate}
        </p>
      )}
      <p style={{ fontSize: 17, lineHeight: 1.75, color: "var(--text-secondary)" }}>{intro}</p>

      <PageVisualBanner path={path} compact />

      {summaryPoints && summaryPoints.length > 0 && (
        <div className="callout-case" style={{ margin: "24px 0 32px" }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
            {legal.summaryLabel}
          </div>
          <ul className="bullet-list" style={{ marginTop: 0 }}>
            {summaryPoints.map((pt) => (
              <li key={pt} style={{ color: "var(--text)", fontSize: 15 }}>
                <span className="bullet-dot">✓</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sections.map((sec) => (
        <section key={sec.title} style={{ marginTop: 30 }}>
          <h2 style={{ marginBottom: 10 }}>{sec.title}</h2>
          {(sec.paragraphs || []).map((p) => (
            <p key={p} style={{ lineHeight: 1.78, marginBottom: 12 }}>
              {p}
            </p>
          ))}
          {sec.bullets && sec.bullets.length > 0 && (
            <ul style={{ paddingLeft: 20, margin: "8px 0 14px", display: "grid", gap: 8 }}>
              {sec.bullets.map((b) => (
                <li key={b} style={{ lineHeight: 1.7 }}>
                  {b}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div
        className="notice-box"
        style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 14 }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <strong style={{ fontSize: 15 }}>{legal.relatedPoliciesLabel}</strong>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="btn btn-secondary btn-sm"
          >
            <span>{legal.contactActionText}</span>
          </a>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {relatedLinks.map((item) => (
            <Link key={item.href} href={item.href} className="chip-btn">
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {ctaLabel && ctaHref && (
        <div style={{ marginTop: 28 }}>
          <Link href={ctaHref} className="btn btn-primary">
            <span>{ctaLabel}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
