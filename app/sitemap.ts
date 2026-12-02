import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const { toolkitItems } = getMessages("en");
  const now = new Date();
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

  return [
    ...staticPaths.map((p) => ({
      url: absoluteUrl(p),
      lastModified: now,
      changeFrequency: p === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: p === "/" ? 1 : p === "/sample-report" || p === "/tools" ? 0.9 : 0.7,
    })),
    ...toolkitItems.map((tool) => ({
      url: absoluteUrl(`/tools/${tool.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];
}
