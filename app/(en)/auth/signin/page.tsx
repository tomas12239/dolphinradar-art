import type { Metadata } from "next";
import { SignInView } from "@/components/views/CorePagesView";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { ui } = await loadMessages("en");
  return {
    title: { absolute: ui.auth.pageTitle },
    description: ui.auth.pageDescription,
    robots: { index: false, follow: false },
  };
}

export default async function EnSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const [params, messages] = await Promise.all([searchParams, loadMessages("en")]);
  return (
    <SignInView
      locale="en"
      messages={messages}
      callbackUrl={params.callbackUrl}
      error={params.error}
    />
  );
}
