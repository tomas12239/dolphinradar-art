import type { Metadata } from "next";
import { SampleReportView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { sampleReport: t, pageVisualAlts, meta } = await loadMessages("en");
  return buildPageMetadata({
    path: "/sample-report",
    locale: "en",
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/sample-report"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnSampleReportPage({
  searchParams,
}: {
  searchParams: Promise<{ handle?: string }>;
}) {
  const [params, messages] = await Promise.all([searchParams, loadMessages("en")]);
  return <SampleReportView locale="en" messages={messages} initialHandle={params.handle} />;
}
