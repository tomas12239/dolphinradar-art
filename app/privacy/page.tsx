import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";
import { LegalDocumentView } from "@/components/LegalDocumentView";

const { effectiveDate, privacy: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/privacy",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function PrivacyPage() {
  return (
    <LegalDocumentView
      path="/privacy"
      badge={t.badge}
      heading={t.heading}
      effectiveDate={effectiveDate}
      intro={t.intro}
      summaryPoints={t.summaryPoints}
      sections={t.sections}
    />
  );
}
