export interface FollowEvent {
  handle: string;
  displayName: string;
  category: string;
  action: "followed" | "unfollowed";
  detectedAt: string;
  followers: string;
  mutualSignal: boolean;
}

export interface EngagementItem {
  topic: string;
  targetHandle: string;
  type: "Like" | "Comment" | "Reel Interaction";
  detectedAt: string;
  snippet: string;
}

export interface InterestTag {
  label: string;
  weight: number; // 1 to 100
  trend: "rising" | "steady" | "new";
}

export interface DemoProfileReport {
  handle: string;
  displayName: string;
  category: string;
  bio: string;
  avatarBg: string;
  avatarInitials: string;
  followers: number;
  following: number;
  posts: number;
  engagementRate: number;
  weeklyNewFollows: number;
  weeklyUnfollows: number;
  weeklyLikesDetected: number;
  activeWindow: string;
  aiSummary: string[];
  weeklyActivity: { day: string; follows: number; likes: number; comments: number }[];
  recentFollows: FollowEvent[];
  recentEngagements: EngagementItem[];
  interestCloud: InterestTag[];
}

export const DEMO_PROFILES: DemoProfileReport[] = [
  {
    handle: "wanderlust.maya",
    displayName: "Maya Lin · Travel & Visual Diary",
    category: "Travel Creator (Demo)",
    bio: "Slow travel notes, coastal architecture, film photography & boutique stays across Europe and Japan.",
    avatarBg: "linear-gradient(135deg, #725cff 0%, #a78bfa 100%)",
    avatarInitials: "ML",
    followers: 84200,
    following: 612,
    posts: 438,
    engagementRate: 4.6,
    weeklyNewFollows: 14,
    weeklyUnfollows: 3,
    weeklyLikesDetected: 68,
    activeWindow: "19:00 – 22:30 UTC",
    aiSummary: [
      "Strong recent shift toward boutique hotel and Kyoto architecture accounts (+6 new follows in 7 days).",
      "Engagement peaks consistently on Thursday and Sunday evenings, with Reels driving 62% of visible interactions.",
      "High audience overlap with analog film photography and minimalist luggage brands — strong fit for travel sponsorships.",
    ],
    weeklyActivity: [
      { day: "Mon", follows: 2, likes: 9, comments: 2 },
      { day: "Tue", follows: 1, likes: 7, comments: 1 },
      { day: "Wed", follows: 3, likes: 11, comments: 3 },
      { day: "Thu", follows: 4, likes: 15, comments: 4 },
      { day: "Fri", follows: 1, likes: 8, comments: 2 },
      { day: "Sat", follows: 1, likes: 6, comments: 1 },
      { day: "Sun", follows: 2, likes: 12, comments: 3 },
    ],
    recentFollows: [
      { handle: "kyoto.ryokan.edit", displayName: "Kyoto Ryokan Edit", category: "Hospitality", action: "followed", detectedAt: "2 hours ago", followers: "41.2K", mutualSignal: true },
      { handle: "kodak.street.35mm", displayName: "35mm Street Frames", category: "Photography", action: "followed", detectedAt: "1 day ago", followers: "118K", mutualSignal: false },
      { handle: "amalfi.slowstay", displayName: "Amalfi Slow Stay", category: "Travel", action: "followed", detectedAt: "2 days ago", followers: "29.4K", mutualSignal: true },
      { handle: "fast.promo.deals", displayName: "Flash Promo Hub", category: "Promotions", action: "unfollowed", detectedAt: "3 days ago", followers: "12.8K", mutualSignal: false },
      { handle: "nordic.carry", displayName: "Nordic Carry Co.", category: "Design & Gear", action: "followed", detectedAt: "5 days ago", followers: "63.5K", mutualSignal: true },
    ],
    recentEngagements: [
      { topic: "Boutique Architecture", targetHandle: "@kyoto.ryokan.edit", type: "Comment", detectedAt: "4 hours ago", snippet: "Commented on timber courtyard morning light reel." },
      { topic: "35mm Film Presets", targetHandle: "@kodak.street.35mm", type: "Like", detectedAt: "1 day ago", snippet: "Liked carousel comparing Portra 400 vs Cinestill 800T." },
      { topic: "Coastal Packing List", targetHandle: "@nordic.carry", type: "Reel Interaction", detectedAt: "2 days ago", snippet: "Engaged with 7-day carry-on capsule breakdown." },
      { topic: "Mediterranean Cafes", targetHandle: "@amalfi.slowstay", type: "Like", detectedAt: "3 days ago", snippet: "Liked terrace breakfast photo essay." },
    ],
    interestCloud: [
      { label: "Boutique Hotels", weight: 95, trend: "rising" },
      { label: "35mm Film", weight: 88, trend: "steady" },
      { label: "Kyoto Architecture", weight: 84, trend: "new" },
      { label: "Slow Travel", weight: 79, trend: "steady" },
      { label: "Minimalist Gear", weight: 72, trend: "rising" },
      { label: "Specialty Coffee", weight: 64, trend: "steady" },
      { label: "Coastal Design", weight: 58, trend: "new" },
    ],
  },
  {
    handle: "studio.kairo",
    displayName: "Studio Kairo · Brand & UI Design",
    category: "Design Studio (Demo)",
    bio: "Digital product craft, typography systems, and launch visuals for SaaS founders.",
    avatarBg: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
    avatarInitials: "SK",
    followers: 47900,
    following: 389,
    posts: 215,
    engagementRate: 5.2,
    weeklyNewFollows: 9,
    weeklyUnfollows: 2,
    weeklyLikesDetected: 52,
    activeWindow: "14:00 – 18:00 UTC",
    aiSummary: [
      "Concentrated follow activity around AI product founders and motion-design freelancers.",
      "High comment-to-like ratio indicates active outbound networking with potential B2B clients.",
      "Interest tags show rising focus on design tokens, interactive prototypes, and SaaS landing pages.",
    ],
    weeklyActivity: [
      { day: "Mon", follows: 2, likes: 10, comments: 4 },
      { day: "Tue", follows: 3, likes: 12, comments: 5 },
      { day: "Wed", follows: 1, likes: 9, comments: 3 },
      { day: "Thu", follows: 2, likes: 8, comments: 3 },
      { day: "Fri", follows: 1, likes: 7, comments: 2 },
      { day: "Sat", follows: 0, likes: 3, comments: 0 },
      { day: "Sun", follows: 0, likes: 3, comments: 1 },
    ],
    recentFollows: [
      { handle: "type.foundry.berlin", displayName: "Berlin Type Foundry", category: "Typography", action: "followed", detectedAt: "5 hours ago", followers: "54.1K", mutualSignal: true },
      { handle: "motion.grid.lab", displayName: "Motion Grid Lab", category: "3D & Motion", action: "followed", detectedAt: "1 day ago", followers: "38.6K", mutualSignal: true },
      { handle: "saas.launch.notes", displayName: "SaaS Launch Notes", category: "Startups", action: "followed", detectedAt: "3 days ago", followers: "22.3K", mutualSignal: false },
      { handle: "old.template.hub", displayName: "Generic UI Kits", category: "Templates", action: "unfollowed", detectedAt: "4 days ago", followers: "19.0K", mutualSignal: false },
    ],
    recentEngagements: [
      { topic: "Variable Fonts", targetHandle: "@type.foundry.berlin", type: "Comment", detectedAt: "6 hours ago", snippet: "Asked about optical sizing on mobile viewports." },
      { topic: "UI Micro-interactions", targetHandle: "@motion.grid.lab", type: "Reel Interaction", detectedAt: "1 day ago", snippet: "Liked spring-physics navigation drawer showcase." },
      { topic: "Founder Case Study", targetHandle: "@saas.launch.notes", type: "Like", detectedAt: "2 days ago", snippet: "Liked conversion lift breakdown post." },
    ],
    interestCloud: [
      { label: "Typography", weight: 94, trend: "steady" },
      { label: "SaaS Branding", weight: 89, trend: "rising" },
      { label: "Motion Systems", weight: 82, trend: "new" },
      { label: "Design Tokens", weight: 74, trend: "rising" },
      { label: "Product Photography", weight: 61, trend: "steady" },
    ],
  },
  {
    handle: "techcraft.lab",
    displayName: "TechCraft Lab · Creator Gear",
    category: "Tech Reviewer (Demo)",
    bio: "Honest desk setups, camera rigs, audio comparisons, and everyday workflow tools.",
    avatarBg: "linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)",
    avatarInitials: "TC",
    followers: 132500,
    following: 478,
    posts: 612,
    engagementRate: 3.9,
    weeklyNewFollows: 11,
    weeklyUnfollows: 4,
    weeklyLikesDetected: 81,
    activeWindow: "16:00 – 21:00 UTC",
    aiSummary: [
      "Tracking multiple compact camera and wireless microphone brands ahead of Q4 product cycles.",
      "Unfollowed 4 inactive dropshipping accounts while adding verified hardware engineering creators.",
      "Audience engagement concentrates heavily on side-by-side gear comparison Reels.",
    ],
    weeklyActivity: [
      { day: "Mon", follows: 2, likes: 13, comments: 3 },
      { day: "Tue", follows: 2, likes: 14, comments: 4 },
      { day: "Wed", follows: 3, likes: 16, comments: 5 },
      { day: "Thu", follows: 1, likes: 11, comments: 2 },
      { day: "Fri", follows: 2, likes: 12, comments: 3 },
      { day: "Sat", follows: 1, likes: 9, comments: 2 },
      { day: "Sun", follows: 0, likes: 6, comments: 1 },
    ],
    recentFollows: [
      { handle: "mirrorless.optics", displayName: "Mirrorless Optics", category: "Camera Gear", action: "followed", detectedAt: "3 hours ago", followers: "91.4K", mutualSignal: true },
      { handle: "desk.acoustics", displayName: "Desk Acoustics", category: "Audio & Studio", action: "followed", detectedAt: "2 days ago", followers: "33.7K", mutualSignal: false },
      { handle: "minimal.keyboards", displayName: "Minimal Keyboards", category: "Hardware", action: "followed", detectedAt: "4 days ago", followers: "76.2K", mutualSignal: true },
      { handle: "cheap.gadgets.daily", displayName: "Cheap Gadgets Daily", category: "Deals", action: "unfollowed", detectedAt: "5 days ago", followers: "44.0K", mutualSignal: false },
    ],
    recentEngagements: [
      { topic: "Compact Prime Lenses", targetHandle: "@mirrorless.optics", type: "Comment", detectedAt: "5 hours ago", snippet: "Compared autofocus speed in low-light studio tests." },
      { topic: "Acoustic Panels", targetHandle: "@desk.acoustics", type: "Like", detectedAt: "2 days ago", snippet: "Liked small-room echo reduction before/after reel." },
      { topic: "Mechanical Switches", targetHandle: "@minimal.keyboards", type: "Reel Interaction", detectedAt: "3 days ago", snippet: "Engaged with silent tactile sound test." },
    ],
    interestCloud: [
      { label: "Camera Rigs", weight: 96, trend: "rising" },
      { label: "Desk Setups", weight: 90, trend: "steady" },
      { label: "Studio Audio", weight: 83, trend: "rising" },
      { label: "Mechanical Keyboards", weight: 76, trend: "steady" },
      { label: "Lighting Kits", weight: 69, trend: "new" },
    ],
  },
];

