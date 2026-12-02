import type { Metadata } from "next";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Reach the DolphinRadar support team for technical questions, billing help, or public profile opt-out requests.",
  alternates: {
    canonical: absoluteUrl("/contact"),
  },
};

export default function ContactPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">Support</span>
      <h1>Contact {SITE_CONFIG.brandName}</h1>
      <p>
        Need help with a report, have a question about our Instagram Toolkit, or want to submit a
        privacy inquiry? Our support team handles all requests by email.
      </p>

      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ marginTop: 0 }}>Direct Support Email</h2>
        <p style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>
          <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>
        </p>
        <p style={{ margin: 0 }}>
          Typical response time: {SITE_CONFIG.supportResponseSla}. Please include the relevant page
          URL or public handle so we can help quickly.
        </p>
      </div>

      <h2>Privacy &amp; Opt-Out Requests</h2>
      <p>
        If you own a public Instagram profile and would like to submit an inquiry regarding data
        handling or removal, email{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>{" "}
        with the subject line <strong>Privacy Inquiry</strong>.
      </p>
    </div>
  );
}
