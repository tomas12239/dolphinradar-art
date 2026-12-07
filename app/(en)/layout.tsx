import type { Metadata } from "next";
import { LocaleShell } from "@/components/LocaleShell";
import { SITE_CONFIG, buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { meta, pageVisualAlts } = await loadMessages("en");
  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    ...buildPageMetadata({
      path: "/",
      locale: "en",
      title: meta.siteTitle,
      description: meta.shortDescription,
      isHome: true,
      visualAlt: pageVisualAlts["/"],
      titleTemplate: meta.titleTemplate,
    }),
  };
}

export default async function EnRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await loadMessages("en");
  return (
    <LocaleShell locale="en" messages={messages}>
      {children}
    </LocaleShell>
  );
}
