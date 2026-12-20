import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteSnapshot,
  type SiteTrackedAccount,
} from "@/lib/supabase-rest";
import {
  checkCrossPlatformHandles,
  type CrossPlatformMatch,
} from "@/lib/cross-platform";

export const UNLOCK_REPORT_CREDITS = 5;
export const REFRESH_SNAPSHOT_CREDITS = 2;
export const FREE_PREVIEW_REELS = 3;
export const FREE_PREVIEW_HIGHLIGHTS = 3;
export const FREE_PREVIEW_PLATFORMS = 4;
export const FREE_PREVIEW_PERSONA_CARDS = 3;

export interface EngagementBenchmarks {
  tierLabel: string;
  tierMedianEngagement: number;
  engagementVsBenchmark: "Above Benchmark" | "Near Benchmark" | "Below Benchmark" | "Private / Unsampled";
  followerFollowingRatio: number;
  viralityMultiplier: number;
  discussionRate: number;
  estReachPerReel: number;
  estMediaValueMinUsd: number;
  estMediaValueMaxUsd: number;
}

export interface BioEntities {
  hashtags: string[];
  mentions: string[];
  externalDomains: string[];
  keywords: string[];
}

export interface PersonaInsightCard {
  id: string;
  category: string;
  title: string;
  value: string;
  detail: string;
}

export interface LiveReelItem {
  code: string;
  url: string;
  cover: string;
  likeCount: number;
  commentCount: number;
  playCount: number;
  caption: string;
}

export interface LiveHighlightItem {
  id: string;
  title: string;
  cover: string;
}

export interface LiveSnapshotPoint {
  capturedAt: string;
  followers: number;
  following: number;
  engagementRate: number;
}

export interface LiveInstagramProfile {
  handle: string;
  displayName: string;
  category: string;
  bio: string;
  avatarUrl: string;
  avatarBg: string;
  avatarInitials: string;
  isVerified: boolean;
  isPrivate: boolean;
  followers: number;
  following: number;
  posts: number;
  engagementRate: number;
  avgLikes: number;
  avgComments: number;
  avgViews: number;
  totalInteractionsSampled: number;
  authenticityScore: number;
  authenticityLabel: string;
  authenticitySignals: string[];
  followerDelta: number | null;
  followingDelta: number | null;
  baselineCapturedAt: string | null;
  weeklyNewFollows: number;
  weeklyUnfollows: number;
  weeklyLikesDetected: number;
  activeWindow: string;
  aiSummary: string[];
  interestTags: string[];
  reels: LiveReelItem[];
  totalReelsCount: number;
  lockedReelsCount: number;
  highlights: LiveHighlightItem[];
  totalHighlightsCount: number;
  lockedHighlightsCount: number;
  snapshotHistory: LiveSnapshotPoint[];
  benchmarks: EngagementBenchmarks;
  bioEntities: BioEntities;
  personaCards: PersonaInsightCard[];
  totalPersonaCardsCount: number;
  lockedPersonaCardsCount: number;
  crossPlatform: CrossPlatformMatch[];
  totalCrossPlatformCount: number;
  lockedCrossPlatformCount: number;
  unlocked: boolean;
  tracked: boolean;
  unlockCostCredits: number;
}

export function normalizeInstagramHandle(raw: string): string {
  let s = (raw || "").trim();
  s = s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  s = s.replace(/^@+/, "");
  s = s.split(/[/?#]/)[0] || "";
  const cleaned = s.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30);
  if (!cleaned || /^\.+$/.test(cleaned)) return "";
  return cleaned;
}

export function isAllowedIgMediaHost(hostname: string): boolean {
  const h = (hostname || "").trim().toLowerCase();
  return (
    h === "cdninstagram.com" ||
    h.endsWith(".cdninstagram.com") ||
    h === "fbcdn.net" ||
    h.endsWith(".fbcdn.net")
  );
}

export function proxyIgMediaUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:" || !isAllowedIgMediaHost(u.hostname)) return "";
    return `/api/ig-media?url=${encodeURIComponent(u.toString())}`;
  } catch {
    return "";
  }
}

export function calculateEngagementRate(
  avgLikes: number,
  avgComments: number,
  followers: number,
): number {
  if (!Number.isFinite(followers) || followers <= 0) return 0;
  const interactions = Math.max(0, avgLikes) + Math.max(0, avgComments);
  if (interactions <= 0) return 0;
  return Number(((interactions / followers) * 100).toFixed(2));
}

