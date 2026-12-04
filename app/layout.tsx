import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GoogleOneTap } from "@/components/GoogleOneTap";
import { GoogleTranslateDomGuard } from "@/components/google-translate-dom-guard";
import { SITE_CONFIG, absoluteUrl, buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const { meta } = getMessages("en");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  ...buildPageMetadata({
    path: "/",
    title: meta.siteTitle,
    description: meta.shortDescription,
    isHome: true,
  }),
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
        {SITE_CONFIG.gaMeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${SITE_CONFIG.gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${SITE_CONFIG.gaMeasurementId}');`}
            </Script>
          </>
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <GoogleTranslateDomGuard />
        <GoogleOneTap />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
