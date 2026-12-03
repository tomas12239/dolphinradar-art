import type { Metadata } from "next";
import { getMessages } from "@/i18n";

const m = getMessages("en");

export const SITE_CONFIG = {
  brandName: m.meta.brandName,
  siteTitle: m.meta.siteTitle,
  shortDescription: m.meta.shortDescription,
  siteUrl: process.env.SITE_URL || "https://www.dolphinradar.art",
  contactEmail: process.env.CONTACT_EMAIL || "support@dolphinradar.art",
  ogImagePath: "/og-dolphinradar.png",
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-B2YVKC3TJB",
  entityMode: "brand_only" as const,
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? `${base}/` : `${base}${cleanPath}`;
}

export function buildPageMetadata({
  path,
  title,
  description,
  isHome = false,
}: {
  path: string;
  title: string;
  description: string;
  isHome?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const ogImageUrl = absoluteUrl(SITE_CONFIG.ogImagePath);
  const fullTitle = isHome ? title : `${title} | ${SITE_CONFIG.brandName}`;

  return {
    title: isHome ? { default: title, template: m.meta.titleTemplate } : title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: url,
        "x-default": url,
      },
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_CONFIG.brandName,
      title: fullTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
  };
}
