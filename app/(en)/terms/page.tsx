import type { Metadata } from "next";
import { LegalPageView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { legal, pageVisualAlts, meta } = await loadMessages("en");
  const t = legal.terms;
  return buildPageMetadata({
    path: "/terms",
    locale: "en",
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/terms"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnPage() {
  const messages = await loadMessages("en");
  return <LegalPageView locale="en" messages={messages} kind="terms" />;
}
