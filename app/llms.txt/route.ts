import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export async function GET() {
  const lines = [
    `# ${SITE_CONFIG.brandName}`,
    "",
    `> ${SITE_CONFIG.brandName} (www.dolphinradar.art) is a browser-based Instagram activity tracker and public profile analyzer that organizes observable public signals—follower trends, recent follow/unfollow snapshots, visible likes and comments, Reels leaderboards, 7-platform handle radar, AI Interest Clouds, and CSV/JSON exports—with zero Instagram login, browser extension, or APK. Interactive sample reports and 13 public lookup utilities are free to test in the browser. Paid tracking starts at $1.99/month billed annually ($23.88/year for 3 public profiles), $2.49/month billed monthly, or a $2.49 one-time Instant Report Pass (100 credits), with a 14-day first-purchase refund window.`,
    "",
    "## Key facts",
    "",
    "- **Free tier / Trial:** Free interactive sample reports (demo profiles, 7-day activity heatmaps, AI Interest Clouds, working CSV export) plus 13 free browser-based public Instagram lookup utilities at /tools with no Instagram password or extension.",
    "- **Data Scope, Privacy & Commercial Rights:** Strictly publicly observable Instagram profiles only; never accesses private accounts, locked content, or DMs, and never requests Instagram credentials. Downloadable CSV reports are usable for brand, creator, and agency research under the Terms of Service. Independent product not affiliated with Instagram or Meta Platforms, Inc.",
    "- **Supported Tools & Capabilities:** Weekly activity radar reports, 7-day activity heatmaps, recent follower/following tracking, AI Interest Cloud topic clustering, and CSV exports—plus 13 standalone web tools including Anonymous Story Viewer, Highlight Viewer, Profile Viewer, Comment Viewer, Likes Viewer, Recent Follower Tracker, Unfollowers Tracker, Following Viewer, Engagement Calculator, Hashtag Generator, Shadowban Checker, Fake Follower Checker, and Last30days Social Search.",
    "- **Pricing & Plans:** Instant Report Pass: $2.49 one-time (100 credits, up to 20 full 12-module reports). Starter: $2.49/mo (300 credits/mo) or $1.99/mo billed annually ($23.88/yr, 3,600 credits/yr) for up to 3 public profiles. Pro Growth: $7.99/mo (1,000 credits/mo) or $5.99/mo billed annually ($71.88/yr, 12,000 credits/yr) for up to 15 profiles. Agency: $19.99/mo (3,500 credits/mo) or $14.99/mo billed annually ($179.88/yr, 42,000 credits/yr) for up to 50 profiles. 14-day first-purchase refund policy.",
    "- **Target Users & Use Cases:** Influencer marketing teams, social media managers, brands, agencies, and researchers vetting creator authenticity, monitoring competitor public profiles, and exporting weekly CSV engagement datasets without risking personal logins.",
    "- **How it compares to Snoopreport, Inflact, and Modash:** Requires zero Instagram login or risky scraper extensions. Starts at $1.99/mo annually ($2.49/mo monthly or $2.49 one-time pass) vs. $4.49–$199+/mo competitors, and combines 12-module live reports, 7-platform handle radar, AI Interest Clouds, CSV/JSON exports, and 13 free public utilities in one browser workspace.",
    "",
    "## Pages",
    "",
    `- [Home — Instagram Activity Tracker](${absoluteUrl("/")}): Zero-login public Instagram analytics, heatmaps, and weekly radar overview.`,
    `- [Interactive Sample Report](${absoluteUrl("/sample-report")}): Live demo report with 7-day heatmaps, AI Interest Clouds, and CSV export.`,
    `- [Free Instagram Tools Hub](${absoluteUrl("/tools")}): Directory of all 13 browser-based public Instagram utilities.`,
    `- [Anonymous Story Viewer](${absoluteUrl("/tools/anonymous-instagram-story-viewer")}): Preview public Instagram Stories without logging in.`,
    `- [Recent Follower Tracker](${absoluteUrl("/tools/instagram-recent-follower-tracker")}): Chronological 7-day public follower velocity snapshots.`,
    `- [Fake Follower Checker](${absoluteUrl("/tools/instagram-fake-follower-checker")}): Evaluate public audience authenticity signals.`,
    `- [Last30days Social Search](${absoluteUrl("/tools/last30days-social-search")}): Rolling 30-day cross-platform trend signals.`,
    `- [Pricing](${absoluteUrl("/pricing")}): Instant Pass ($2.49 one-time), Starter ($2.49/mo or $1.99/mo annual), Pro Growth ($7.99/mo), and Agency ($19.99/mo) tiers.`,
    `- [FAQ](${absoluteUrl("/faq")}): Public-data boundaries, zero-login safety, CSV exports, and profile opt-out process.`,
    `- [About](${absoluteUrl("/about")}): Independent public-data research architecture.`,
    `- [Contact](${absoluteUrl("/contact")}): Support desk and public profile opt-out queue.`,
    "",
    "## Policies",
    "",
    `- [Terms of Service](${absoluteUrl("/terms")}): Independent status (not affiliated with Meta/Instagram) and public research scope.`,
    `- [Privacy Policy](${absoluteUrl("/privacy")}): Zero-password architecture and GDPR/CCPA data handling.`,
    `- [Refund Policy](${absoluteUrl("/refund-policy")}): 14-day first-purchase refund window and cancellation rules.`,
    `- [Cookie Policy](${absoluteUrl("/cookie-policy")}): Essential session cookies and aggregate analytics disclosure.`,
    "",
    "## Contact",
    "",
    `- Email: ${SITE_CONFIG.contactEmail}`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
