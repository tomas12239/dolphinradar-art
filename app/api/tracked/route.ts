export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";
import {
  fetchLiveInstagramIntel,
  normalizeInstagramHandle,
  REFRESH_SNAPSHOT_CREDITS,
} from "@/lib/instagram-live";
import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteTrackedAccount,
  type SiteUser,
} from "@/lib/supabase-rest";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !isSupabaseConfigured()) {
    return Response.json(
      { authenticated: false, creditsBalance: 0, tracked: [] },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  const tracked = await sbSelect<SiteTrackedAccount>(
    tableName("tracked_accounts"),
    `user_uuid=eq.${encodeURIComponent(user.uuid)}&select=*&order=last_refreshed_at.desc&limit=50`,
  ).catch(() => []);

  return Response.json(
    {
      authenticated: true,
      isGuest: user.signin_provider === "guest",
      creditsBalance: Number(user.credits_balance || 0),
      planId: user.plan_id,
      tracked,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { handle?: string };
  const handle = normalizeInstagramHandle(body.handle || "");
  if (!handle) {
    return Response.json({ error: "Invalid handle" }, { status: 400 });
  }

  const rows = await sbSelect<SiteTrackedAccount>(
    tableName("tracked_accounts"),
    `user_uuid=eq.${encodeURIComponent(user.uuid)}&handle=eq.${encodeURIComponent(handle)}&select=*&limit=1`,
  );
  const tracked = rows[0];
  if (!tracked) {
    return Response.json({ error: "Account not in watchlist" }, { status: 404 });
  }

  const lastRefreshedMs = tracked.last_refreshed_at
    ? Date.now() - new Date(tracked.last_refreshed_at).getTime()
    : Number.POSITIVE_INFINITY;
  const chargeCredits = lastRefreshedMs > 60 * 60 * 1000 ? REFRESH_SNAPSHOT_CREDITS : 0;

  let nextBalance = Number(user.credits_balance || 0);
  if (chargeCredits > 0) {
    if (nextBalance < chargeCredits) {
      return Response.json(
        {
          code: "insufficient_credits",
          required: chargeCredits,
          creditsBalance: nextBalance,
          message: `You need ${chargeCredits} credits to refresh @${handle}.`,
        },
        { status: 402 },
      );
    }
    const now = new Date().toISOString();
    const updated = await sbUpdate<SiteUser>(
      tableName("users"),
      `uuid=eq.${encodeURIComponent(user.uuid)}&credits_balance=eq.${nextBalance}`,
      { credits_balance: nextBalance - chargeCredits, updated_at: now },
    );
    if (!updated[0]) {
      return Response.json({ error: "Balance conflict, please retry" }, { status: 409 });
    }
    nextBalance = Number(updated[0].credits_balance);
    await sbInsert(
      tableName("credits"),
      {
        trans_no: `refresh_${user.uuid.slice(0, 10)}_${handle}_${Date.now().toString(36)}`,
        user_uuid: user.uuid,
        trans_type: "snapshot_refresh",
        credits: -chargeCredits,
        order_no: null,
        created_at: now,
      },
      "return=minimal",
    ).catch(() => {});
  }

  const profile = await fetchLiveInstagramIntel(handle, {
    userUuid: user.uuid,
    forceRefresh: true,
    forceUnlocked: true,
  });

  return Response.json(
    {
      refreshed: Boolean(profile),
      creditsCharged: chargeCredits,
      creditsBalance: nextBalance,
      profile,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