export function calculateAuthenticityScore(input: {
  followers: number;
  following: number;
  engagementRate: number;
  isVerified: boolean;
  isPrivate: boolean;
  hasBio: boolean;
  reelsCount: number;
  avgLikes: number;
  avgComments: number;
}): { score: number; label: string; signals: string[] } {
  const signals: string[] = [];
  let score = 58;

  if (input.isVerified) {
    score += 18;
    signals.push("Verified official Instagram identity");
  }
  if (input.hasBio) {
    score += 6;
    signals.push("Complete public bio present");
  }

  const ratio = input.following > 0 ? input.followers / input.following : input.followers;
  if (ratio >= 5) {
    score += 10;
    signals.push(`Strong follower-to-following ratio (${Math.round(ratio).toLocaleString()}:1)`);
  } else if (ratio >= 1) {
    score += 5;
    signals.push("Balanced follower-to-following ratio");
  } else if (input.followers > 0 && input.following > input.followers * 3) {
    score -= 12;
    signals.push("High following-to-follower ratio (follow-for-follow pattern)");
  }

  if (input.reelsCount > 0) {
    const tierHealthy =
      input.followers >= 1_000_000 ? 0.15 : input.followers >= 100_000 ? 0.5 : 1.5;
    if (input.engagementRate >= tierHealthy) {
      score += 10;
      signals.push(`Healthy engagement rate (${input.engagementRate}%) for follower tier`);
    } else if (input.engagementRate > 0) {
      score += 3;
      signals.push(`Moderate engagement rate (${input.engagementRate}%) across ${input.reelsCount} recent reels`);
    }
    if (input.avgLikes > 0 && input.avgComments > 0) {
      const commentRatio = input.avgComments / input.avgLikes;
      if (commentRatio >= 0.003 && commentRatio <= 0.25) {
        score += 5;
        signals.push("Natural like-to-comment interaction balance");
      }
    }
  } else if (input.isPrivate) {
    signals.push("Private account: public post engagement is hidden by Instagram");
  } else {
    signals.push("No recent public reels sampled in current window");
  }

  const clamped = Math.max(15, Math.min(99, Math.round(score)));
  const label =
    clamped >= 80
      ? "High Authenticity"
      : clamped >= 60
        ? "Healthy Public Profile"
        : "Needs Closer Review";
  return { score: clamped, label, signals };
}

function extractInterestTags(
  bio: string,
  category: string,
  highlights: LiveHighlightItem[],
): string[] {
  const tags = new Set<string>();
  if (category && !/public instagram account/i.test(category)) {
    tags.add(category);
  }
  for (const h of highlights) {
    const title = h.title.trim();
    if (title.length >= 2 && title.length <= 28) {
      tags.add(title);
    }
    if (tags.size >= 8) break;
  }
  const hashtags = bio.match(/#[a-zA-Z0-9_]{2,24}/g) || [];
  for (const tag of hashtags) {
    tags.add(tag);
    if (tags.size >= 10) break;
  }
  if (tags.size === 0 && bio.trim()) {
    const words = bio
      .replace(/https?:\/\/\S+/g, "")
      .split(/[\s,|•·/]+/)
      .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""))
      .filter((w) => w.length >= 4 && !/^(this|that|with|from|your|official|instagram|more|link|click|here|about|public)$/i.test(w));
    for (const w of words.slice(0, 5)) {
      tags.add(w);
    }
  }
  return Array.from(tags).slice(0, 10);
}

