import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: SITE_CONFIG.siteTitle,
    template: "%s | DolphinRadar",
  },
  description: SITE_CONFIG.shortDescription,
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    type: "website",
    url: absoluteUrl("/"),
    siteName: SITE_CONFIG.brandName,
    title: SITE_CONFIG.siteTitle,
    description: SITE_CONFIG.shortDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.siteTitle,
    description: SITE_CONFIG.shortDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_CONFIG.siteTitle,
        url: absoluteUrl("/"),
        description: SITE_CONFIG.shortDescription,
      },
      {
        "@type": "Organization",
        name: SITE_CONFIG.brandName,
        url: absoluteUrl("/"),
        email: SITE_CONFIG.contactEmail,
      },
    ],
  };

  return (
    <html lang="en" className={inter.className}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
