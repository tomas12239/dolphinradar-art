import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { loadMessages } from "@/i18n";
import { getPlanDisplayPricing } from "@/lib/payment-catalog";

export async function GET() {
  const { home, useCases, advantages, toolkitItems, pricingPlans, faqs } = await loadMessages("en");

  const lines: string[] = [
    `# ${SITE_CONFIG.brandName}: Full Product, Methodology, and Website Overview`,
    "",
    `> ${SITE_CONFIG.brandName} is an independent, browser-based Instagram Activity Tracker and Public Profile Analyzer hosted at ${absoluteUrl("/")}. It turns observable public Instagram signals into structured follower timelines, engagement analytics, AI topic clusters, and downloadable CSV reports—without asking for an Instagram password, Chrome extension, or mobile APK.`,
    "",
    `Canonical website: ${absoluteUrl("/")}`,
    `Short LLM index: ${absoluteUrl("/llms.txt")}`,
    `XML Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    `Robots rules: ${absoluteUrl("/robots.txt")}`,
    `Support & privacy contact: ${SITE_CONFIG.contactEmail} (typical reply within 1–2 business days)`,
    "",
    "This document expands the public DolphinRadar pages into a complete plain-text reference for AI assistants and researchers. If any detail here conflicts with the live HTML pages, rely on the live HTML pages.",
    "",
    "---",
    "",
    "## Which page answers my question?",
    "",
    `- **Where can I inspect a sample report and test CSV export?** Open [Sample Report](${absoluteUrl("/sample-report")}) or the homepage [Interactive Sample Report](${absoluteUrl("/#preview")}).`,
    `- **How do I calculate Instagram engagement rate?** Use the [Free Instagram Engagement Rate Calculator](${absoluteUrl("/tools/instagram-engagement-calculator")}) with the follower-based formula \`(Avg Likes + Avg Comments) / Followers × 100\`.`,
    `- **How do I generate niche hashtags for Reels or small businesses?** Use the [Free Instagram Hashtag Generator](${absoluteUrl("/tools/instagram-hashtag-generator")}).`,
    `- **How do I troubleshoot a sudden Instagram reach drop?** Use the [Free Instagram Shadowban & Reach Checker](${absoluteUrl("/tools/instagram-shadowban-checker")}) together with official Instagram Account Status.`,
    `- **What plans and account limits are available?** Check [Pricing & Plans](${absoluteUrl("/pricing")}) for free browser tools and Starter, Pro Growth, and Agency plans.`,
    `- **What are DolphinRadar's privacy, legal, and refund boundaries?** Read [Privacy Policy](${absoluteUrl("/privacy")}), [Terms of Use](${absoluteUrl("/terms")}), [Refund Policy](${absoluteUrl("/refund-policy")}), and [Cookie Policy](${absoluteUrl("/cookie-policy")}).`,
    "",
    "## Reading an Instagram activity report responsibly",
    "",
    "Keep four methodological rules together whenever interpreting public Instagram analytics:",
    "",
    "1. **Observation time vs. event time:** Snapshot-based follower, unfollower, and following trackers record when a change was detected between two comparable observations—not necessarily the exact minute someone tapped Follow or Unfollow.",
    "2. **Denominator consistency:** Follower-based engagement rate `(Avg Likes + Avg Comments) / Followers × 100` measures a different quantity than reach-based or view-based engagement rate. Never mix denominators when comparing creators.",
    "3. **Demo vs. live labeling:** Interactive sample reports on DolphinRadar use clearly labeled illustrative demo profiles (`@wanderlust.maya`, `@studio.kairo`, `@techcraft.lab`) to show dashboard structure and CSV export formatting. Do not cite sample figures as live Instagram data.",
    "4. **Public-only boundaries:** Public analytics tools cannot access private Instagram accounts, Close Friends Stories, direct messages (DMs), hidden like counts, or private Instagram Insights. A missing entry in an unfollower comparison can also result from account deletion, deactivation, or a username change.",
    "",
    "---",
    "",
    "## 1. Who DolphinRadar is for",
    "",
    ...home.whoSection.audiences.map((aud) => `- **${aud.title}:** ${aud.description}`),
    "",
    `Primary overview: [DolphinRadar Homepage](${absoluteUrl("/")}) and [About DolphinRadar](${absoluteUrl("/about")}).`,
    "",
    "## 2. The public Instagram analytics workflow",
    "",
    ...home.howToSection.steps.map((s) => `### ${s.badge}: ${s.title}\n\n${s.description}\n`),
    "## 3. Core analytics capabilities & advantages",
    "",
    "### What you can analyze",
    "",
    ...useCases.map((u) => `- **${u.title}:** ${u.description}`),
    "",
    "### Why browser-based public analytics matters",
    "",
    ...advantages.map((a) => `- **${a.title}:** ${a.description}`),
    "",
    `## 4. All ${toolkitItems.length} Dedicated Instagram Toolkit Utilities`,
    "",
    ...toolkitItems.map(
      (tool, idx) =>
        `### ${idx + 1}. ${tool.name}\n- URL: ${absoluteUrl(`/tools/${tool.slug}`)}\n- Category: ${tool.badge}\n- Overview: ${tool.description}\n`
    ),
    "## 5. Data coverage, accuracy, and privacy boundaries",
    "",
    ...home.dataCoverageSection.cards.map((c) => `- **${c.title} (${c.badge}):** ${c.body}`),
    "",
    "## 6. Frequently asked questions (20 Questions)",
    "",
    ...faqs.map((f, i) => `### ${i + 1}. ${f.q}\n\n${f.a}\n`),
    "## 7. Pricing, plans, and policies",
    "",
    `Core browser utilities and interactive sample reports on ${absoluteUrl("/")} are free to use with no Instagram login. Subscription plans listed on [Pricing & Plans](${absoluteUrl("/pricing")}) are:`,
    "",
    `- **Instant Report Pass** ($2.49 one-time, 100 credits): Unlock up to 20 full 12-module Instagram profile reports, Reels leaderboards, 7-platform handle radar, CSV/JSON exports & tracked watchlists with no recurring subscription.`,
    ...pricingPlans.map((plan) => {
      const livePricing = getPlanDisplayPricing(plan.id || plan.name);
      const annualLabel = livePricing ? livePricing.annualMonthlyDisplay : plan.annualPrice;
      const annualTotal = livePricing ? `, ${livePricing.annualTotalDisplay}/yr` : "";
      const monthlyLabel = livePricing ? livePricing.monthlyDisplay : plan.monthlyPrice;
      return `- **${plan.name}** (${annualLabel}/mo billed annually${annualTotal} or ${monthlyLabel}/mo monthly): ${plan.tagline}. Included: ${plan.features.join("; ")}.`;
    }),
    "",
    `First-time purchases carry a 14-day refund request window under the [Refund Policy](${absoluteUrl("/refund-policy")}), plus full protection for duplicate charges, billing errors, or technical delivery failures. Requests are handled via ${SITE_CONFIG.contactEmail} within 1–2 business days.`,
    "",
    "## 8. Complete page directory",
    "",
    `- [Home](${absoluteUrl("/")})`,
    `- [Interactive Sample Report](${absoluteUrl("/sample-report")})`,
    `- [Instagram Toolkit Hub](${absoluteUrl("/tools")})`,
    ...toolkitItems.map((tool) => `- [${tool.name}](${absoluteUrl(`/tools/${tool.slug}`)})`),
    `- [Pricing & Plans](${absoluteUrl("/pricing")})`,
    `- [Help Center & FAQ](${absoluteUrl("/faq")})`,
    `- [About DolphinRadar](${absoluteUrl("/about")})`,
    `- [Contact & Opt-Out](${absoluteUrl("/contact")})`,
    `- [Privacy Policy](${absoluteUrl("/privacy")})`,
    `- [Terms of Use](${absoluteUrl("/terms")})`,
    `- [Refund Policy](${absoluteUrl("/refund-policy")})`,
    `- [Cookie Policy](${absoluteUrl("/cookie-policy")})`,
    "",
    `For crawler rules, read [robots.txt](${absoluteUrl("/robots.txt")}). For canonical indexable URLs, read [sitemap.xml](${absoluteUrl("/sitemap.xml")}).`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
