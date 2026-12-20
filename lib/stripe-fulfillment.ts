import {
  DOLPHINRADAR_SITE_KEY,
  getStripeSecretKey,
  verifyStripeCheckoutSessionPaid,
} from "@/lib/stripe-protocol";
import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteCredit,
  type SiteOrder,
  type SiteSnapshot,
  type SiteTrackedAccount,
  type SiteUser,
} from "@/lib/supabase-rest";
import { normalizeInstagramHandle } from "@/lib/instagram-live";

export interface VerifiedStripeFulfillmentInput {
  sessionId: string;
  paymentIntentId: string;
  customerEmail: string | null;
}

/**
 * Safely ensures `(userUuid, targetHandle)` exists and has `unlocked_full = true`
 * using explicit select -> update/insert (never relying on implicit PostgREST on_conflict).
 */
export async function ensureTrackedAccountUnlocked(
  userUuid: string,
  rawTargetHandle: string | null | undefined,
  nowIso = new Date().toISOString(),
): Promise<void> {
  const targetHandle = normalizeInstagramHandle(rawTargetHandle || "");
  if (!targetHandle || !userUuid || !isSupabaseConfigured()) return;

  try {
    const [existing, snaps] = await Promise.all([
      sbSelect<SiteTrackedAccount>(
        tableName("tracked_accounts"),
        `user_uuid=eq.${encodeURIComponent(userUuid)}&handle=eq.${encodeURIComponent(targetHandle)}&select=id,handle,unlocked_full&limit=1`,
      ).catch(() => []),
      sbSelect<SiteSnapshot>(
        tableName("snapshots"),
        `handle=eq.${encodeURIComponent(targetHandle)}&select=handle,display_name,avatar_url,followers,following,engagement_rate&order=captured_at.desc&limit=1`,
      ).catch(() => []),
    ]);

    const s = snaps[0];
    if (existing[0]) {
      const patch: Record<string, unknown> = {
        unlocked_full: true,
        last_refreshed_at: nowIso,
      };
      if (s) {
        patch.display_name = s.display_name || targetHandle;
        patch.avatar_url = s.avatar_url || "";
        patch.latest_followers = Number(s.followers || 0);
        patch.latest_following = Number(s.following || 0);
        patch.latest_engagement_rate = Number(s.engagement_rate || 0);
      }
      await sbUpdate(
        tableName("tracked_accounts"),
        `user_uuid=eq.${encodeURIComponent(userUuid)}&handle=eq.${encodeURIComponent(targetHandle)}`,
        patch,
      );
    } else {
      await sbInsert(
        tableName("tracked_accounts"),
        {
          user_uuid: userUuid,
          handle: targetHandle,
          display_name: s?.display_name || targetHandle,
          avatar_url: s?.avatar_url || "",
          initial_followers: Number(s?.followers || 0),
          initial_following: Number(s?.following || 0),
          latest_followers: Number(s?.followers || 0),
          latest_following: Number(s?.following || 0),
          latest_engagement_rate: Number(s?.engagement_rate || 0),
          unlocked_full: true,
          last_refreshed_at: nowIso,
          created_at: nowIso,
        },
        "return=minimal",
      );
    }
  } catch (err) {
    console.warn(
      "[Fulfillment] tracked_accounts unlock warning:",
      err instanceof Error ? err.message : err,
    );
  }
}