export interface ToolkitItem {
  slug: string;
  name: string;
  shortTitle: string;
  badge: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  mode: "lookup" | "hashtags" | "calculator" | "shadowban";
  highlights: string[];
  howToSteps: string[];
  faqs: { q: string; a: string }[];
}

export const TOOLKIT_ITEMS: ToolkitItem[] = [
  {
    slug: "anonymous-instagram-story-viewer",
    name: "Anonymous Instagram Story Viewer",
    shortTitle: "Story Viewer",
    badge: "Privacy Tool",
    description:
      "Preview public Instagram Stories and highlights without signing into an Instagram account or leaving a viewer footprint.",
    metaTitle: "Anonymous Instagram Story Viewer — View Public Stories Privately | DolphinRadar",
    metaDescription:
      "Check public Instagram Stories and highlights anonymously with DolphinRadar. No Instagram login required, zero viewer trace, public-account compliant.",
    mode: "lookup",
    highlights: [
      "Works on public Instagram accounts without personal credentials",
      "Clean desktop and mobile preview layout with zero login prompts",
      "Pairs directly with weekly follow and engagement trend reports",
    ],
    howToSteps: [
      "Enter a public Instagram username or full profile URL in the search bar.",
      "Review available public story signals or open an interactive sample profile.",
      "Switch to the full analytics report to inspect broader posting cadence.",
    ],
    faqs: [
      {
        q: "Can this tool view stories from private Instagram accounts?",
        a: "No. DolphinRadar only works with publicly accessible Instagram profiles and never bypasses privacy controls.",
      },
      {
        q: "Does the account owner see my name in their viewer list?",
        a: "Because you never sign in with your personal Instagram credentials, your personal account is never exposed to the target profile.",
      },
    ],
  },
  {
    slug: "instagram-recent-follower-tracker",
    name: "Instagram Recent Follower Tracker",
    shortTitle: "Recent Follower Tracker",
    badge: "Follow Activity",
    description:
      "Monitor newly followed public accounts in chronological order to spot brand partnerships, creator collaborations, and shifting interests.",
    metaTitle: "Instagram Recent Follower Tracker — Chronological Follow Activity | DolphinRadar",
    metaDescription:
      "Track who a public Instagram account recently followed in chronological order. Spot brand partnerships, niche shifts, and competitor moves with DolphinRadar.",
    mode: "lookup",
    highlights: [
      "Chronological follow timeline grouped by category and topic",
      "Highlights mutual-signal accounts and high-authority follows",
      "Exportable CSV summaries for agency and marketer workflows",
    ],
    howToSteps: [
      "Paste any public Instagram handle or select a sample creator profile.",
      "Inspect newly detected follows alongside category and follower-tier tags.",
      "Export the structured timeline as CSV for campaign vetting or research.",
    ],
    faqs: [
      {
        q: "How often are follow activity snapshots organized?",
        a: "Reports compile observed public follow changes into structured periodic summaries so you can review trends without manual scrolling.",
      },
      {
        q: "Do I need to install a browser extension or app?",
        a: "No. Everything runs in your browser on desktop or mobile with no extensions required.",
      },
    ],
  },
  {
    slug: "instagram-unfollowers-tracker",
    name: "Instagram Unfollower Tracker",
    shortTitle: "Unfollower Tracker",
    badge: "Audience Audit",
    description:
      "Identify public unfollow patterns and audience churn trends to keep brand collaborations and competitor watchlists accurate.",
    metaTitle: "Instagram Unfollower Tracker — Monitor Public Unfollow Trends | DolphinRadar",
    metaDescription:
      "Spot public Instagram unfollow patterns and follower retention shifts without sharing your Instagram password. Built for marketers and creators.",
    mode: "lookup",
    highlights: [
      "Zero Instagram password sharing — protects your account from lockouts",
      "Tracks net follow vs. unfollow ratios week over week",
      "Helps agencies verify whether influencer partnerships remain active",
    ],
    howToSteps: [
      "Enter a public Instagram handle to inspect recent follow/unfollow deltas.",
      "Compare weekly unfollows against new follows to gauge account cleanup or churn.",
      "Download the full activity table to share with your marketing team.",
    ],
    faqs: [
      {
        q: "Is using an unfollower tracker safe for my own Instagram account?",
        a: "Yes. Because DolphinRadar does not ask for your Instagram login or cookies, your personal account is never connected to automated scraping.",
      },
    ],
  },
  {
    slug: "instagram-engagement-calculator",
    name: "Instagram Engagement Rate Calculator",
    shortTitle: "Engagement Calculator",
    badge: "Free Calculator",
    description:
      "Calculate an Instagram profile's engagement rate instantly from followers, average likes, and comments, with creator-tier benchmarks.",
    metaTitle: "Instagram Engagement Rate Calculator — Instant Creator Benchmarks | DolphinRadar",
    metaDescription:
      "Calculate Instagram engagement rate in seconds. Compare likes, comments, and follower count against nano, micro, mid-tier, and macro creator benchmarks.",
    mode: "calculator",
    highlights: [
      "Instant formula: (Avg Likes + Avg Comments) / Followers × 100",
      "Automatic creator-tier benchmarking (Nano, Micro, Mid-Tier, Macro)",
      "Helps brands evaluate fair sponsorship pricing before outreach",
    ],
    howToSteps: [
      "Enter the profile's follower count, average likes per post, and average comments.",
      "View the calculated engagement percentage and tier rating immediately.",
      "Use the benchmark guide to compare multiple creator candidates fairly.",
    ],
    faqs: [
      {
        q: "What is considered a good Instagram engagement rate?",
        a: "Benchmarks vary by account size: accounts under 10K followers often see 4%–8%, mid-sized accounts (10K–100K) typically average 2%–5%, and large accounts above 100K average 1%–3%.",
      },
    ],
  },
  {
    slug: "instagram-hashtag-generator",
    name: "Instagram Hashtag Generator",
    shortTitle: "Hashtag Generator",
    badge: "Growth Tool",
    description:
      "Generate balanced sets of broad, niche, and community Instagram hashtags tailored to your topic and copy them in one click.",
    metaTitle: "Instagram Hashtag Generator — Balanced Niche & Reach Tags | DolphinRadar",
    metaDescription:
      "Generate relevant Instagram hashtags grouped by reach, niche intent, and community discovery. Copy clean hashtag sets in one click with DolphinRadar.",
    mode: "hashtags",
    highlights: [
      "Mixes high-reach, mid-competition, and targeted niche tags automatically",
      "Avoids spammy banned-tag patterns to protect post distribution",
      "One-click copy ready for Reels, carousels, and captions",
    ],
    howToSteps: [
      "Type your post topic, product niche, or city (for example: coffee, fitness, travel).",
      "Choose a reach mix or generate a balanced 15-tag set instantly.",
      "Copy the full set or click individual tags to customize your caption.",
    ],
    faqs: [
      {
        q: "How many hashtags should I use on Instagram posts?",
        a: "Most creators see the cleanest reach with 5 to 12 highly relevant hashtags rather than stuffing 30 generic tags.",
      },
    ],
  },
  {
    slug: "instagram-shadowban-checker",
    name: "Instagram Shadowban & Reach Checker",
    shortTitle: "Shadowban Checker",
    badge: "Diagnostics",
    description:
      "Audit public profile signals, hashtag hygiene, and posting velocity to diagnose sudden drops in Instagram Explore or hashtag reach.",
    metaTitle: "Instagram Shadowban Checker — Audit Reach & Hashtag Risks | DolphinRadar",
    metaDescription:
      "Check common Instagram reach drop triggers including risky hashtags, rapid follow bursts, and profile completeness with DolphinRadar's diagnostic tool.",
    mode: "shadowban",
    highlights: [
      "Screens captions and hashtags for known spammy or restricted patterns",
      "Evaluates posting frequency and engagement-drop warning signs",
      "Provides a practical recovery checklist for creators and brands",
    ],
    howToSteps: [
      "Enter a public username and optional sample hashtags from a recent post.",
      "Run the public-signal risk audit to spot reach-limiting patterns.",
      "Follow the actionable checklist to clean up captions and restore discovery.",
    ],
    faqs: [
      {
        q: "Does Instagram confirm shadowbans through an official API?",
        a: "No. Instagram does not publish a shadowban flag. Instead, diagnostic checks inspect visible hashtag risks, account status signals, and engagement anomalies.",
      },
    ],
  },
];

