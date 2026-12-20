import type { Metadata } from "next";
import { WorkspaceClient } from "@/components/WorkspaceClient";
import { DEFAULT_LOCALE, isNonDefaultLocale, type Locale } from "@/i18n";

export const metadata: Metadata = {
  title: "Tracking Workspace",
  robots: { index: false, follow: false },
};

export default async function LocaleWorkspacePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isNonDefaultLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">DOLPHINRADAR WORKSPACE</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 800 }}>
            Instagram Tracking Workspace
          </h1>
          <p>
            Track public Instagram profiles over time, run live deep scans with your credits, and unlock full activity
            reports.
          </p>
        </div>
        <WorkspaceClient locale={locale} />
      </div>
    </section>
  );
}
