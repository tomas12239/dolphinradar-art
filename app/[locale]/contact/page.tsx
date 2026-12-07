import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactView } from "@/components/views/CorePagesView";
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
  return buildPageMetadata({
    path: "/contact",
    locale,
    title: legal.contact.pageTitle,
    description: legal.contact.pageDescription,
    visualAlt: pageVisualAlts["/contact"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function LocaleContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <ContactView messages={messages} />;
}
