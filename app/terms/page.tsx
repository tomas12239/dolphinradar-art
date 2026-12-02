import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";
import { LegalDocumentView } from "@/components/LegalDocumentView";

const { effectiveDate, terms: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/terms",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function TermsPage() {
  return (
    <LegalDocumentView
      path="/terms"
      badge={t.badge}
      heading={t.heading}
      effectiveDate={effectiveDate}
      intro={t.intro}
      summaryPoints={t.summaryPoints}
      sections={t.sections}
    />
  );
}
