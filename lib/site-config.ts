import type { Metadata } from "next";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  localizePath,
  type Locale,
} from "@/i18n/config";

export interface PageVisualAsset {
  src: string;
  alt: string;
}

export const PAGE_VISUALS: Record<string, PageVisualAsset> = {
  "/": {
    src: "/images/pages/home-overview.jpg",
    alt: "DolphinRadar public Instagram activity intelligence dashboard overview showing weekly radar pulse and engagement metrics without login",
  },
  "/sample-report": {
    src: "/images/pages/sample-report.jpg",
    alt: "Interactive DolphinRadar weekly Instagram sample activity report displaying a 7-day activity heatmap matrix and interest cluster breakdown",
  },
  "/tools": {
    src: "/images/pages/tools-hub.jpg",
    alt: "Overview of all 10 free DolphinRadar browser-based Instagram analytics and anonymous viewing utilities",
  },
  "/pricing": {
    src: "/images/pages/pricing-plans.jpg",
    alt: "DolphinRadar transparent Starter, Pro Analytics, and Agency pricing tiers comparison visual",
  },
  "/faq": {
    src: "/images/pages/faq-help.jpg",
    alt: "DolphinRadar Help Center overview illustrating key answers on zero-login tracking, privacy boundaries, and opt-out requests",
  },
  "/about": {
    src: "/images/pages/about-mission.jpg",
    alt: "DolphinRadar independent public-data research architecture and transparent analytics methodology pillars",
  },
  "/contact": {
    src: "/images/pages/contact-support.jpg",
    alt: "DolphinRadar direct email support desk and public profile opt-out queue overview",
  },
  "/privacy": {
    src: "/images/pages/privacy-shield.jpg",
    alt: "DolphinRadar privacy-first zero-password security shield aligned with GDPR and CCPA data handling principles",
  },
  "/terms": {
    src: "/images/pages/terms-governance.jpg",
    alt: "DolphinRadar Terms of Service summary highlighting independent platform status and responsible public research boundaries",
  },
  "/refund-policy": {
    src: "/images/pages/refund-guarantee.jpg",
    alt: "DolphinRadar transparent 4-step refund request, verification, confirmation, and return-to-method timeline",
  },
  "/cookie-policy": {
    src: "/images/pages/cookie-controls.jpg",
    alt: "DolphinRadar minimal cookie preferences showing essential session controls, aggregate analytics, and zero third-party ad pixels",
  },
  "/tools/anonymous-instagram-story-viewer": {
    src: "/images/pages/tool-story-viewer.jpg",
    alt: "DolphinRadar Anonymous Instagram Story Viewer showing incognito HD story frame preview without login",
  },
  "/tools/instagram-recent-follower-tracker": {
    src: "/images/pages/tool-follower-tracker.jpg",
    alt: "DolphinRadar Instagram Recent Follower Tracker illustrating 7-day chronological public follower growth velocity",
  },
  "/tools/instagram-unfollowers-tracker": {
    src: "/images/pages/tool-unfollowers-tracker.jpg",
    alt: "DolphinRadar Instagram Unfollowers Tracker showing snapshot retention versus churn delta trend lines",
  },
  "/tools/instagram-engagement-calculator": {
    src: "/images/pages/tool-engagement-calculator.jpg",
    alt: "DolphinRadar Instagram Engagement Rate Calculator benchmark dial showing average likes and comments per post",
  },
  "/tools/instagram-hashtag-generator": {
    src: "/images/pages/tool-hashtag-generator.jpg",
    alt: "DolphinRadar Free Instagram Hashtag Generator illustrating balanced Core, Niche, and Discovery hashtag clusters",
  },
  "/tools/instagram-shadowban-checker": {
    src: "/images/pages/tool-shadowban-checker.jpg",
    alt: "DolphinRadar Instagram Shadowban Checker diagnostic radar scanning hashtag discovery, search indexing, and reach signals",
  },
  "/tools/instagram-likes-viewer": {
    src: "/images/pages/tool-likes-viewer.jpg",
    alt: "DolphinRadar Instagram Likes Viewer showcasing top-liked public carousel, reel, and photo post resonance cards",
  },
  "/tools/instagram-following-viewer": {
    src: "/images/pages/tool-following-viewer.jpg",
    alt: "DolphinRadar Instagram Following Viewer network graph mapping public following circles across creator niches",
  },
  "/tools/instagram-comment-viewer": {
    src: "/images/pages/tool-comment-viewer.jpg",
    alt: "DolphinRadar Instagram Comment Viewer showing structured public comment threads and audience sentiment mix",
  },
  "/tools/instagram-profile-viewer": {
    src: "/images/pages/tool-profile-viewer.jpg",
    alt: "DolphinRadar Anonymous Instagram Profile Viewer previewing a public creator bio, follower stats, and photo grid without login",
  },
  "/tools/instagram-highlight-viewer": {
    src: "/images/pages/tool-highlight-viewer.webp",
    alt: "DolphinRadar Instagram Highlight Viewer showing pinned public Story Highlight albums and archived slide preview without login",
  },
  "/tools/instagram-fake-follower-checker": {
    src: "/images/pages/tool-fake-follower-checker.webp",
    alt: "DolphinRadar Instagram Fake Follower Checker displaying public audience authenticity metrics and 14-day follower velocity anomaly chart",
  },
  "/tools/last30days-social-search": {
    src: "/images/pages/tool-last30days-social-search.webp",
    alt: "DolphinRadar Last30days Social Search dashboard showing rolling 30-day cross-platform trend signals, Instagram follower velocity, and topic intelligence without login",
  },
};