export const HOME_USE_CASES = [
  {
    eyebrow: "Influencer Marketing",
    title: "Find the Right Creator Before You Sign",
    description:
      "Go beyond vanity follower counts. Review recent follows, genuine comment threads, and AI-grouped interest tags to confirm a creator actually aligns with your brand.",
    bullets: ["Spot competitor brand relationships early", "Check engagement quality across Reels and posts", "Export clean CSV summaries for client decks"],
  },
  {
    eyebrow: "Competitive Intelligence",
    title: "Stay Ahead of Competitor Campaigns",
    description:
      "Monitor which agencies, creators, photographers, and partner accounts your competitors start following so you catch upcoming product launches and trends earlier.",
    bullets: ["Weekly follow & unfollow change logs", "Interest Cloud shifts by niche", "Zero login footprint on your brand account"],
  },
  {
    eyebrow: "Audience & Trend Research",
    title: "Understand Public Activity Patterns Fast",
    description:
      "Turn scattered public profile interactions into readable timelines, posting-time patterns, and topic summaries without spending hours manually scrolling.",
    bullets: ["Structured weekly activity charts", "AI-summarized behavioral highlights", "Works cleanly on desktop and mobile"],
  },
];

export const ADVANTAGES = [
  {
    title: "No Instagram Login Required",
    description:
      "Never hand over your Instagram password or session cookies. Explore analytics and toolkit features directly in your browser.",
    icon: "shield",
  },
  {
    title: "100% Anonymous Browsing",
    description:
      "Public profile checks never send alerts or appear in target viewer lists, keeping your competitive research completely private.",
    icon: "eye",
  },
  {
    title: "Public-Data Compliant",
    description:
      "Strictly designed for publicly accessible Instagram accounts. We do not bypass privacy settings or access private DMs.",
    icon: "check",
  },
  {
    title: "AI-Powered Insights & CSV Export",
    description:
      "Raw public signals are distilled into plain-English AI summaries, weighted interest clouds, and downloadable CSV reports.",
    icon: "spark",
  },
];

