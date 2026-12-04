import {
  assertAnywayOrganization,
  fetchAnywayCheckoutSession,
  fetchAnywayOrder,
  getAnywayApiKey,
  getAnywayProductConfig,
  type AnywayVerifiedOrder,
} from "@/lib/anyway";
import {
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteCredit,
  type SiteOrder,
  type SiteUser,
} from "@/lib/supabase-rest";

export interface VerifiedAnywayPayment {
  orderId?: string | null;
  orgId?: unknown;
  status?: string | null;
  amountCents?: number;
  currency?: string | null;
  productId?: string | null;
  checkoutSessionId?: string | null;
  merchantReference?: string | null;
  subscriptionId?: string | null;
}

function resolveExpectedProductId(order: SiteOrder): string {
  if (order.anyway_product_id) return order.anyway_product_id;
  try {
    return getAnywayProductConfig(order.product_id).productId;
  } catch {
    return "";
  }
}

export async function fulfillVerifiedAnywayOrder(
  order: SiteOrder,
  verified: VerifiedAnywayPayment,
): Promise<{ order: SiteOrder; newlyFulfilled: boolean }> {
  if (String(verified.status || "").toUpperCase() !== "PAID") {
    throw new Error(`Anyway order is not PAID: ${verified.status || "unknown"}`);
  }
  assertAnywayOrganization(verified.orgId);

  if (
    !verified.currency ||
    verified.currency.toUpperCase() !== order.currency.toUpperCase()
  ) {
    throw new Error("Currency mismatch");
  }
  if (
    typeof verified.amountCents !== "number" ||
    verified.amountCents !== order.amount_cents
  ) {
    throw new Error("Amount mismatch");
  }

  const expectedProductId = resolveExpectedProductId(order);
  if (expectedProductId && verified.productId && verified.productId !== expectedProductId) {
    throw new Error("Product mismatch");
  }
  if (
    order.anyway_checkout_session_id &&
    verified.checkoutSessionId &&
    verified.checkoutSessionId !== order.anyway_checkout_session_id
  ) {
    throw new Error("Checkout session mismatch");
  }
  if (verified.merchantReference && verified.merchantReference !== order.order_no) {
    throw new Error("Merchant reference mismatch");
  }

  if (order.status === "paid" || order.status === "refunded") {
    return { order, newlyFulfilled: false };
  }

  const now = new Date().toISOString();
  // Atomic conditional transition prevents double-credit race between webhook and return-page reconciliation.
  const updatedRows = await sbUpdate<SiteOrder>(
    tableName("orders"),
    `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid&status=neq.refunded`,
    {
      status: "paid",
      anyway_order_id: verified.orderId || order.anyway_order_id,
      anyway_subscription_id: verified.subscriptionId || order.anyway_subscription_id,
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
    // Secondary idempotency barrier: only increment user balance if the unique ledger row was newly inserted.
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
        `uuid=eq.${encodeURIComponent(order.user_uuid)}&select=uuid,credits_balance&limit=1`,
      );
      const currentBalance = users[0]?.credits_balance ?? 0;
      await sbUpdate(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(order.user_uuid)}`,
        {
          credits_balance: currentBalance + order.credits,
          plan_id: order.product_id,
          updated_at: now,
        },
      );
    }
  }

  return { order: updatedOrder, newlyFulfilled: true };
}

export function extractRemotePaymentFields(remote: AnywayVerifiedOrder): VerifiedAnywayPayment {
  return {
    orderId: remote.orderId || remote.id || null,
    orgId: remote.orgId,
    status: remote.status,
    amountCents:
      typeof remote.amountCents === "number" ? remote.amountCents : undefined,
    currency: remote.currency,
    productId: remote.product?.id || remote.productId || null,
    checkoutSessionId: remote.checkoutSessionId || null,
    merchantReference: remote.merchantReference || null,
    subscriptionId: remote.subscriptionId || remote.providerSubscriptionId || null,
  };
}

/**
 * Dual-insurance fallback for /pay-success/[orderNo] polling:
 * Resolves authoritative order via GET /v1/checkout-sessions/{id} -> GET /v1/orders/{orderId}.
 * Requires Merchant API order status === "PAID" and full field verification before granting credits.
 */
export async function reconcilePendingAnywayOrder(
  order: SiteOrder,
): Promise<{ order: SiteOrder; reconciled: boolean }> {
  if (
    order.status === "paid" ||
    order.status === "refunded" ||
    !order.anyway_checkout_session_id ||
    !getAnywayApiKey()
  ) {
    return { order, reconciled: false };
  }

  const session = await fetchAnywayCheckoutSession(order.anyway_checkout_session_id);
  const remoteOrderId = session.orderId || order.anyway_order_id || "";
  if (!remoteOrderId) {
    if (
      String(session.status || "").toUpperCase() === "EXPIRED" &&
      order.anyway_status !== "expired"
    ) {
      await sbUpdate(
        tableName("orders"),
        `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid&status=neq.refunded`,
        {
          anyway_status: "expired",
          updated_at: new Date().toISOString(),
        },
      ).catch(() => {});
    }
    return { order, reconciled: false };
  }

  const remote = await fetchAnywayOrder(remoteOrderId);
  if (String(remote.status || "").toUpperCase() !== "PAID") {
    return { order, reconciled: false };
  }

  const result = await fulfillVerifiedAnywayOrder(
    order,
    extractRemotePaymentFields(remote),
  );
  return { order: result.order, reconciled: result.newlyFulfilled };
}
