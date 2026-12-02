import type { Metadata } from "next";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How DolphinRadar handles visitor data, public-profile queries, cookies, and privacy requests.",
  alternates: {
    canonical: absoluteUrl("/privacy"),
  },
};

export default function PrivacyPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">Legal</span>
      <h1>Privacy Policy</h1>
      <p>Effective Date: December 2, 2026</p>
      <p>
        {SITE_CONFIG.brandName} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) respects
        your privacy. This policy explains what information is collected when you visit{" "}
        {SITE_CONFIG.siteUrl} and how it is used.
      </p>

      <h2>1. Information We Do Not Collect</h2>
      <p>
        We never request or store your personal Instagram login credentials, passwords, or private
        direct messages. Our tools are strictly limited to publicly accessible information and
        illustrative sample datasets.
      </p>

      <h2>2. Basic Technical &amp; Support Data</h2>
      <p>
        When you browse our site, standard server logs (such as IP address, browser type, and
        requested path) may be processed by our hosting provider to maintain reliability and prevent
        abuse. If you email {SITE_CONFIG.contactEmail}, we use your message solely to respond to
        your request.
      </p>

      <h2>3. Cookies &amp; Local Preferences</h2>
      <p>
        Essential browser storage may be used to remember interface selections (such as selected
        sample tabs). See our Cookie Policy for details.
      </p>

      <h2>4. Your Rights &amp; Contact</h2>
      <p>
        To request access, correction, or deletion of any personal communication you have sent us,
        contact{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)" }}>
          {SITE_CONFIG.contactEmail}
        </a>
        .
      </p>
    </div>
  );
}
