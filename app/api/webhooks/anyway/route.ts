export const runtime = "nodejs";

import {
  assertAnywayOrganization,
  fetchAnywayOrder,
  getAnywayApiKey,
  verifyAnywayWebhook,
} from "@/lib/anyway";
import {
  extractRemotePaymentFields,
  fulfillVerifiedAnywayOrder,
  type VerifiedAnywayPayment,
} from "@/lib/anyway-fulfillment";
import {
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteOrder,
  type SiteWebhookEvent,
} from "@/lib/supabase-rest";

type AnywayOrderPayload = {
  orderId?: string;
  orgId?: string;
  merchantReference?: string;
  checkoutSessionId?: string;
  merchantMetadata?: Record<string, string>;
  status?: string;
  amountCents?: number;
  currency?: string;
  customerEmail?: string;
  product?: { id?: string; name?: string };
  productId?: string;
  subscriptionId?: string;
  providerSubscriptionId?: string;
  createdAt?: string;
  updatedAt?: string;
};

type AnywayRefundPayload = {
  refundId?: string;
  orderId?: string;
  orgId?: string;
  merchantReference?: string;
  fullyRefunded?: boolean;
};

type AnywayEvent = {
  type?: string;
  timestamp?: string;
  data?: {
    order?: AnywayOrderPayload;
    refund?: AnywayRefundPayload;
    subscription?: Record<string, unknown>;
  };
};

export async function GET() {
  return Response.json(
    { ok: true, provider: "anyway" },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const eventId = req.headers.get("webhook-id") || "";

  try {
    await verifyAnywayWebhook({
      rawBody,
      webhookId: eventId,
      timestamp: req.headers.get("webhook-timestamp"),
      signature: req.headers.get("webhook-signature"),
    });
  } catch (err) {
    console.error(
      "[Anyway][Webhook] verification failed:",
      err instanceof Error ? err.message : err,
    );
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: AnywayEvent;
  try {
    event = JSON.parse(rawBody) as AnywayEvent;
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    if (eventId) {
      const seen = await sbSelect<SiteWebhookEvent>(
        tableName("webhook_events"),
        `event_id=eq.${encodeURIComponent(eventId)}&select=event_id&limit=1`,
      );
      if (seen[0]) {
        return Response.json({ received: true, duplicate: true }, { status: 200 });
      }
    }

    const eventType = event.type || "unknown";
    let matchedOrderNo: string | null = null;
    let matchedAnywayOrderId: string | null = null;

    if (eventType.startsWith("order.") && event.data?.order) {
      const payload = event.data.order;
      assertAnywayOrganization(payload.orgId);

      const reference =
        payload.merchantReference || payload.merchantMetadata?.merchant_reference || "";
      if (!reference) {
        return Response.json({ received: true, ignored: "no_reference" }, { status: 200 });
      }

      const orders = await sbSelect<SiteOrder>(
        tableName("orders"),
        `order_no=eq.${encodeURIComponent(reference)}&select=*&limit=1`,
      );
      const order = orders[0];
      if (!order) {
        return Response.json({ received: true, ignored: "other_site_order" }, { status: 200 });
      }

      matchedOrderNo = order.order_no;
      matchedAnywayOrderId = payload.orderId || null;

      if (eventType === "order.paid") {
        let verifiedFields: VerifiedAnywayPayment = {
          orderId: payload.orderId || null,
          orgId: payload.orgId,
          status: "PAID",
          amountCents: payload.amountCents,
          currency: payload.currency,
          productId: payload.product?.id || payload.productId || null,
          checkoutSessionId: payload.checkoutSessionId || null,
          merchantReference: reference,
          subscriptionId: payload.subscriptionId || payload.providerSubscriptionId || null,
        };

        if (getAnywayApiKey() && payload.orderId) {
          const remote = await fetchAnywayOrder(payload.orderId);
          verifiedFields = {
            ...verifiedFields,
            ...extractRemotePaymentFields(remote),
          };
        }

        await fulfillVerifiedAnywayOrder(order, verifiedFields);
        const guestBillingEmail = (payload.customerEmail || "").trim().toLowerCase();
        if (guestBillingEmail && guestBillingEmail.includes("@") && order.user_email?.includes("@guest.")) {
          await sbUpdate(
            tableName("orders"),
            `order_no=eq.${encodeURIComponent(order.order_no)}`,
            { user_email: guestBillingEmail, updated_at: new Date().toISOString() },
          ).catch(() => {});
        }
      } else if (order.status !== "paid" && order.status !== "refunded") {
        await sbUpdate(
          tableName("orders"),
          `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid&status=neq.refunded`,
          {
            anyway_order_id: payload.orderId || order.anyway_order_id,
            anyway_status: eventType === "order.failed" ? "failed" : eventType,
            updated_at: new Date().toISOString(),
          },
        );
      }
    } else if (eventType === "refund.succeeded" && event.data?.refund) {
      const refund = event.data.refund;
      if (refund.orgId) assertAnywayOrganization(refund.orgId);
      const query = refund.merchantReference
        ? `order_no=eq.${encodeURIComponent(refund.merchantReference)}&select=*&limit=1`
        : refund.orderId
          ? `anyway_order_id=eq.${encodeURIComponent(refund.orderId)}&select=*&limit=1`
          : "";
      if (query) {
        const orders = await sbSelect<SiteOrder>(tableName("orders"), query);
        const order = orders[0];
        if (order) {
          matchedOrderNo = order.order_no;
          matchedAnywayOrderId = refund.orderId || order.anyway_order_id || null;
          if (refund.fullyRefunded) {
            await sbUpdate(
              tableName("orders"),
              `order_no=eq.${encodeURIComponent(order.order_no)}`,
              {
                status: "refunded",
                anyway_status: "refunded",
                updated_at: new Date().toISOString(),
              },
            );
          }
        }
      }
    }

    if (eventId) {
      await sbInsert(
        tableName("webhook_events"),
        {
          event_id: eventId,
          event_type: eventType,
          order_no: matchedOrderNo,
          anyway_order_id: matchedAnywayOrderId,
          status: "processed",
          payload: event as unknown as Record<string, unknown>,
          processed_at: new Date().toISOString(),
        },
        "resolution=ignore-duplicates,return=minimal",
      );
    }

    return Response.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error(
      "[Anyway][Webhook] processing error:",
      err instanceof Error ? err.message : err,
    );
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