export const HOME_FAQS = [
  {
    q: "What is DolphinRadar and what does it track?",
    a: "DolphinRadar is a web-based Instagram analytics and toolkit platform focused on publicly available profile signals—including follow activity trends, public engagement patterns, AI-categorized interest tags, and free creator utilities like our engagement calculator and hashtag generator.",
  },
  {
    q: "Do I need to log in with my own Instagram account?",
    a: "No. You never need to connect or enter your Instagram username or password to use DolphinRadar. This protects your personal account from third-party login flags or rate limits.",
  },
  {
    q: "Can DolphinRadar analyze private Instagram accounts or read DMs?",
    a: "No. DolphinRadar strictly respects platform privacy boundaries. It only works with publicly visible Instagram information and cannot view private profiles, close-friends stories, or direct messages.",
  },
  {
    q: "Will the tracked account know I checked their profile?",
    a: "No. Because DolphinRadar operates without connecting your personal Instagram identity, the target account receives no notification.",
  },
  {
    q: "Can I preview a full report before signing up?",
    a: "Yes. You can open our full interactive Sample Report right now—complete with Overview charts, Recent Follows/Unfollows, Engagement logs, AI Interest Cloud, and a working CSV download.",
  },
  {
    q: "How can I contact support or request data removal?",
    a: "Email our team anytime at support@dolphinradar.art. We respond within 1–2 business days for support questions, billing inquiries, or public-profile opt-out requests.",
  },
];

