import type { Metadata } from "next";
import Link from "next/link";
import { TOOLKIT_ITEMS } from "@/lib/sample-data";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Instagram Toolkit — Free Calculators, Trackers & Viewers",
  description:
    "Browse DolphinRadar's Instagram Toolkit: anonymous public story viewer, recent follower tracker, unfollower tracker, engagement calculator, hashtag generator, and shadowban checker.",
  alternates: {
    canonical: absoluteUrl("/tools"),
  },
};

export default function ToolsIndexPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">Instagram Toolkit</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            All-in-One Instagram Utilities
          </h1>
          <p>
            Fast, browser-based Instagram tools built for creators, brand marketers, and
            researchers. No Instagram login required.
          </p>
        </div>

        <div className="grid-3">
          {TOOLKIT_ITEMS.map((tool) => (
            <article
              key={tool.slug}
              className="card"
              style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}
            >
              <div>
                <span className="badge">{tool.badge}</span>
                <h2>{tool.name}</h2>
                <p>{tool.description}</p>
              </div>
              <div>
                <Link href={`/tools/${tool.slug}`} className="btn btn-primary btn-sm">
                  Launch Tool →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
