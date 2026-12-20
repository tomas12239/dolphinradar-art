export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";
import {
  fetchLiveInstagramIntel,
  normalizeInstagramHandle,
  UNLOCK_REPORT_CREDITS,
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

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        {
          code: "auth_required",
          message: "Sign in with Google for 20 free credits or unlock instantly with the $4.99 Pass.",
        },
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
        { code: "service_unavailable", message: "Tracking workspace is temporarily unavailable." },
        { status: 503 },
      );
    }

    // Check idempotency: already unlocked for this user -> free re-access
    const existingTracked = await sbSelect<SiteTrackedAccount>(
      tableName("tracked_accounts"),
      `user_uuid=eq.${encodeURIComponent(user.uuid)}&handle=eq.${encodeURIComponent(handle)}&select=*&limit=1`,
    );
    if (existingTracked[0]?.unlocked_full) {
      const fullProfile = await fetchLiveInstagramIntel(handle, {
        userUuid: user.uuid,
        forceUnlocked: true,
      });
      return Response.json(
        {
          unlocked: true,
          alreadyUnlocked: true,
          creditsCharged: 0,
          creditsBalance: Number(user.credits_balance || 0),
          profile: fullProfile,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    // Fetch live profile first so we never charge credits for a non-existent handle
    const liveProfile = await fetchLiveInstagramIntel(handle, {
      userUuid: user.uuid,
      forceUnlocked: true,
    });
    if (!liveProfile) {
      return Response.json(
        {
          code: "profile_not_found",
          message: `We couldn't locate @${handle} on Instagram. No credits were deducted.`,
        },
        { status: 404 },
      );
    }

    const freshUsers = await sbSelect<SiteUser>(
      tableName("users"),
      `uuid=eq.${encodeURIComponent(user.uuid)}&select=uuid,credits_balance,plan_id&limit=1`,
    );
    const currentBalance = Number(freshUsers[0]?.credits_balance ?? user.credits_balance ?? 0);
    if (currentBalance < UNLOCK_REPORT_CREDITS) {
      return Response.json(
        {
          code: "insufficient_credits",
          required: UNLOCK_REPORT_CREDITS,
          creditsBalance: currentBalance,
          message: `You need ${UNLOCK_REPORT_CREDITS} credits to unlock @${handle}. Upgrade to unlock immediately.`,
        },
        { status: 402 },
      );
    }

    const now = new Date().toISOString();
    const transNo = `unlock_${user.uuid.slice(0, 12)}_${handle}`;

    // Atomic conditional deduction using current balance guard
    const nextBalance = currentBalance - UNLOCK_REPORT_CREDITS;
    const deducted = await sbUpdate<SiteUser>(
      tableName("users"),
      `uuid=eq.${encodeURIComponent(user.uuid)}&credits_balance=eq.${currentBalance}`,
      {
        credits_balance: nextBalance,
        updated_at: now,
      },
    );

    if (!deducted[0]) {
      return Response.json(
        {
          code: "balance_conflict",
          message: "Your credit balance updated concurrently. Please try again.",
        },
        { status: 409 },
      );
    }

    await sbInsert(
      tableName("credits"),
      {
        trans_no: transNo,
        user_uuid: user.uuid,
        trans_type: "report_unlock",
        credits: -UNLOCK_REPORT_CREDITS,
        order_no: null,
        created_at: now,
      },
      "resolution=ignore-duplicates,return=minimal",
    ).catch(() => {});

    await sbInsert(
      tableName("tracked_accounts"),
      {
        user_uuid: user.uuid,
        handle: liveProfile.handle,
        display_name: liveProfile.displayName,
        avatar_url: liveProfile.avatarUrl,
        initial_followers: liveProfile.followers,
        initial_following: liveProfile.following,
        latest_followers: liveProfile.followers,
        latest_following: liveProfile.following,
        latest_engagement_rate: liveProfile.engagementRate,
        unlocked_full: true,
        last_refreshed_at: now,
        created_at: now,
      },
      "resolution=merge-duplicates,return=minimal",
    );

    return Response.json(
      {
        unlocked: true,
        alreadyUnlocked: false,
        creditsCharged: UNLOCK_REPORT_CREDITS,
        creditsBalance: Number(deducted[0].credits_balance ?? nextBalance),
        profile: { ...liveProfile, unlocked: true, tracked: true },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[Reports][Unlock] error:", err instanceof Error ? err.message : err);
    return Response.json(
      { code: "unlock_error", message: "Unable to unlock report right now. Please try again." },
      { status: 500 },
    );
  }
}
