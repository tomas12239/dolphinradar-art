import type { Metadata } from "next";
import { PricingView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { pricing: t, pageVisualAlts, meta } = await loadMessages("en");
  return buildPageMetadata({
    path: "/pricing",
    locale: "en",
    title: t.pageTitle,
    description: t.pageDescription,
    visualAlt: pageVisualAlts["/pricing"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnPricingPage() {
  const messages = await loadMessages("en");
  return <PricingView locale="en" messages={messages} />;
}
