import type { MetadataRoute } from "next";
import { TOOLKIT_ITEMS } from "@/lib/sample-data";
import { absoluteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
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
    ...TOOLKIT_ITEMS.map((tool) => ({
      url: absoluteUrl(`/tools/${tool.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];
}
