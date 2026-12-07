import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolDetailView, type RichToolItem } from "@/components/views/ToolDetailView";
import { buildPageMetadata } from "@/lib/site-config";
import { NON_DEFAULT_LOCALES, isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateStaticParams() {
  const { toolkitItems } = await loadMessages("en");
  const list: { locale: string; slug: string }[] = [];
  for (const locale of NON_DEFAULT_LOCALES) {
    for (const item of toolkitItems) {
      list.push({ locale, slug: item.slug });
    }
  }
  return list;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const messages = await loadMessages(locale);
  const tool = (messages.toolkitItems as unknown as RichToolItem[]).find((item) => item.slug === slug);
  if (!tool) return { title: messages.tools.notFoundTitle };
  const basePath = `/tools/${tool.slug}`;
  return buildPageMetadata({
    path: basePath,
    locale,
    title: tool.metaTitle.replace(/\s*\|\s*DolphinRadar$/, ""),
    description: tool.metaDescription,
    visualAlt: (messages.pageVisualAlts as Record<string, string>)[basePath],
    titleTemplate: messages.meta.titleTemplate,
  });
}

export default async function LocaleToolDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  const tool = (messages.toolkitItems as unknown as RichToolItem[]).find((item) => item.slug === slug);
  if (!tool) notFound();
  return <ToolDetailView locale={locale} messages={messages} tool={tool} />;
}
