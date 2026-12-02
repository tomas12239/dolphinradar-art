import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { about: t } = getMessages("en").legal;

export const metadata: Metadata = {
  title: t.pageTitle,
  description: t.pageDescription,
  alternates: { canonical: absoluteUrl("/about") },
};

export default function AboutPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">{t.badge}</span>
      <h1>{t.heading}</h1>
      <p>{t.intro}</p>
      <h2>{t.sec1Title}</h2>
      <p>{t.sec1Body}</p>
      <h2>{t.sec2Title}</h2>
      <ul>
        {t.sec2Bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <h2>{t.sec3Title}</h2>
      <p>
        {t.sec3Prefix}{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)", fontWeight: 600 }}>
          {SITE_CONFIG.contactEmail}
        </a>
        . {t.sec3Suffix}
      </p>
      <div style={{ marginTop: 28 }}>
        <Link href="/sample-report" className="btn btn-primary">
          {t.cta}
        </Link>
      </div>
    </div>
  );
}
