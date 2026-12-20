export const runtime = "nodejs";

import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth-session";
import {
  fetchLiveInstagramIntel,
  normalizeInstagramHandle,
  UNLOCK_REPORT_CREDITS,
} from "@/lib/instagram-live";
import { adaptLiveProfilePayload } from "@/lib/instagram-adapter";
import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteTrackedAccount,
  type SiteUser,
} from "@/lib/supabase-rest";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { code: "unauthorized", message: "Sign in or activate a plan to unlock deep reports." },
      { status: 401 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as { handle?: string };
  const handle = normalizeInstagramHandle(body.handle || "");
  if (!handle) {
    return Response.json(
      { code: "invalid_handle", message: "Please enter a valid Instagram username." },
      { status: 400 },
    );
  }

  if (!isSupabaseConfigured()) {
    return Response.json(
      { code: "unavailable", message: "Workspace storage is unavailable." },
      { status: 503 },
    );
  }

  const freshUsers = await sbSelect<SiteUser>(
    tableName("users"),
    `uuid=eq.${encodeURIComponent(user.uuid)}&select=*&limit=1`,
  );
  const currentUser = freshUsers[0] || user;
  if ((currentUser.credits_balance || 0) < UNLOCK_REPORT_CREDITS) {
    return Response.json(
      {
        code: "insufficient_credits",
        required: UNLOCK_REPORT_CREDITS,
        balance: currentUser.credits_balance || 0,
        message: "Not enough credits. Upgrade your plan to unlock deep scans and tracking.",
      },
      { status: 402 },
    );
  }

  const live = await fetchLiveInstagramIntel(handle, {
    userUuid: currentUser.uuid,
    forceRefresh: true,
    forceUnlocked: true,
  });
  if (!live) {
    return Response.json(
      { code: "not_found", message: `Could not retrieve public Instagram data for @${handle}.` },
      { status: 404 },
    );
  }

  // Re-read fresh balance immediately before atomic CAS decrement so concurrent requests cannot double-spend or overwrite
  const latestRows = await sbSelect<SiteUser>(
    tableName("users"),
    `uuid=eq.${encodeURIComponent(currentUser.uuid)}&select=uuid,credits_balance&limit=1`,
  );
  const freshBalance = Number(latestRows[0]?.credits_balance ?? currentUser.credits_balance ?? 0);
  if (freshBalance < UNLOCK_REPORT_CREDITS) {
    return Response.json(
      {
        code: "insufficient_credits",
        required: UNLOCK_REPORT_CREDITS,
        balance: freshBalance,
        message: "Not enough credits. Upgrade your plan to continue.",
      },
      { status: 402 },
    );
  }

  const now = new Date().toISOString();
  const nextBalance = freshBalance - UNLOCK_REPORT_CREDITS;
  const updatedUsers = await sbUpdate<SiteUser>(
    tableName("users"),
    `uuid=eq.${encodeURIComponent(currentUser.uuid)}&credits_balance=eq.${freshBalance}`,
    {
      credits_balance: nextBalance,
      updated_at: now,
    },
  );
  if (!updatedUsers[0]) {
    return Response.json(
      {
        code: "balance_conflict",
        message: "Your credit balance changed while scanning. Please retry.",
      },
      { status: 409 },
    );
  }

  await sbInsert(
    tableName("credits"),
    {
      trans_no: `scan_${randomUUID().slice(0, 12)}`,
      user_uuid: currentUser.uuid,
      trans_type: "deep_report_scan",
      credits: -UNLOCK_REPORT_CREDITS,
      order_no: null,
      created_at: now,
    },
    "return=minimal",
  ).catch(() => {});

  const existing = await sbSelect<SiteTrackedAccount>(
    tableName("tracked_accounts"),
    `user_uuid=eq.${encodeURIComponent(currentUser.uuid)}&handle=eq.${encodeURIComponent(live.handle)}&select=*&limit=1`,
  );
  if (existing[0]) {
    await sbUpdate(
      tableName("tracked_accounts"),
      `user_uuid=eq.${encodeURIComponent(currentUser.uuid)}&handle=eq.${encodeURIComponent(live.handle)}`,
      {
        display_name: live.displayName.slice(0, 120),
        avatar_url: live.avatarUrl || "",
        latest_followers: live.followers,
        latest_following: live.following,
        latest_engagement_rate: live.engagementRate,
        unlocked_full: true,
        last_refreshed_at: now,
      },
    );
  } else {
    await sbInsert(
      tableName("tracked_accounts"),
      {
        user_uuid: currentUser.uuid,
        handle: live.handle,
        display_name: live.displayName.slice(0, 120),
        avatar_url: live.avatarUrl || "",
        initial_followers: live.followers,
        initial_following: live.following,
        latest_followers: live.followers,
        latest_following: live.following,
        latest_engagement_rate: live.engagementRate,
        unlocked_full: true,
        last_refreshed_at: now,
        created_at: now,
      },
      "return=minimal",
    );
  }

  const adapted = adaptLiveProfilePayload(live);
  return Response.json(
    {
      ok: true,
      unlocked: true,
      credits_spent: UNLOCK_REPORT_CREDITS,
      credits_balance: updatedUsers[0].credits_balance,
      profile: adapted.profile,
      meta: adapted.meta,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
