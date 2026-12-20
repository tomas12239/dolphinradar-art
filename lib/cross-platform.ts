export type CrossPlatformStatus = "verified_found" | "not_found" | "direct_check";

export interface CrossPlatformMatch {
  platform: string;
  slug: string;
  handle: string;
  profileUrl: string;
  status: CrossPlatformStatus;
  statusLabel: string;
  note: string;
}

function sanitizeHandle(raw: string): string {
  const cleaned = (raw || "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 30);
  if (!cleaned || /^\.+$/.test(cleaned)) return "";
  return cleaned;
}

async function probeHeadStatus(url: string, timeoutMs = 2200): Promise<number | null> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.status;
  } catch {
    return null;
  }
}

/**
 * Checks handle presence across 7 major social platforms (surpassing 5-platform competitors).
 * Only platforms with reliable HTTP 200 vs 404 semantics (YouTube, GitHub) report `verified_found` / `not_found`;
 * platforms behind anti-bot 200/403 walls honestly return `direct_check` with an exact profile verification link.
 */
export async function checkCrossPlatformHandles(rawHandle: string): Promise<CrossPlatformMatch[]> {
  const handle = sanitizeHandle(rawHandle);
  if (!handle) return [];

  const ytUrl = `https://www.youtube.com/@${encodeURIComponent(handle)}`;
  const ghUrl = `https://github.com/${encodeURIComponent(handle)}`;

  const [ytStatus, ghStatus] = await Promise.all([
    probeHeadStatus(ytUrl),
    probeHeadStatus(ghUrl),
  ]);

  const mapHttp = (code: number | null): { status: CrossPlatformStatus; label: string } => {
    if (code === 200) return { status: "verified_found", label: "Active Profile Verified" };
    if (code === 404) return { status: "not_found", label: "Not Found on Handle" };
    return { status: "direct_check", label: "Direct Profile Lookup" };
  };

  const yt = mapHttp(ytStatus);
  const gh = mapHttp(ghStatus);

  return [
    {
      platform: "Threads",
      slug: "threads",
      handle: `@${handle}`,
      profileUrl: `https://www.threads.net/@${encodeURIComponent(handle)}`,
      status: "direct_check",
      statusLabel: "Meta IG-Linked Handle",
      note: "Threads shares Instagram handles natively via Meta Accounts Center.",
    },
    {
      platform: "YouTube",
      slug: "youtube",
      handle: `@${handle}`,
      profileUrl: ytUrl,
      status: yt.status,
      statusLabel: yt.label,
      note:
        yt.status === "verified_found"
          ? "Live HTTP check confirmed an active public YouTube channel on this exact handle."
          : yt.status === "not_found"
            ? "No public YouTube channel currently responds on this exact @handle."
            : "Open YouTube handle directly to verify linked video channel.",
    },
    {
      platform: "TikTok",
      slug: "tiktok",
      handle: `@${handle}`,
      profileUrl: `https://www.tiktok.com/@${encodeURIComponent(handle)}`,
      status: "direct_check",
      statusLabel: "Direct Profile Lookup",
      note: "Check matching short-form video creator handle on TikTok.",
    },
    {
      platform: "X (Twitter)",
      slug: "x",
      handle: `@${handle}`,
      profileUrl: `https://x.com/${encodeURIComponent(handle)}`,
      status: "direct_check",
      statusLabel: "Direct Profile Lookup",
      note: "Verify matching handle for public posts, replies & bio links on X.",
    },
    {
      platform: "Snapchat",
      slug: "snapchat",
      handle: handle,
      profileUrl: `https://www.snapchat.com/add/${encodeURIComponent(handle)}`,
      status: "direct_check",
      statusLabel: "Direct Profile Lookup",
      note: "Check public Snapchat creator profile & Stories handle.",
    },
    {
      platform: "Pinterest",
      slug: "pinterest",
      handle: handle,
      profileUrl: `https://www.pinterest.com/${encodeURIComponent(handle)}/`,
      status: "direct_check",
      statusLabel: "Direct Profile Lookup",
      note: "Check matching public boards, pins & aesthetic collections on Pinterest.",
    },
    {
      platform: "GitHub",
      slug: "github",
      handle: handle,
      profileUrl: ghUrl,
      status: gh.status,
      statusLabel: gh.label,
      note:
        gh.status === "verified_found"
          ? "Live HTTP check confirmed a matching public GitHub profile or organization."
          : gh.status === "not_found"
            ? "No public GitHub profile currently exists under this exact handle."
            : "Open GitHub handle directly to verify public developer or brand profile.",
    },
  ];
}
