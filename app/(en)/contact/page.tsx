import type { Metadata } from "next";
import { ContactView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { legal, pageVisualAlts, meta } = await loadMessages("en");
  return buildPageMetadata({
    path: "/contact",
    locale: "en",
    title: legal.contact.pageTitle,
    description: legal.contact.pageDescription,
    visualAlt: pageVisualAlts["/contact"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnContactPage() {
  const messages = await loadMessages("en");
  return <ContactView messages={messages} />;
}
