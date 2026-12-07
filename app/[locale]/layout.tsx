import type { Metadata } from "next";
import { LocaleShell } from "@/components/LocaleShell";
import { SITE_CONFIG, buildPageMetadata } from "@/lib/site-config";
import {
  DEFAULT_LOCALE,
  NON_DEFAULT_LOCALES,
  isNonDefaultLocale,
  loadMessages,
  type Locale,
} from "@/i18n";

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isNonDefaultLocale(raw) ? raw : DEFAULT_LOCALE;
  const { meta, pageVisualAlts } = await loadMessages(locale);
  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    ...buildPageMetadata({
      path: "/",
      locale,
      title: meta.siteTitle,
      description: meta.shortDescription,
      isHome: true,
      visualAlt: pageVisualAlts["/"],
      titleTemplate: meta.titleTemplate,
    }),
  };
}

export default async function LocaleRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: raw } = await params;
  const locale: Locale = isNonDefaultLocale(raw) ? raw : DEFAULT_LOCALE;
  const messages = await loadMessages(locale);
  return (
    <LocaleShell locale={locale} messages={messages}>
      {children}
    </LocaleShell>
  );
}