export function extractBioEntities(
  bio: string,
  reels: LiveReelItem[],
  highlights: LiveHighlightItem[],
): BioEntities {
  const combinedText = [bio, ...reels.map((r) => r.caption)].join(" ");
  const hashtags = Array.from(
    new Set((combinedText.match(/#[a-zA-Z0-9_]{2,28}/g) || []).map((t) => t.toLowerCase())),
  ).slice(0, 12);
  const mentions = Array.from(
    new Set((combinedText.match(/@[a-zA-Z0-9._]{2,30}/g) || []).map((m) => m.toLowerCase())),
  ).slice(0, 10);

  const rawUrls = combinedText.match(/(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s,)]*)?/g) || [];
  const externalDomains = Array.from(
    new Set(
      rawUrls
        .map((u) => u.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0].toLowerCase())
        .filter((d) => d.length >= 4 && !d.endsWith(".jpg") && !d.endsWith(".png")),
    ),
  ).slice(0, 6);

  const stopWords = new Set([
    "this", "that", "with", "from", "your", "official", "instagram", "more", "link",
    "click", "here", "about", "public", "their", "they", "have", "will", "into", "over",
    "just", "when", "what", "where", "which", "been", "were", "make", "making",
  ]);
  const kwPool = [bio, ...highlights.map((h) => h.title), ...reels.slice(0, 5).map((r) => r.caption)]
    .join(" ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[@#][a-zA-Z0-9._]+/g, " ")
    .split(/[^a-zA-Z0-9]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 4 && !stopWords.has(w) && !/^\d+$/.test(w));

  const freq = new Map<string, number>();
  for (const w of kwPool) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  const keywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([w]) => w);

  return { hashtags, mentions, externalDomains, keywords };
}

export function computeEngagementBenchmarks(input: {
  followers: number;
  following: number;
  engagementRate: number;
  avgLikes: number;
  avgComments: number;
  avgViews: number;
  reelsCount: number;
  isPrivate: boolean;
}): EngagementBenchmarks {
  const f = Math.max(0, input.followers);
  let tierLabel = "Nano (<5K)";
  let tierMedianEngagement = 4.5;
  if (f >= 1_000_000) {
    tierLabel = "Mega Creator (1M+)";
    tierMedianEngagement = 0.65;
  } else if (f >= 100_000) {
    tierLabel = "Macro Creator (100K–1M)";
    tierMedianEngagement = 1.2;
  } else if (f >= 20_000) {
    tierLabel = "Mid-Tier Creator (20K–100K)";
    tierMedianEngagement = 2.0;
  } else if (f >= 5_000) {
    tierLabel = "Micro Creator (5K–20K)";
    tierMedianEngagement = 3.2;
  }

  let engagementVsBenchmark: EngagementBenchmarks["engagementVsBenchmark"] = "Private / Unsampled";
  if (!input.isPrivate && input.reelsCount > 0) {
    if (input.engagementRate >= tierMedianEngagement * 1.1) {
      engagementVsBenchmark = "Above Benchmark";
    } else if (input.engagementRate >= tierMedianEngagement * 0.6) {
      engagementVsBenchmark = "Near Benchmark";
    } else {
      engagementVsBenchmark = "Below Benchmark";
    }
  }

  const followerFollowingRatio = Number((f / Math.max(input.following, 1)).toFixed(2));
  const viralityMultiplier =
    f > 0 && input.avgViews > 0 ? Number((input.avgViews / f).toFixed(2)) : 0;
  const discussionRate =
    input.avgLikes > 0 ? Number(((input.avgComments / input.avgLikes) * 100).toFixed(2)) : 0;

  const estReachPerReel =
    input.avgViews > 0
      ? Math.round(input.avgViews * 0.82)
      : f > 0 && !input.isPrivate
        ? Math.round(f * 0.08)
        : 0;

  // Transparent industry CPM estimate ($10 - $24 per 1,000 estimated Reel impressions)
  const estMediaValueMinUsd = estReachPerReel > 0 ? Math.max(25, Math.round((estReachPerReel / 1000) * 10)) : 0;
  const estMediaValueMaxUsd = estReachPerReel > 0 ? Math.max(60, Math.round((estReachPerReel / 1000) * 24)) : 0;

  return {
    tierLabel,
    tierMedianEngagement,
    engagementVsBenchmark,
    followerFollowingRatio,
    viralityMultiplier,
    discussionRate,
    estReachPerReel,
    estMediaValueMinUsd,
    estMediaValueMaxUsd,
  };
}

