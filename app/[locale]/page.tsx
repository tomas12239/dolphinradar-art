import { notFound } from "next/navigation";
import { HomeView } from "@/components/views/HomeView";
import { isNonDefaultLocale, loadMessages } from "@/i18n";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return <HomeView locale={locale} messages={messages} />;
}
