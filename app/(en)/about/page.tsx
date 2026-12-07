import type { Metadata } from "next";
import { LegalPageView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { legal, pageVisualAlts, meta } = await loadMessages("en");
  const t = legal.about;
  return buildPageMetadata({
    path: "/about",
    locale: "en",
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/about"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnPage() {
  const messages = await loadMessages("en");
  return <LegalPageView locale="en" messages={messages} kind="about" />;
}
