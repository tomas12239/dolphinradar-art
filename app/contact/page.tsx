import type { Metadata } from "next";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { SITE_CONFIG, buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { contact: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/contact",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function ContactPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">{t.badge}</span>
      <h1>{t.heading}</h1>
      <p>{t.intro}</p>
      <PageVisualBanner path="/contact" compact />
      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ marginTop: 0 }}>{t.cardTitle}</h2>
        <p style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>
          <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>
        </p>
        <p style={{ margin: 0 }}>{t.cardNote}</p>
      </div>
      <h2>{t.optOutTitle}</h2>
      <p>
        {t.optOutPrefix}{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>{" "}
        {t.optOutSuffix}
      </p>
    </div>
  );
}