export function getPageVisual(
  path: string,
  localizedAlts?: Record<string, string>,
): PageVisualAsset {
  const clean = path === "/" ? "/" : path.replace(/\/+$/, "");
  const base = PAGE_VISUALS[clean] || PAGE_VISUALS["/"];
  const alt = localizedAlts?.[clean] || base.alt;
  return { src: base.src, alt };
}

export const SITE_CONFIG = {
  brandName: "DolphinRadar",
  siteTitle: "DolphinRadar — Instagram Activity Tracker & Analytics Tool",
  shortDescription:
    "Explore public Instagram activity, follower trends, engagement insights, and CSV sample reports with DolphinRadar. No Instagram login required.",
  siteUrl: process.env.SITE_URL || "https://www.dolphinradar.art",
  contactEmail: process.env.CONTACT_EMAIL || "support@dolphinradar.art",
  ogImagePath: "/images/pages/home-overview.jpg",
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-B2YVKC3TJB",
  clarityProjectId: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "zvxmbmimt0",
  entityMode: "brand_only" as const,
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? `${base}/` : `${base}${cleanPath}`;
}

export function buildLanguageAlternates(basePath: string): Record<string, string> {
  const cleanBase = basePath === "/" ? "/" : basePath.replace(/\/+$/, "");
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteUrl(localizePath(cleanBase, loc));
  }
  languages["x-default"] = absoluteUrl(cleanBase);
  return languages;
}

export function buildPageMetadata({
  path,
  locale = DEFAULT_LOCALE,
  title,
  description,
  isHome = false,
  ogImagePath,
  visualAlt,
  titleTemplate = "%s | DolphinRadar",
}: {
  path: string;
  locale?: Locale;
  title: string;
  description: string;
  isHome?: boolean;
  ogImagePath?: string;
  visualAlt?: string;
  titleTemplate?: string;
}): Metadata {
  const cleanBase = path === "/" ? "/" : path.replace(/\/+$/, "");
  const localizedRoute = localizePath(cleanBase, locale);
  const url = absoluteUrl(localizedRoute);
  const visual = getPageVisual(cleanBase);
  const ogImageUrl = absoluteUrl(ogImagePath || visual.src);
  const fullTitle = isHome ? title : `${title} | ${SITE_CONFIG.brandName}`;
  const ogLocale = LOCALE_META[locale]?.ogLocale || "en_US";

  return {
    title: isHome ? { default: title, template: titleTemplate } : title,
    description,
    alternates: {
      canonical: url,
      languages: buildLanguageAlternates(cleanBase),
    },
    openGraph: {
      type: "website",
      locale: ogLocale,
      url,
      siteName: SITE_CONFIG.brandName,
      title: fullTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: visualAlt || visual.alt || fullTitle,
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
