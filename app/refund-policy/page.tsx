import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { effectiveDate, refund: t } = getMessages("en").legal;

export const metadata: Metadata = {
  title: t.pageTitle,
  description: t.pageDescription,
  alternates: { canonical: absoluteUrl("/refund-policy") },
};

export default function RefundPolicyPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">{t.badge}</span>
      <h1>{t.heading}</h1>
      <p>{effectiveDate}</p>
      <p>{t.intro}</p>
      {t.sections.map((sec) => (
        <div key={sec.title}>
          <h2>{sec.title}</h2>
          <p>{sec.body}</p>
        </div>
      ))}
    </div>
  );
}
