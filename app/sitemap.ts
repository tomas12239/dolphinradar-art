import type { MetadataRoute } from "next";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/site-config";
import { LOCALES, loadMessages, localizePath } from "@/i18n";

const LAST_MODIFIED = new Date("2026-12-07T00:00:00.000Z");
const NEW_TOOL_LAST_MODIFIED = new Date("2026-12-09T00:00:00.000Z");
const NEW_TOOL_PATHS = new Set([
  "/tools/instagram-highlight-viewer",
  "/tools/instagram-fake-follower-checker",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { toolkitItems } = await loadMessages("en");
  const staticPaths = [
    "/",
    "/sample-report",
    "/tools",
    "/pricing",
    "/faq",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/cookie-policy",
  ];

  const allBasePaths = [
    ...staticPaths.map((path) => ({
      path,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/sample-report" || path === "/tools" ? 0.9 : 0.7,
    })),
    ...toolkitItems.map((tool) => ({
      path: `/tools/${tool.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];

  const entries: MetadataRoute.Sitemap = [];
  for (const item of allBasePaths) {
    const languages = buildLanguageAlternates(item.path);
    for (const locale of LOCALES) {
      entries.push({
        url: absoluteUrl(localizePath(item.path, locale)),
        lastModified: NEW_TOOL_PATHS.has(item.path) ? NEW_TOOL_LAST_MODIFIED : LAST_MODIFIED,
        changeFrequency: item.changeFrequency,
        priority: locale === "en" ? item.priority : Number(Math.max(0.5, item.priority - 0.05).toFixed(2)),
        alternates: { languages },
      });
    }
  }

  return entries;
}
