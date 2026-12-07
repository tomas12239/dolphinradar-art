import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolsIndexView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const { tools: t, pageVisualAlts, meta } = await loadMessages(locale);
  return buildPageMetadata({
    path: "/tools",
    locale,
    title: t.indexTitle,
    description: t.indexDescription,
    visualAlt: pageVisualAlts["/tools"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function LocaleToolsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <ToolsIndexView locale={locale} messages={messages} />;
}
