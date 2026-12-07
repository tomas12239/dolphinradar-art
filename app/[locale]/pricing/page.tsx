import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PricingView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const { pricing: t, pageVisualAlts, meta } = await loadMessages(locale);
  return buildPageMetadata({
    path: "/pricing",
    locale,
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/pricing"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function LocalePricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <PricingView locale={locale} messages={messages} />;
}
