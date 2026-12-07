import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const { legal, pageVisualAlts, meta } = await loadMessages(locale);
  const t = legal.refund;
  return buildPageMetadata({
    path: "/refund-policy",
    locale,
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/refund-policy"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function LocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <LegalPageView locale={locale} messages={messages} kind="refund" />;
}
