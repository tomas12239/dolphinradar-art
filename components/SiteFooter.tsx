import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { SITE_CONFIG } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export function SiteFooter() {
  const { footer, header, toolkitItems } = getMessages("en");

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" aria-label={header.homeAria}>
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
            <h2 className="footer-heading">{footer.columns.product}</h2>
            <ul className="footer-links">
              <li>
                <Link href="/sample-report">{footer.links.sampleReport}</Link>
              </li>
              <li>
                <Link href="/pricing">{footer.links.pricing}</Link>
              </li>
              <li>
                <Link href="/tools">{footer.links.toolkit}</Link>
              </li>
              <li>
                <Link href="/faq">{footer.links.faq}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">{footer.columns.toolkit}</h2>
            <ul className="footer-links">
              {toolkitItems.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`}>{tool.shortTitle}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">{footer.columns.companyLegal}</h2>
            <ul className="footer-links">
              <li>
                <Link href="/about">{footer.links.about}</Link>
              </li>
              <li>
                <Link href="/contact">{footer.links.contact}</Link>
              </li>
              <li>
                <Link href="/privacy">{footer.links.privacy}</Link>
              </li>
              <li>
                <Link href="/terms">{footer.links.terms}</Link>
              </li>
              <li>
                <Link href="/refund-policy">{footer.links.refund}</Link>
              </li>
              <li>
                <Link href="/cookie-policy">{footer.links.cookie}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.copyright}</span>
          <span>{footer.disclaimer}</span>
        </div>
      </div>
    </footer>
  );
}
