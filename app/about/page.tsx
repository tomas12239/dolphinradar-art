import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";
import { LegalDocumentView } from "@/components/LegalDocumentView";

const { about: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/about",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function AboutPage() {
  return (
    <LegalDocumentView
      path="/about"
      badge={t.badge}
      heading={t.heading}
      intro={t.intro}
      summaryPoints={t.summaryPoints}
      sections={t.sections}
      ctaLabel={t.cta}
      ctaHref="/sample-report"
    />
  );
}
