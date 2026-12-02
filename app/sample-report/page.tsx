import type { Metadata } from "next";
import Link from "next/link";
import { SampleReportClient } from "@/components/SampleReportClient";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { sampleReport: t } = getMessages("en");

export const metadata: Metadata = {
  title: t.pageTitle,
  description: t.pageDescription,
  alternates: {
    canonical: absoluteUrl("/sample-report"),
  },
};

export default async function SampleReportPage({
  searchParams,
}: {
  searchParams: Promise<{ handle?: string }>;
}) {
  const params = await searchParams;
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

        <SampleReportClient initialHandle={params.handle} />

        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/tools" className="btn btn-outline">
            {t.bottomCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