export async function fulfillVerifiedStripeOrder(
  order: SiteOrder,
  verified: VerifiedStripeFulfillmentInput,
): Promise<{ order: SiteOrder; newlyFulfilled: boolean }> {
  if (order.status === "paid" || order.status === "refunded") {
    return { order, newlyFulfilled: false };
  }

  const now = new Date().toISOString();
  const updatedRows = await sbUpdate<SiteOrder>(
    tableName("orders"),
    `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid&status=neq.refunded`,
    {
      status: "paid",
      provider: "stripe",
      payment_provider: "stripe",
      stripe_session_id: verified.sessionId || order.stripe_session_id,
      stripe_payment_intent_id: verified.paymentIntentId || order.stripe_payment_intent_id,
      anyway_status: "paid",
      paid_at: now,
      updated_at: now,
    },
  );

  const updatedOrder = updatedRows[0];
  if (!updatedOrder) {
    const fresh = await sbSelect<SiteOrder>(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(order.order_no)}&select=*&limit=1`,
    );
    return { order: fresh[0] || order, newlyFulfilled: false };
  }

  if (order.credits > 0) {
    const insertedCredits = await sbInsert<SiteCredit>(
      tableName("credits"),
      {
        trans_no: `order_${order.order_no}`,
        user_uuid: order.user_uuid,
        trans_type: "plan_purchase",
        credits: order.credits,
        order_no: order.order_no,
        created_at: now,
      },
      "resolution=ignore-duplicates,return=representation",
    );

    if (insertedCredits.length > 0) {
      const users = await sbSelect<SiteUser>(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(order.user_uuid)}&select=uuid,email,signin_provider,credits_balance&limit=1`,
      );
      const u = users[0];
      const currentBalance = Number(u?.credits_balance ?? 0);

      // Step 1: Always grant paid credits & plan upgrade first so email collision can never drop paid credits
      await sbUpdate(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(order.user_uuid)}`,
        {
          credits_balance: currentBalance + order.credits,
          plan_id: order.product_id,
          updated_at: now,
        },
      );

      // Step 2: Best-effort promote guest email only if no existing account owns it
      if (
        verified.customerEmail &&
        u?.signin_provider === "guest" &&
        u.email.endsWith("@guest.dolphinradar.art")
      ) {
        try {
          const collision = await sbSelect<SiteUser>(
            tableName("users"),
            `email=eq.${encodeURIComponent(verified.customerEmail)}&select=uuid&limit=1`,
          );
          if (collision.length === 0) {
            await sbUpdate(
              tableName("users"),
              `uuid=eq.${encodeURIComponent(order.user_uuid)}`,
              { email: verified.customerEmail, updated_at: now },
            );
          }
        } catch {
          // Non-fatal: credits are already granted
        }
      }
    }
  }

  await ensureTrackedAccountUnlocked(order.user_uuid, order.target_handle, now);

  return { order: updatedOrder, newlyFulfilled: true };
}

export async function reconcilePendingStripeOrder(
  order: SiteOrder,
): Promise<{ order: SiteOrder; reconciled: boolean }> {
  const secretKey = getStripeSecretKey();
  const sessionId = (order.stripe_session_id || "").trim();
  if (
    order.status === "paid" ||
    order.status === "refunded" ||
    !sessionId.startsWith("cs_") ||
    !secretKey.startsWith("sk_")
  ) {
    return { order, reconciled: false };
  }

  const check = await verifyStripeCheckoutSessionPaid({
    secretKey,
    sessionId,
    expectedOrderNo: order.order_no,
    expectedSiteKey: DOLPHINRADAR_SITE_KEY,
    expectedAmountCents: Number(order.amount_cents || 0),
    expectedCurrency: order.currency || "USD",
  });

  if (check.paid) {
    const fulfilled = await fulfillVerifiedStripeOrder(order, {
      sessionId: check.sessionId,
      paymentIntentId: check.paymentIntentId,
      customerEmail: check.customerEmail,
    });
    return { order: fulfilled.order, reconciled: fulfilled.newlyFulfilled };
  }

  if (check.expired && order.anyway_status !== "expired") {
    await sbUpdate(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid`,
      { anyway_status: "expired", updated_at: new Date().toISOString() },
    ).catch(() => {});
  }

  return { order, reconciled: false };
}

export async function reconcileUserPendingStripeOrders(
  userUuid: string,
): Promise<boolean> {
  if (!userUuid || !isSupabaseConfigured() || !getStripeSecretKey().startsWith("sk_")) {
    return false;
  }
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const pending = await sbSelect<SiteOrder>(
      tableName("orders"),
      `user_uuid=eq.${encodeURIComponent(userUuid)}&status=eq.created&provider=eq.stripe&stripe_session_id=not.is.null&created_at=gte.${encodeURIComponent(cutoff)}&order=created_at.desc&limit=3`,
    );
    let anyReconciled = false;
    for (const ord of pending) {
      const res = await reconcilePendingStripeOrder(ord);
      if (res.reconciled) anyReconciled = true;
    }
    return anyReconciled;
  } catch {
    return false;
  }
}
