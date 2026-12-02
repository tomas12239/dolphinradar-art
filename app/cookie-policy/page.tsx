import type { Metadata } from "next";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Details on essential cookies and browser storage used by DolphinRadar.",
  alternates: {
    canonical: absoluteUrl("/cookie-policy"),
  },
};

export default function CookiePolicyPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">Legal</span>
      <h1>Cookie Policy</h1>
      <p>Effective Date: December 2, 2026</p>
      <p>
        {SITE_CONFIG.brandName} uses minimal essential browser storage to ensure reliable page
        rendering, security, and smooth navigation across our toolkit and sample reports.
      </p>

      <h2>1. Essential Storage</h2>
      <p>
        Essential cookies and session state help deliver pages reliably via our Cloudflare edge
        network and preserve interface state during your visit.
      </p>

      <h2>2. Managing Cookies</h2>
      <p>
        You can clear or block cookies anytime through your browser settings. For questions,
        contact{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>
        .
      </p>
    </div>
  );
}
