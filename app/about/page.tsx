import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About DolphinRadar",
  description:
    "Learn how DolphinRadar structures publicly available Instagram signals into clear analytics reports and free creator utilities.",
  alternates: {
    canonical: absoluteUrl("/about"),
  },
};

export default function AboutPage() {
  return (
    <div className="prose-wrap">
      <span className="badge">About Us</span>
      <h1>About {SITE_CONFIG.brandName}</h1>
      <p>
        {SITE_CONFIG.brandName} is an independent web platform focused on making publicly available
        Instagram insights readable, structured, and privacy-respecting for marketers, creators,
        and researchers.
      </p>

      <h2>What We Build</h2>
      <p>
        Manual profile checks are slow and easy to misread. We organize public follow patterns,
        engagement benchmarks, AI-grouped topic tags, and everyday creator utilities into one fast
        browser workspace.
      </p>

      <h2>Strict Public-Data Boundaries</h2>
      <ul>
        <li>We never ask for your personal Instagram password or session cookies.</li>
        <li>We do not access private accounts, close-friends lists, or direct messages.</li>
        <li>{SITE_CONFIG.brandName} is independent and is not affiliated with Instagram or Meta.</li>
      </ul>

      <h2>Contact</h2>
      <p>
        For product feedback, partnership inquiries, or profile opt-out requests, email{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} style={{ color: "var(--primary)", fontWeight: 600 }}>
          {SITE_CONFIG.contactEmail}
        </a>
        . We reply {SITE_CONFIG.supportResponseSla}.
      </p>

      <div style={{ marginTop: 28 }}>
        <Link href="/sample-report" className="btn btn-primary">
          Explore Interactive Sample Report →
        </Link>
      </div>
    </div>
  );
}