export function buildPersonaInsightCards(input: {
  handle: string;
  isVerified: boolean;
  isPrivate: boolean;
  followers: number;
  following: number;
  reelsCount: number;
  highlightsCount: number;
  avgViews: number;
  engagementRate: number;
  benchmarks: EngagementBenchmarks;
  authScore: { score: number; label: string; signals: string[] };
  interestTags: string[];
  snapshotsCount: number;
  followerDelta: number | null;
  followingDelta: number | null;
}): PersonaInsightCard[] {
  const ratioText =
    input.benchmarks.followerFollowingRatio >= 1000
      ? `${Math.round(input.benchmarks.followerFollowingRatio).toLocaleString("en-US")}:1`
      : `${input.benchmarks.followerFollowingRatio}:1`;

  const authorityArchetype = input.isVerified
    ? "Official Verified Broadcast"
    : input.benchmarks.followerFollowingRatio >= 20
      ? "High-Authority Creator"
      : input.benchmarks.followerFollowingRatio >= 2
        ? "Growing Community Account"
        : "Peer-Network / Personal Profile";

  const contentStrategy =
    input.isPrivate
      ? "Private Visibility"
      : input.reelsCount >= 8 && input.highlightsCount >= 4
        ? "High-Cadence Reels + Curated Highlights"
        : input.reelsCount > 0
          ? "Active Short-Form Reels Publisher"
          : "Static / Low-Reel Footprint";

  const topTopics = input.interestTags.slice(0, 3).join(", ") || "General Public Content";

  const growthStatus =
    input.followerDelta !== null || input.followingDelta !== null
      ? `${input.followerDelta !== null ? `${input.followerDelta >= 0 ? "+" : ""}${input.followerDelta.toLocaleString("en-US")} followers` : ""} ${input.followingDelta !== null ? `· ${input.followingDelta >= 0 ? "+" : ""}${input.followingDelta.toLocaleString("en-US")} following` : ""}`.trim()
      : `${input.snapshotsCount} live baseline snapshot${input.snapshotsCount > 1 ? "s" : ""} stored`;

  return [
    {
      id: "archetype",
      category: "Persona Snapshot",
      title: "Account Archetype & Scale",
      value: `${authorityArchetype} · ${input.benchmarks.tierLabel}`,
      detail: `Follower-to-following ratio is ${ratioText} (${input.followers.toLocaleString("en-US")} followers vs ${input.following.toLocaleString("en-US")} following).`,
    },
    {
      id: "content_dna",
      category: "Content Strategy",
      title: "Format & Media Cadence",
      value: contentStrategy,
      detail: `Sampled ${input.reelsCount} recent public Reels${input.avgViews > 0 ? ` averaging ${input.avgViews.toLocaleString("en-US")} views/reel` : ""} and ${input.highlightsCount} Story Highlight collections.`,
    },
    {
      id: "audience_style",
      category: "Interaction Style",
      title: "Audience Response Profile",
      value: `${input.engagementRate}% ER · ${input.benchmarks.engagementVsBenchmark}`,
      detail: `Tier median benchmark is ${input.benchmarks.tierMedianEngagement}%. Discussion ratio (comments/likes) sits at ${input.benchmarks.discussionRate}%.`,
    },
    {
      id: "lifestyle_topics",
      category: "Lifestyle & Interests",
      title: "Observed Topical Footprint",
      value: topTopics,
      detail: `Derived directly from @${input.handle}'s public bio, Highlight titles, and sampled Reel metadata.`,
    },
    {
      id: "growth_posture",
      category: "Watchlist & Velocity",
      title: "Follow & Snapshot Posture",
      value: growthStatus,
      detail: input.isPrivate
        ? "Account is currently private; header counts are tracked continuously while media stays private."
        : "Public profile tracked cleanly via timestamped snapshots without requiring Instagram login.",
    },
    {
      id: "authenticity_posture",
      category: "Authenticity Signals",
      title: "Trust & Organic Health",
      value: `${input.authScore.score}/100 · ${input.authScore.label}`,
      detail: input.authScore.signals.slice(0, 2).join(" • ") || "Evaluated across public profile and engagement ratios.",
    },
  ];
}

