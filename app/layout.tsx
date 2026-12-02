import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GoogleTranslateDomGuard } from "@/components/google-translate-dom-guard";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const { meta } = getMessages("en");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: meta.siteTitle,
    template: meta.titleTemplate,
  },
  description: meta.shortDescription,
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    type: "website",
    url: absoluteUrl("/"),
    siteName: meta.brandName,
    title: meta.siteTitle,
    description: meta.shortDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: meta.siteTitle,
    description: meta.shortDescription,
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
        name: meta.siteTitle,
        url: absoluteUrl("/"),
        description: meta.shortDescription,
      },
      {
        "@type": "Organization",
        name: meta.brandName,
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
        <GoogleTranslateDomGuard />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
