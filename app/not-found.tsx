import Link from "next/link";
import { getMessages } from "@/i18n";

export default function NotFound() {
  const { notFound: t } = getMessages("en");
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", maxWidth: 600 }}>
        <span className="badge">{t.badge}</span>
        <h1 style={{ fontSize: 38, margin: "8px 0 12px" }}>{t.heading}</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{t.body}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            {t.homeCta}
          </Link>
          <Link href="/sample-report" className="btn btn-outline">
            {t.sampleCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
