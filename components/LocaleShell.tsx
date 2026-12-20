import React from "react";
import { Inter } from "next/font/google";
import Script from "next/script";
import "@/app/globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GoogleOneTap } from "@/components/GoogleOneTap";
import { GoogleTranslateDomGuard } from "@/components/google-translate-dom-guard";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { getLocaleDir, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export function LocaleShell({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}) {
  const { meta, header, footer, toolkitItems, ui } = messages;
  const dir = getLocaleDir(locale);
  const homeUrl = absoluteUrl(localizePath("/", locale));

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: meta.siteTitle,
        url: homeUrl,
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

  const footerToolkitLinks = toolkitItems.map((tool) => ({
    slug: tool.slug,
    shortTitle: tool.shortTitle,
  }));

  return (
    <html lang={locale} dir={dir} className={inter.className}>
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
        {SITE_CONFIG.clarityProjectId ? (
          <Script id="ms-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${SITE_CONFIG.clarityProjectId}");`}
          </Script>
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <GoogleTranslateDomGuard />
        <GoogleOneTap />
        <SiteHeader
          locale={locale}
          header={header}
          authLabels={ui.auth}
          toolkitLinks={footerToolkitLinks}
          switchLanguageAria={ui.switchLanguageAria}
        />
        <main>{children}</main>
        <SiteFooter
          locale={locale}
          footer={footer}
          homeAria={header.homeAria}
          toolkitLinks={footerToolkitLinks}
          switchLanguageAria={ui.switchLanguageAria}
        />
      </body>
    </html>
  );
}
