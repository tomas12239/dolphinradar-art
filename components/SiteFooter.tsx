import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SITE_CONFIG } from "@/lib/site-config";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

interface SiteFooterProps {
  locale?: Locale;
  footer: Messages["footer"];
  homeAria: string;
  toolkitLinks: { slug: string; shortTitle: string }[];
  switchLanguageAria: string;
}

export function SiteFooter({
  locale = DEFAULT_LOCALE,
  footer,
  homeAria,
  toolkitLinks,
  switchLanguageAria,
}: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href={localizePath("/", locale)} aria-label={homeAria}>
              <BrandLogo inverted />
            </Link>
            <p style={{ marginTop: 14, fontSize: 14, lineHeight: 1.65, color: "#b5b3cc" }}>
              {footer.tagline}
            </p>
            <p style={{ marginTop: 12, fontSize: 14, color: "#d4d3e3" }}>
              {footer.supportLabel}{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                style={{ color: "#a79bff", textDecoration: "underline" }}
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>

          <div>
            <p className="footer-heading">{footer.columns.product}</p>
            <ul className="footer-links">
              <li>
                <Link href={localizePath("/sample-report", locale)}>
                  {footer.links.sampleReport}
                </Link>
              </li>
              <li>
                <Link href={localizePath("/pricing", locale)}>{footer.links.pricing}</Link>
              </li>
              <li>
                <Link href={localizePath("/tools", locale)}>{footer.links.toolkit}</Link>
              </li>
              <li>
                <Link href={localizePath("/faq", locale)}>{footer.links.faq}</Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">{footer.columns.toolkit}</p>
            <ul className="footer-links">
              {toolkitLinks.map((tool) => (
                <li key={tool.slug}>
                  <Link href={localizePath(`/tools/${tool.slug}`, locale)}>
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="footer-heading">{footer.columns.companyLegal}</p>
            <ul className="footer-links">
              <li>
                <Link href={localizePath("/about", locale)}>{footer.links.about}</Link>
              </li>
              <li>
                <Link href={localizePath("/contact", locale)}>{footer.links.contact}</Link>
              </li>
              <li>
                <Link href={localizePath("/privacy", locale)}>{footer.links.privacy}</Link>
              </li>
              <li>
                <Link href={localizePath("/terms", locale)}>{footer.links.terms}</Link>
              </li>
              <li>
                <Link href={localizePath("/refund-policy", locale)}>{footer.links.refund}</Link>
              </li>
              <li>
                <Link href={localizePath("/cookie-policy", locale)}>{footer.links.cookie}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.copyright}</span>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span>{footer.disclaimer}</span>
            <LanguageSwitcher
              locale={locale}
              ariaLabel={switchLanguageAria}
              variant="footer"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