export const PRICING_PLANS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For individuals testing public profile insights",
    monthlyPrice: "$14.99",
    annualPrice: "$9.99",
    badge: "",
    features: [
      "Track up to 3 public Instagram accounts",
      "Weekly follow & unfollow activity summaries",
      "AI Interest Cloud & topic categorization",
      "Full access to all 6 Instagram Toolkit utilities",
      "CSV data export",
    ],
    cta: "Explore Sample First",
  },
  {
    id: "pro",
    name: "Pro Growth",
    tagline: "Most popular for marketers, creators & researchers",
    monthlyPrice: "$29.99",
    annualPrice: "$19.99",
    badge: "Most Popular",
    features: [
      "Track up to 15 public Instagram accounts",
      "Priority refresh cadence & engagement logs",
      "Deep AI behavioral insights & audience overlap",
      "Unlimited CSV exports & shareable summaries",
      "Priority email support (support@dolphinradar.art)",
    ],
    cta: "Explore Sample First",
  },
  {
    id: "agency",
    name: "Agency",
    tagline: "For brand teams vetting influencers at scale",
    monthlyPrice: "$79.99",
    annualPrice: "$54.99",
    badge: "Best Value",
    features: [
      "Track up to 50 public Instagram accounts",
      "Multi-campaign watchlists & side-by-side audits",
      "Client-ready CSV exports & custom reporting cadence",
      "Dedicated onboarding & priority SLA",
      "Full access to all Instagram Toolkit utilities",
    ],
    cta: "Contact Sales",
  },
];
