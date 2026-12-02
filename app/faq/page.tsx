import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { faq: t, faqs } = getMessages("en");

export const metadata: Metadata = {
  title: t.pageTitle,
  description: t.pageDescription,
  alternates: {
    canonical: absoluteUrl("/faq"),
  },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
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
          <span className="section-kicker">{t.kicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.heading}
          </h1>
          <p>{t.subtitle}</p>
        </div>

        <div className="faq-list">
          {faqs.map((item, idx) => (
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
            {t.contactCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
