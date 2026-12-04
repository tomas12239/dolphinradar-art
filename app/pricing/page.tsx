import type { Metadata } from "next";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { PricingCardsClient } from "@/components/PricingCardsClient";
import { SITE_CONFIG, buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { pricing: t } = getMessages("en");

export const metadata: Metadata = buildPageMetadata({
  path: "/pricing",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function PricingPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">{t.kicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.heading}
          </h1>
          <p>{t.subtitle}</p>
        </div>

        <PageVisualBanner path="/pricing" compact />

        <PricingCardsClient />

        <div
          className="card"
          style={{ marginTop: 32, background: "var(--surface)", textAlign: "center" }}
        >
          <h3>{t.customHeading}</h3>
          <p style={{ marginTop: 8 }}>
            {t.customPrefix}{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)", fontWeight: 600 }}>
              {SITE_CONFIG.contactEmail}
            </a>{" "}
            {t.customMiddle}{" "}
            <Link href="/refund-policy" style={{ color: "var(--primary)", textDecoration: "underline" }}>
              {t.refundLinkText}
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
