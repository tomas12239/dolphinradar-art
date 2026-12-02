import type { Metadata } from "next";
import Link from "next/link";
import { SampleReportClient } from "@/components/SampleReportClient";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Interactive Instagram Analytics Sample Report",
  description:
    "Explore a complete DolphinRadar sample report featuring recent follows, unfollows, engagement cadence, AI Interest Cloud, and working CSV export.",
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
          <span className="section-kicker">Interactive Demo Dashboard</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            Instagram Activity Analytics Sample Report
          </h1>
          <p>
            Every profile below is an illustrative demo dataset showing how DolphinRadar organizes
            public follow activity, likes, AI topic modeling, and CSV exports.
          </p>
        </div>

        <SampleReportClient initialHandle={params.handle} />

        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/tools" className="btn btn-outline">
            Explore Free Instagram Toolkit →
          </Link>
        </div>
      </div>
    </section>
  );
}
