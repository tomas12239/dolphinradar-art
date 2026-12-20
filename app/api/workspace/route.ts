export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";
import { normalizeInstagramHandle } from "@/lib/instagram-live";
import {
  isSupabaseConfigured,
  sbDelete,
  sbSelect,
  tableName,
  type SiteCredit,
  type SiteTrackedAccount,
} from "@/lib/supabase-rest";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { authenticated: false, user: null, watchlist: [], creditsLog: [] },
      { status: 200 },
    );
  }
  if (!isSupabaseConfigured()) {
    return Response.json(
      { authenticated: true, user, watchlist: [], creditsLog: [] },
      { status: 200 },
    );
  }

  try {
    const [tracked, creditsLog] = await Promise.all([
      sbSelect<SiteTrackedAccount>(
        tableName("tracked_accounts"),
        `user_uuid=eq.${encodeURIComponent(user.uuid)}&order=last_refreshed_at.desc&limit=50`,
      ),
      sbSelect<SiteCredit>(
        tableName("credits"),
        `user_uuid=eq.${encodeURIComponent(user.uuid)}&order=created_at.desc&limit=20`,
      ),
    ]);
    const watchlist = tracked.map((row) => ({
      id: row.id || `${row.user_uuid}_${row.handle}`,
      handle: row.handle,
      display_name: row.display_name,
      last_followers: Number(row.latest_followers || 0),
      last_following: Number(row.latest_following || 0),
      last_engagement_rate: Number(row.latest_engagement_rate || 0),
      followers_delta: Number(row.latest_followers || 0) - Number(row.initial_followers || 0),
      following_delta: Number(row.latest_following || 0) - Number(row.initial_following || 0),
      last_checked_at: row.last_refreshed_at || row.created_at || new Date().toISOString(),
    }));
    return Response.json(
      { authenticated: true, user, watchlist, creditsLog },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[Workspace][GET] error:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Failed to load workspace" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const handle = normalizeInstagramHandle(url.searchParams.get("handle") || "");
  if (!handle) {
    return Response.json({ error: "Invalid handle" }, { status: 400 });
  }
  try {
    await sbDelete(
      tableName("tracked_accounts"),
      `user_uuid=eq.${encodeURIComponent(user.uuid)}&handle=eq.${encodeURIComponent(handle)}`,
    );
    return Response.json({ ok: true, handle }, { status: 200 });
  } catch (err) {
    console.error("[Workspace][DELETE] error:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Failed to remove tracked profile" }, { status: 500 });
  }
}
