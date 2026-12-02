export const SITE_CONFIG = {
  brandName: "DolphinRadar",
  siteTitle: "DolphinRadar: All-in-One Instagram Tracker and Analyzer",
  shortDescription:
    "Analyze public Instagram follows, likes, engagement patterns, and AI interest trends with DolphinRadar. Fast, anonymous, and built strictly for publicly available data.",
  siteUrl: process.env.SITE_URL || "https://www.dolphinradar.art",
  contactEmail: process.env.CONTACT_EMAIL || "support@dolphinradar.art",
  supportResponseSla: "within 1–2 business days",
  twitterHandle: "@dolphinradar_art",
  primaryKeyword: "Instagram Tracker",
  secondaryKeywords: [
    "Instagram Analyzer",
    "Instagram Activity Tracker",
    "Instagram Follow Activity",
    "Anonymous Instagram Story Viewer",
    "Instagram Insights",
  ],
  entityMode: "brand_only" as const,
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
