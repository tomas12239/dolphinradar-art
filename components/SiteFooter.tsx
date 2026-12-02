import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { SITE_CONFIG } from "@/lib/site-config";
import { TOOLKIT_ITEMS } from "@/lib/sample-data";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" aria-label="DolphinRadar Home">
              <BrandLogo inverted />
            </Link>
            <p style={{ marginTop: 14, fontSize: 14, lineHeight: 1.65, color: "#b5b3cc" }}>
              All-in-one Instagram analytics and public activity toolkit. Designed strictly for
              publicly available profiles—no Instagram login required, zero access to private
              accounts or direct messages.
            </p>
            <p style={{ marginTop: 12, fontSize: 14, color: "#d4d3e3" }}>
              Support:{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                style={{ color: "#a79bff", textDecoration: "underline" }}
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>

          <div>
            <h2 className="footer-heading">Product</h2>
            <ul className="footer-links">
              <li>
                <Link href="/sample-report">Analytics Sample Report</Link>
              </li>
              <li>
                <Link href="/pricing">Pricing &amp; Plans</Link>
              </li>
              <li>
                <Link href="/tools">Instagram Toolkit</Link>
              </li>
              <li>
                <Link href="/faq">Help Center &amp; FAQ</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Instagram Toolkit</h2>
            <ul className="footer-links">
              {TOOLKIT_ITEMS.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`}>{tool.shortTitle}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Company &amp; Legal</h2>
            <ul className="footer-links">
              <li>
                <Link href="/about">About DolphinRadar</Link>
              </li>
              <li>
                <Link href="/contact">Contact &amp; Opt-Out</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Use</Link>
              </li>
              <li>
                <Link href="/refund-policy">Refund Policy</Link>
              </li>
              <li>
                <Link href="/cookie-policy">Cookie Policy</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {SITE_CONFIG.brandName}. All rights reserved.</span>
          <span>
            Independent analytics platform. Not affiliated with or endorsed by Instagram or Meta.
          </span>
        </div>
      </div>
    </footer>
  );
}
