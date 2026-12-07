import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SampleReportView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const { sampleReport: t, pageVisualAlts, meta } = await loadMessages(locale);
  return buildPageMetadata({
    path: "/sample-report",
    locale,
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/sample-report"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function LocaleSampleReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ handle?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <SampleReportView locale={locale} messages={messages} initialHandle={sp.handle} />;
}
