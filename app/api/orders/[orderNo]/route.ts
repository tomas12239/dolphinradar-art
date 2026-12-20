export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";
import { reconcilePendingAnywayOrder } from "@/lib/anyway-fulfillment";
import { reconcilePendingStripeOrder } from "@/lib/stripe-fulfillment";
import { reconcilePendingWhopOrder } from "@/lib/whop";
import { sbSelect, tableName, type SiteOrder, type SiteUser } from "@/lib/supabase-rest";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderNo: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { orderNo } = await context.params;
  if (!orderNo || !/^[A-Za-z0-9_-]{6,80}$/.test(orderNo)) {
    return Response.json({ error: "Invalid order number" }, { status: 400 });
  }
  const rows = await sbSelect<SiteOrder>(
    tableName("orders"),
    `order_no=eq.${encodeURIComponent(orderNo)}&user_uuid=eq.${encodeURIComponent(user.uuid)}&select=*&limit=1`,
  );
  let order = rows[0];
  if (!order) {
    return Response.json({ error: "Order not found" }, { status: 404 });
  }

  let latestUser: Pick<SiteUser, "email" | "credits_balance" | "plan_id"> = {
    email: user.email,
    credits_balance: user.credits_balance,
    plan_id: user.plan_id,
  };

  if (order.status !== "paid" && order.status !== "refunded") {
    try {
      let reconciled = false;
      if (order.payment_provider === "whop" || (!order.stripe_session_id && !order.anyway_checkout_session_id)) {
        const synced = await reconcilePendingWhopOrder(order);
        order = synced.order;
        reconciled = synced.reconciled;
      } else if (order.stripe_session_id) {
        const synced = await reconcilePendingStripeOrder(order);
        order = synced.order;
        reconciled = synced.reconciled;
      } else if (order.anyway_checkout_session_id) {
        const synced = await reconcilePendingAnywayOrder(order);
        order = synced.order;
        reconciled = synced.reconciled;
      }

      if (reconciled) {
        const refreshed = await sbSelect<SiteUser>(
          tableName("users"),
          `uuid=eq.${encodeURIComponent(user.uuid)}&select=email,credits_balance,plan_id&limit=1`,
        );
        if (refreshed[0]) {
          latestUser = {
            email: refreshed[0].email,
            credits_balance: refreshed[0].credits_balance,
            plan_id: refreshed[0].plan_id,
          };
        }
      }
    } catch (err) {
      console.error(
        "[Orders][Reconcile] non-fatal lookup error:",
        err instanceof Error ? err.message : err,
      );
    }
  }

  return Response.json(
    {
      order: {
        order_no: order.order_no,
        product_id: order.product_id,
        product_name: order.product_name,
        amount_cents: order.amount_cents,
        currency: order.currency,
        credits: order.credits,
        status: order.status,
        paid_at: order.paid_at,
        target_handle: order.target_handle || null,
        provider: order.payment_provider || order.provider || "whop",
      },
      user: latestUser,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
