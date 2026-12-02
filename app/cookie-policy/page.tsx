import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";
import { LegalDocumentView } from "@/components/LegalDocumentView";

const { effectiveDate, cookie: t } = getMessages("en").legal;

export const metadata: Metadata = buildPageMetadata({
  path: "/cookie-policy",
  title: t.pageTitle,
  description: t.pageDescription,
});

export default function CookiePolicyPage() {
  return (
    <LegalDocumentView
      path="/cookie-policy"
      badge={t.badge}
      heading={t.heading}
      effectiveDate={effectiveDate}
      intro={t.intro}
      summaryPoints={t.summaryPoints}
      sections={t.sections}
    />
  );
}
