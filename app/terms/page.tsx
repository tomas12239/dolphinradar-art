import type { Metadata } from "next";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing your use of DolphinRadar's web analytics previews and Instagram Toolkit utilities.",
  alternates: {
    canonical: absoluteUrl("/terms"),
  },
};

export default function TermsPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">Legal</span>
      <h1>Terms of Use</h1>
      <p>Effective Date: December 2, 2026</p>
      <p>
        By accessing {SITE_CONFIG.siteUrl}, you agree to these Terms of Use. If you do not agree,
        please do not use the service.
      </p>

      <h2>1. Permitted Use</h2>
      <p>
        {SITE_CONFIG.brandName} provides informational analytics previews and browser-based social
        media utilities. You agree to use the service lawfully and never to harass, stalk, or
        attempt to bypass any third-party platform&apos;s privacy controls.
      </p>

      <h2>2. Independence Disclaimer</h2>
      <p>
        {SITE_CONFIG.brandName} is an independent product and is not affiliated with, sponsored by,
        or endorsed by Instagram or Meta Platforms, Inc.
      </p>

      <h2>3. Illustrative Sample Data &amp; Availability</h2>
      <p>
        Sample reports displayed on the site use illustrative demo data to demonstrate layout and
        reporting capabilities. Service features and availability may change without prior notice.
      </p>

      <h2>4. Contact</h2>
      <p>
        Questions about these terms can be sent to{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>
        .
      </p>
    </div>
  );
}
