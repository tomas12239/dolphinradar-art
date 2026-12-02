import { getMessages } from "@/i18n";

const m = getMessages("en");

export const SITE_CONFIG = {
  brandName: m.meta.brandName,
  siteTitle: m.meta.siteTitle,
  shortDescription: m.meta.shortDescription,
  siteUrl: process.env.SITE_URL || "https://www.dolphinradar.art",
  contactEmail: process.env.CONTACT_EMAIL || "support@dolphinradar.art",
  entityMode: "brand_only" as const,
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
