import type { Metadata } from "next";
import { ToolsIndexView } from "@/components/views/CorePagesView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { tools: t, pageVisualAlts, meta } = await loadMessages("en");
  return buildPageMetadata({
    path: "/tools",
    locale: "en",
    title: t.indexTitle,
    description: t.indexDescription,
    visualAlt: pageVisualAlts["/tools"],
    titleTemplate: meta.titleTemplate,
  });
}

export default async function EnToolsIndexPage() {
  const messages = await loadMessages("en");
  return <ToolsIndexView locale="en" messages={messages} />;
}