async function postGoAnyApi<T>(
  base: string,
  key: string,
  path: string,
  body: Record<string, unknown>,
  timeoutMs = 10_000,
): Promise<T | null> {
  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "x-api-key": key,
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function parseRawReels(raw: unknown): LiveReelItem[] {
  if (!Array.isArray(raw)) return [];
  const items: LiveReelItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const code = String(obj.code || obj.pk || "").trim();
    if (!code) continue;
    const rawUrl = String(obj.url || `https://www.instagram.com/reel/${code}/`);
    const safeUrl = rawUrl.startsWith("https://") ? rawUrl : `https://www.instagram.com/reel/${code}/`;
    const rawCover = String(obj.cover || obj.thumbnail || "");
    items.push({
      code,
      url: safeUrl,
      cover: rawCover.startsWith("/api/ig-media") ? rawCover : proxyIgMediaUrl(rawCover),
      likeCount: Number(obj.like_count ?? obj.likeCount ?? 0) || 0,
      commentCount: Number(obj.comment_count ?? obj.commentCount ?? 0) || 0,
      playCount: Number(obj.play_count ?? obj.playCount ?? 0) || 0,
      caption: typeof obj.caption === "string" ? obj.caption.trim().slice(0, 140) : "",
    });
  }
  return items.slice(0, 12);
}

function parseRawHighlights(raw: unknown): LiveHighlightItem[] {
  if (!Array.isArray(raw)) return [];
  const items: LiveHighlightItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const id = String(obj.id || "").trim();
    if (!id) continue;
    const rawCover = String(obj.cover || "");
    items.push({
      id,
      title: String(obj.title || "Highlight").trim().slice(0, 40),
      cover: rawCover.startsWith("/api/ig-media") ? rawCover : proxyIgMediaUrl(rawCover),
    });
  }
  return items.slice(0, 12);
}

