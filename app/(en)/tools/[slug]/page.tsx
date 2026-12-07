import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolDetailView, type RichToolItem } from "@/components/views/ToolDetailView";
import { buildPageMetadata } from "@/lib/site-config";
import { loadMessages } from "@/i18n";

export async function generateStaticParams() {
  const { toolkitItems } = await loadMessages("en");
  return toolkitItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, messages] = await Promise.all([params, loadMessages("en")]);
  const tool = (messages.toolkitItems as unknown as RichToolItem[]).find((item) => item.slug === slug);
  if (!tool) return { title: messages.tools.notFoundTitle };
  const basePath = `/tools/${tool.slug}`;
  return buildPageMetadata({
    path: basePath,
    locale: "en",
    title: tool.metaTitle.replace(/\s*\|\s*DolphinRadar$/, ""),
    description: tool.metaDescription,
    visualAlt: (messages.pageVisualAlts as Record<string, string>)[basePath],
    titleTemplate: messages.meta.titleTemplate,
  });
}

export default async function EnToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, messages] = await Promise.all([params, loadMessages("en")]);
  const tool = (messages.toolkitItems as unknown as RichToolItem[]).find((item) => item.slug === slug);
  if (!tool) notFound();
  return <ToolDetailView locale="en" messages={messages} tool={tool} />;
}
