import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignInView } from "@/components/views/CorePagesView";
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
    title: { absolute: ui.auth.pageTitle },
    description: ui.auth.pageDescription,
    robots: { index: false, follow: false },
  };
}

export default async function LocaleSignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  if (!isNonDefaultLocale(locale)) notFound();
  const messages = await loadMessages(locale);
  return (
    <SignInView
      locale={locale}
      messages={messages}
      callbackUrl={sp.callbackUrl}
      error={sp.error}
    />
  );
}