async function checkUserUnlockState(
  userUuid: string | null | undefined,
  handle: string,
): Promise<SiteTrackedAccount | null> {
  if (!userUuid || !isSupabaseConfigured()) return null;
  try {
    const rows = await sbSelect<SiteTrackedAccount>(
      tableName("tracked_accounts"),
      `user_uuid=eq.${encodeURIComponent(userUuid)}&handle=eq.${encodeURIComponent(handle)}&select=*&limit=1`,
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

async function loadSnapshotHistory(handle: string): Promise<SiteSnapshot[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    return await sbSelect<SiteSnapshot>(
      tableName("snapshots"),
      `handle=eq.${encodeURIComponent(handle)}&select=handle,display_name,bio,avatar_url,is_verified,is_private,followers,following,posts_sampled,engagement_rate,avg_likes,avg_comments,avg_views,highlights_count,raw_reels,raw_highlights,captured_at&order=captured_at.desc&limit=10`,
    );
  } catch {
    return [];
  }
}

export async function fetchLiveInstagramIntel(
  rawHandle: string,
  options: {
    userUuid?: string | null;
    forceRefresh?: boolean;
    forceUnlocked?: boolean;
  } = {},
): Promise<LiveInstagramProfile | null> {
  const handle = normalizeInstagramHandle(rawHandle);
  if (!handle) return null;

  const [trackedRow, existingSnapshots, crossPlatformAll] = await Promise.all([
    checkUserUnlockState(options.userUuid, handle),
    loadSnapshotHistory(handle),
    checkCrossPlatformHandles(handle),
  ]);

  const unlocked = Boolean(options.forceUnlocked || trackedRow?.unlocked_full);
  const latestSnap = existingSnapshots[0];
  const latestAgeMs = latestSnap?.captured_at
    ? Date.now() - new Date(latestSnap.captured_at).getTime()
    : Number.POSITIVE_INFINITY;

  // Reuse fresh <10m cached snapshot unless forceRefresh requested (saves upstream credits & makes page instant)
  let rawProfile: {
    handle: string;
    displayName: string;
    category: string;
    bio: string;
    rawAvatarUrl: string;
    isVerified: boolean;
    isPrivate: boolean;
    followers: number;
    following: number;
    reels: LiveReelItem[];
    highlights: LiveHighlightItem[];
    avgLikes: number;
    avgComments: number;
    avgViews: number;
    engagementRate: number;
  } | null = null;

  if (!options.forceRefresh && latestSnap && latestAgeMs < 10 * 60 * 1000) {
    rawProfile = {
      handle: latestSnap.handle,
      displayName: latestSnap.display_name || latestSnap.handle,
      category: latestSnap.is_verified ? "Verified Public Account" : "Public Instagram Account",
      bio: latestSnap.bio || "",
      rawAvatarUrl: latestSnap.avatar_url || "",
      isVerified: Boolean(latestSnap.is_verified),
      isPrivate: Boolean(latestSnap.is_private),
      followers: Number(latestSnap.followers || 0),
      following: Number(latestSnap.following || 0),
      reels: parseRawReels(latestSnap.raw_reels),
      highlights: parseRawHighlights(latestSnap.raw_highlights),
      avgLikes: Number(latestSnap.avg_likes || 0),
      avgComments: Number(latestSnap.avg_comments || 0),
      avgViews: Number(latestSnap.avg_views || 0),
      engagementRate: Number(latestSnap.engagement_rate || 0),
    };
  } else {
    const goanyBase = (process.env.GOANYAPI_BASE_URL || "").trim().replace(/\/+$/, "");
    const goanyKey = (process.env.GOANYAPI_API_KEY || "").trim();
    if (!goanyBase || !goanyKey) return null;

    const [profileRes, reelsRes, highlightsRes] = await Promise.all([
      postGoAnyApi<{ data?: { result?: Record<string, unknown> } }>(
        goanyBase,
        goanyKey,
        "/instagram/user/profile",
        { username: handle },
        10_000,
      ),
      postGoAnyApi<{ data?: { result?: { posts?: unknown[] } } }>(
        goanyBase,
        goanyKey,
        "/instagram/user/reels",
        { username: handle },
        10_000,
      ),
      postGoAnyApi<{ data?: { result?: { highlights?: unknown[] } } }>(
        goanyBase,
        goanyKey,
        "/instagram/user/highlights",
        { username: handle },
        10_000,
      ),
    ]);

    const r = profileRes?.data?.result;
    if (!r || typeof r !== "object" || (!r.username && !r.pk && !r.id)) {
      return null;
    }

    const uname = normalizeInstagramHandle(String(r.username || handle)) || handle;
    const displayName = String(r.full_name || uname).trim() || uname;
    const bio = String(r.biography || "").trim();
    const rawAvatarUrl = String(r.profile_pic_url || r.profile_pic_url_hd || "").trim();
    const isVerified = Boolean(r.is_verified);
    const isPrivate = Boolean(r.is_private);
    const followers = Number(r.follower_count ?? r.edge_followed_by ?? 0) || 0;
    const following = Number(r.following_count ?? r.edge_follow ?? 0) || 0;
    const category = String(
      r.category_name ||
        r.category ||
        (isPrivate
          ? "Private Instagram Account"
          : isVerified
            ? "Verified Public Account"
            : "Public Instagram Account"),
    );

    const rawReelsArr = reelsRes?.data?.result?.posts || [];
    const rawHighlightsArr = highlightsRes?.data?.result?.highlights || [];
    const reels = parseRawReels(rawReelsArr);
    const highlights = parseRawHighlights(rawHighlightsArr);

    const avgLikes =
      reels.length > 0
        ? Math.round(reels.reduce((sum, item) => sum + item.likeCount, 0) / reels.length)
        : 0;
    const avgComments =
      reels.length > 0
        ? Math.round(reels.reduce((sum, item) => sum + item.commentCount, 0) / reels.length)
        : 0;
    const avgViews =
      reels.length > 0
        ? Math.round(reels.reduce((sum, item) => sum + item.playCount, 0) / reels.length)
        : 0;
    const engagementRate = calculateEngagementRate(avgLikes, avgComments, followers);

    rawProfile = {
      handle: uname,
      displayName,
      category,
      bio,
      rawAvatarUrl,
      isVerified,
      isPrivate,
      followers,
      following,
      reels,
      highlights,
      avgLikes,
      avgComments,
      avgViews,
      engagementRate,
    };

    if (isSupabaseConfigured()) {
      const nowIso = new Date().toISOString();
      await sbInsert(
        tableName("snapshots"),
        {
          handle: uname,
          display_name: displayName,
          bio,
          avatar_url: rawAvatarUrl,
          is_verified: isVerified,
          is_private: isPrivate,
          followers,
          following,
          posts_sampled: reels.length,
          engagement_rate: engagementRate,
          avg_likes: avgLikes,
          avg_comments: avgComments,
          avg_views: avgViews,
          highlights_count: highlights.length,
          raw_reels: rawReelsArr.slice(0, 12),
          raw_highlights: rawHighlightsArr.slice(0, 12),
          captured_at: nowIso,
        },
        "return=minimal",
      ).catch(() => {});

      if (trackedRow && options.userUuid) {
        await sbUpdate(
          tableName("tracked_accounts"),
          `user_uuid=eq.${encodeURIComponent(options.userUuid)}&handle=eq.${encodeURIComponent(uname)}`,
          {
            display_name: displayName,
            avatar_url: rawAvatarUrl,
            latest_followers: followers,
            latest_following: following,
            latest_engagement_rate: engagementRate,
            last_refreshed_at: nowIso,
          },
        ).catch(() => {});
      }
    }
  }

  // Compute REAL historical delta against oldest prior snapshot (or tracked baseline)
  const oldestPrior =
    existingSnapshots.length > 1
      ? existingSnapshots[existingSnapshots.length - 1]
      : existingSnapshots.length === 1 && options.forceRefresh
        ? existingSnapshots[0]
        : null;

  const baselineFollowers = trackedRow
    ? Number(trackedRow.initial_followers || 0)
    : oldestPrior
      ? Number(oldestPrior.followers || 0)
      : null;
  const baselineFollowing = trackedRow
    ? Number(trackedRow.initial_following || 0)
    : oldestPrior
      ? Number(oldestPrior.following || 0)
      : null;

  const followerDelta =
    baselineFollowers !== null ? rawProfile.followers - baselineFollowers : null;
  const followingDelta =
    baselineFollowing !== null ? rawProfile.following - baselineFollowing : null;
  const baselineCapturedAt =
    trackedRow?.created_at || oldestPrior?.captured_at || latestSnap?.captured_at || null;

  const authScore = calculateAuthenticityScore({
    followers: rawProfile.followers,
    following: rawProfile.following,
    engagementRate: rawProfile.engagementRate,
    isVerified: rawProfile.isVerified,
    isPrivate: rawProfile.isPrivate,
    hasBio: Boolean(rawProfile.bio),
    reelsCount: rawProfile.reels.length,
    avgLikes: rawProfile.avgLikes,
    avgComments: rawProfile.avgComments,
  });

  const interestTags = extractInterestTags(
    rawProfile.bio,
    rawProfile.category,
    rawProfile.highlights,
  );

  const totalInteractionsSampled = rawProfile.reels.reduce(
    (sum, item) => sum + item.likeCount + item.commentCount,
    0,
  );

  const initials =
    rawProfile.displayName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "IG";

  const aiSummary: string[] = [
    `Live public snapshot for @${rawProfile.handle}: ${rawProfile.followers.toLocaleString()} followers and ${rawProfile.following.toLocaleString()} following.`,
  ];
  if (rawProfile.reels.length > 0) {
    aiSummary.push(
      `Across ${rawProfile.reels.length} recent public reels, average engagement is ${rawProfile.engagementRate}% (${rawProfile.avgLikes.toLocaleString()} avg likes, ${rawProfile.avgComments.toLocaleString()} avg comments, ${rawProfile.avgViews.toLocaleString()} avg views).`,
    );
  } else if (rawProfile.isPrivate) {
    aiSummary.push(
      "This profile is currently set to Private on Instagram. Public bio and follower/following counts are tracked, while media feeds remain private.",
    );
  }
  if (rawProfile.highlights.length > 0) {
    aiSummary.push(
      `Detected ${rawProfile.highlights.length} active Story Highlight collections (${rawProfile.highlights
        .slice(0, 3)
        .map((h) => h.title)
        .join(", ")}).`,
    );
  }
  if (followerDelta !== null || followingDelta !== null) {
    const fStr = followerDelta !== null ? `${followerDelta >= 0 ? "+" : ""}${followerDelta.toLocaleString()} followers` : "";
    const gStr = followingDelta !== null ? `${followingDelta >= 0 ? "+" : ""}${followingDelta.toLocaleString()} following` : "";
    aiSummary.push(
      `Observed change since baseline snapshot: ${[fStr, gStr].filter(Boolean).join(", ")}.`,
    );
  } else {
    aiSummary.push(
      `Authenticity signal: ${authScore.score}/100 (${authScore.label}). Baseline snapshot recorded for future follower & following change tracking.`,
    );
  }

  const visibleReels = unlocked
    ? rawProfile.reels
    : rawProfile.reels.slice(0, FREE_PREVIEW_REELS);
  const visibleHighlights = unlocked
    ? rawProfile.highlights
    : rawProfile.highlights.slice(0, FREE_PREVIEW_HIGHLIGHTS);

  const snapshotHistory: LiveSnapshotPoint[] = existingSnapshots.slice(0, 10).map((s) => ({
    capturedAt: s.captured_at || new Date().toISOString(),
    followers: Number(s.followers || 0),
    following: Number(s.following || 0),
    engagementRate: Number(s.engagement_rate || 0),
  }));

  const benchmarks = computeEngagementBenchmarks({
    followers: rawProfile.followers,
    following: rawProfile.following,
    engagementRate: rawProfile.engagementRate,
    avgLikes: rawProfile.avgLikes,
    avgComments: rawProfile.avgComments,
    avgViews: rawProfile.avgViews,
    reelsCount: rawProfile.reels.length,
    isPrivate: rawProfile.isPrivate,
  });

  const bioEntities = extractBioEntities(
    rawProfile.bio,
    rawProfile.reels,
    rawProfile.highlights,
  );

  const allPersonaCards = buildPersonaInsightCards({
    handle: rawProfile.handle,
    isVerified: rawProfile.isVerified,
    isPrivate: rawProfile.isPrivate,
    followers: rawProfile.followers,
    following: rawProfile.following,
    reelsCount: rawProfile.reels.length,
    highlightsCount: rawProfile.highlights.length,
    avgViews: rawProfile.avgViews,
    engagementRate: rawProfile.engagementRate,
    benchmarks,
    authScore,
    interestTags,
    snapshotsCount: Math.max(1, snapshotHistory.length),
    followerDelta,
    followingDelta,
  });

  const visiblePersonaCards = unlocked
    ? allPersonaCards
    : allPersonaCards.slice(0, FREE_PREVIEW_PERSONA_CARDS);

  const visibleCrossPlatform = unlocked
    ? crossPlatformAll
    : crossPlatformAll.slice(0, FREE_PREVIEW_PLATFORMS);

  return {
    handle: rawProfile.handle,
    displayName: rawProfile.displayName,
    category: rawProfile.category,
    bio: rawProfile.bio || (rawProfile.isPrivate ? "Private Instagram account." : "Public Instagram profile."),
    avatarUrl: proxyIgMediaUrl(rawProfile.rawAvatarUrl),
    avatarBg: "linear-gradient(135deg, #635bff 0%, #8b5cf6 100%)",
    avatarInitials: initials,
    isVerified: rawProfile.isVerified,
    isPrivate: rawProfile.isPrivate,
    followers: rawProfile.followers,
    following: rawProfile.following,
    posts: rawProfile.reels.length,
    engagementRate: rawProfile.engagementRate,
    avgLikes: rawProfile.avgLikes,
    avgComments: rawProfile.avgComments,
    avgViews: rawProfile.avgViews,
    totalInteractionsSampled,
    authenticityScore: authScore.score,
    authenticityLabel: authScore.label,
    authenticitySignals: authScore.signals,
    followerDelta,
    followingDelta,
    baselineCapturedAt,
    weeklyNewFollows: followingDelta !== null && followingDelta > 0 ? followingDelta : 0,
    weeklyUnfollows: followingDelta !== null && followingDelta < 0 ? Math.abs(followingDelta) : 0,
    weeklyLikesDetected: totalInteractionsSampled,
    activeWindow: rawProfile.isPrivate ? "Private · Header Tracked" : "Live Snapshot",
    aiSummary,
    interestTags,
    reels: visibleReels,
    totalReelsCount: rawProfile.reels.length,
    lockedReelsCount: Math.max(0, rawProfile.reels.length - visibleReels.length),
    highlights: visibleHighlights,
    totalHighlightsCount: rawProfile.highlights.length,
    lockedHighlightsCount: Math.max(0, rawProfile.highlights.length - visibleHighlights.length),
    snapshotHistory,
    benchmarks,
    bioEntities,
    personaCards: visiblePersonaCards,
    totalPersonaCardsCount: allPersonaCards.length,
    lockedPersonaCardsCount: Math.max(0, allPersonaCards.length - visiblePersonaCards.length),
    crossPlatform: visibleCrossPlatform,
    totalCrossPlatformCount: crossPlatformAll.length,
    lockedCrossPlatformCount: Math.max(0, crossPlatformAll.length - visibleCrossPlatform.length),
    unlocked,
    tracked: Boolean(trackedRow),
    unlockCostCredits: UNLOCK_REPORT_CREDITS,
  };
}
