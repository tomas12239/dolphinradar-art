import type { Metadata } from "next";
import { FaqView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { faq: t, pageVisualAlts, meta } = await loadMessages("en");
  return buildPageMetadata({
    path: "/faq",
    locale: "en",
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/faq"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnFaqPage() {
  const messages = await loadMessages("en");
  return <FaqView locale="en" messages={messages} />;
}
