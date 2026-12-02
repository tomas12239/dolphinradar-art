import type { Metadata } from "next";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Clear refund and cancellation policy for DolphinRadar subscriptions and digital analytics services.",
  alternates: {
    canonical: absoluteUrl("/refund-policy"),
  },
};

export default function RefundPolicyPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">Legal</span>
      <h1>Refund Policy</h1>
      <p>Effective Date: December 2, 2026</p>
      <p>
        We aim to keep billing straightforward and transparent. Paid checkout is only enabled after
        live payment processing is activated on {SITE_CONFIG.siteUrl}.
      </p>

      <h2>1. Cancellation</h2>
      <p>
        Once paid plans are active, you may cancel recurring billing at any time before your next
        renewal date to prevent future charges.
      </p>

      <h2>2. Refund Requests</h2>
      <p>
        If you experience a duplicate charge, technical failure that prevented service delivery, or
        a billing discrepancy, email{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>{" "}
        within 7 days of the transaction with your order reference. Eligible refunds are processed
        back to the original payment method.
      </p>
    </div>
  );
}
