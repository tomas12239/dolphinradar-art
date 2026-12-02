import type { Metadata } from "next";
import Link from "next/link";
import { HOME_FAQS } from "@/lib/sample-data";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Help Center & Frequently Asked Questions",
  description:
    "Answers to common questions about DolphinRadar public Instagram analytics, privacy boundaries, CSV exports, and support.",
  alternates: {
    canonical: absoluteUrl("/faq"),
  },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">Help Center</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            Frequently Asked Questions
          </h1>
          <p>
            Everything you need to know about how {SITE_CONFIG.brandName} handles public Instagram
            analytics, privacy, and support.
          </p>
        </div>

        <div className="faq-list">
          {HOME_FAQS.map((item, idx) => (
            <details key={item.q} className="faq-item" open={idx < 2}>
              <summary>
                <span>{item.q}</span>
                <span aria-hidden="true" style={{ color: "var(--primary)" }}>+</span>
              </summary>
              <div className="faq-body">{item.a}</div>
            </details>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 36 }}>
          <Link href="/contact" className="btn btn-primary">
            Still Have Questions? Contact Support
          </Link>
        </div>
      </div>
    </section>
  );
}
