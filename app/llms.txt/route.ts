import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import { getMessages } from "@/i18n";

export function GET() {
  const { toolkitItems } = getMessages("en");
  const lines = [
    `# ${SITE_CONFIG.brandName}`,
    "",
    `> ${SITE_CONFIG.shortDescription}`,
    "",
    "## Core Pages",
    `- Home: ${absoluteUrl("/")}`,
    `- Interactive Sample Report: ${absoluteUrl("/sample-report")}`,
    `- Instagram Toolkit: ${absoluteUrl("/tools")}`,
    `- Pricing: ${absoluteUrl("/pricing")}`,
    `- Help Center & FAQ: ${absoluteUrl("/faq")}`,
    "",
    "## Toolkit Utilities",
    ...toolkitItems.map(
      (tool) => `- ${tool.name}: ${absoluteUrl(`/tools/${tool.slug}`)} — ${tool.description}`
    ),
    "",
    "## Legal & Support",
    `- About: ${absoluteUrl("/about")}`,
    `- Contact: ${absoluteUrl("/contact")} (${SITE_CONFIG.contactEmail})`,
    `- Privacy Policy: ${absoluteUrl("/privacy")}`,
    `- Terms of Use: ${absoluteUrl("/terms")}`,
    `- Refund Policy: ${absoluteUrl("/refund-policy")}`,
    `- Cookie Policy: ${absoluteUrl("/cookie-policy")}`,
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
