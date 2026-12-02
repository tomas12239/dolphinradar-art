import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";
import { LegalDocumentView } from "@/components/LegalDocumentView";

const { effectiveDate, refund: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/refund-policy",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function RefundPolicyPage() {
  return (
    <LegalDocumentView
      path="/refund-policy"
      badge={t.badge}
      heading={t.heading}
      effectiveDate={effectiveDate}
      intro={t.intro}
      summaryPoints={t.summaryPoints}
      sections={t.sections}
    />
  );
}
