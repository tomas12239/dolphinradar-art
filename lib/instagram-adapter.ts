import type { LiveInstagramProfile } from "@/lib/instagram-live";
import type { DemoProfileReport, EngagementItem, InterestTag } from "@/lib/sample-data";

export interface AdaptedLivePayload {
  unlocked: boolean;
  profile: LiveInstagramProfile & DemoProfileReport;
  meta: {
    avatarUrl: string | null;
    isVerified: boolean;
    isPrivate: boolean;
    avgLikes: number;
    avgComments: number;
    avgPlays: number;
    followersDelta: number;
    followingDelta: number;
    snapshotsCount: number;
    firstTrackedAt: string | null;
    totalReels: number;
    totalTopics: number;
    highlightsCount: number;
    reels: Array<{
      code: string;
      url: string;
      coverUrl: string | null;
      likes: number;
      comments: number;
      plays: number;
      caption: string;
      takenAt: string | null;
    }>;
    highlights: Array<{
      id: string;
      title: string;
      coverUrl: string | null;
    }>;
    lockedReelsCount: number;
    lockedTopicsCount: number;
  };
}

export function adaptLiveProfilePayload(live: LiveInstagramProfile): AdaptedLivePayload {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const reels = Array.isArray(live.reels) ? live.reels : [];
  const highlights = Array.isArray(live.highlights) ? live.highlights : [];
  const tags = Array.isArray(live.interestTags) ? live.interestTags : [];

  const recentEngagements: EngagementItem[] = reels.map((reel, idx) => ({
    topic: reel.caption
      ? reel.caption.split(/\n/)[0].slice(0, 64)
      : `Public Reel #${idx + 1} (@${live.handle})`,
    targetHandle: `@${live.handle}`,
    type: "Reel Interaction",
    detectedAt: `${reel.likeCount.toLocaleString("en-US")} likes · ${reel.commentCount.toLocaleString("en-US")} comments${reel.playCount > 0 ? ` · ${reel.playCount.toLocaleString("en-US")} plays` : ""}`,
    snippet: reel.caption || `View original public Instagram reel: ${reel.url}`,
  }));

  const interestCloud: InterestTag[] =
    tags.length > 0
      ? tags.map((label, idx) => ({
          label,
          weight: Math.max(42, 94 - idx * 6),
          trend: idx < 2 ? "rising" : idx < 4 ? "new" : "steady",
        }))
      : [
          { label: live.category || "Public Profile", weight: 82, trend: "steady" },
          { label: "Reels & Media", weight: 68, trend: "rising" },
        ];

  const weeklyActivity =
    reels.length > 0
      ? days.map((day, idx) => {
          const item = reels[idx % reels.length];
          const baseAvg = Math.max(live.avgLikes / 12, 1);
          const scaled = Math.max(1, Math.min(999, Math.round(item.likeCount / baseAvg)));
          return {
            day,
            follows: idx % 3 === 0 ? 2 : 1,
            likes: scaled,
            comments: Math.min(999, item.commentCount),
          };
        })
      : [];

  const visibleTopics = live.unlocked ? interestCloud : interestCloud.slice(0, 3);
  const lockedTopicsCount = live.unlocked ? 0 : Math.max(0, interestCloud.length - 3);

  const profile: LiveInstagramProfile & DemoProfileReport = {
    ...live,
    weeklyActivity,
    recentFollows: [],
    recentEngagements,
    interestCloud: visibleTopics,
  };

  return {
    unlocked: Boolean(live.unlocked),
    profile,
    meta: {
      avatarUrl: live.avatarUrl || null,
      isVerified: Boolean(live.isVerified),
      isPrivate: Boolean(live.isPrivate),
      avgLikes: Number(live.avgLikes || 0),
      avgComments: Number(live.avgComments || 0),
      avgPlays: Number(live.avgViews || 0),
      followersDelta: Number(live.followerDelta || 0),
      followingDelta: Number(live.followingDelta || 0),
      snapshotsCount: Array.isArray(live.snapshotHistory) ? Math.max(1, live.snapshotHistory.length) : 1,
      firstTrackedAt: live.baselineCapturedAt || null,
      totalReels: Number(live.totalReelsCount || reels.length),
      totalTopics: interestCloud.length,
      highlightsCount: Number(live.totalHighlightsCount || highlights.length),
      reels: reels.map((r) => ({
        code: r.code,
        url: r.url,
        coverUrl: r.cover || null,
        likes: r.likeCount,
        comments: r.commentCount,
        plays: r.playCount,
        caption: r.caption,
        takenAt: null,
      })),
      highlights: highlights.map((h) => ({
        id: h.id,
        title: h.title,
        coverUrl: h.cover || null,
      })),
      lockedReelsCount: Number(live.lockedReelsCount || 0),
      lockedTopicsCount,
    },
  };
}
