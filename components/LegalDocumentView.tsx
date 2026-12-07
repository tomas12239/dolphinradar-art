import React from "react";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

export interface PolicySection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocumentProps {
  locale?: Locale;
  path: string;
  badge: string;
  heading: string;
  effectiveDate?: string;
  intro: string;
  summaryPoints?: string[];
  sections: PolicySection[];
  ctaLabel?: string;
  ctaHref?: string;
  legalMeta: Pick<Messages["legal"], "summaryLabel" | "relatedPoliciesLabel" | "contactActionText">;
  footerLinks: Messages["footer"]["links"];
  breadcrumbHome: string;
  visualAlt?: string;
}

export function LegalDocumentView({
  locale = DEFAULT_LOCALE,
  path,
  badge,
  heading,
  effectiveDate,
  intro,
  summaryPoints,
  sections,
  ctaLabel,
  ctaHref,
  legalMeta,
  footerLinks,
  breadcrumbHome,
  visualAlt,
}: LegalDocumentProps) {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: breadcrumbHome,
        item: absoluteUrl(localizePath("/", locale)),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: heading,
        item: absoluteUrl(localizePath(path, locale)),
      },
    ],
  };

  const relatedLinks = [
    { base: "/about", label: footerLinks.about },
    { base: "/privacy", label: footerLinks.privacy },
    { base: "/terms", label: footerLinks.terms },
    { base: "/refund-policy", label: footerLinks.refund },
    { base: "/cookie-policy", label: footerLinks.cookie },
    { base: "/contact", label: footerLinks.contact },
  ].filter((item) => item.base !== path);

  return (
    <div className="prose-wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 14 }}>
        <Link href={localizePath("/", locale)}>{breadcrumbHome}</Link> /{" "}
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

      <PageVisualBanner path={path} alt={visualAlt} compact />

      {summaryPoints && summaryPoints.length > 0 && (
        <div className="callout-case" style={{ margin: "24px 0 32px" }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: "var(--primary)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            {legalMeta.summaryLabel}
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
            <ul style={{ paddingInlineStart: 20, margin: "8px 0 14px", display: "grid", gap: 8 }}>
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
          <strong style={{ fontSize: 15 }}>{legalMeta.relatedPoliciesLabel}</strong>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="btn btn-secondary btn-sm"
          >
            <span>{legalMeta.contactActionText}</span>
          </a>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {relatedLinks.map((item) => (
            <Link key={item.base} href={localizePath(item.base, locale)} className="chip-btn">
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {ctaLabel && ctaHref && (
        <div style={{ marginTop: 28 }}>
          <Link href={localizePath(ctaHref, locale)} className="btn btn-primary">
            <span>{ctaLabel}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
