import type { Metadata } from "next";
import Link from "next/link";
import { PageVisualBanner } from "@/components/PageVisualBanner";
import { buildPageMetadata } from "@/lib/site-config";
import { getMessages } from "@/i18n";

const { tools: t, toolkitItems } = getMessages("en");

export const metadata: Metadata = buildPageMetadata({
  path: "/tools",
  title: t.indexTitle,
  description: t.indexDescription,
});

export default function ToolsIndexPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">{t.indexKicker}</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800 }}>
            {t.indexHeading}
          </h1>
          <p>{t.indexSubtitle}</p>
        </div>

        <PageVisualBanner path="/tools" compact />

        <div className="grid-3">
          {toolkitItems.map((tool) => (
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
                  {t.launchCta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
