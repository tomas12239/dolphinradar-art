import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaySuccessView } from "@/components/views/CorePagesView";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};
  const { ui } = await loadMessages(locale);
  return {
    title: { absolute: ui.paySuccess.pageTitle },
    description: ui.paySuccess.pageDescription,
    robots: { index: false, follow: false },
  };
}

export default async function LocalePaySuccessPage({
  params,
}: {
  params: Promise<{ locale: string; orderNo: string }>;
}) {
  const { locale, orderNo } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <PaySuccessView locale={locale} messages={messages} orderNo={orderNo} />;
}
