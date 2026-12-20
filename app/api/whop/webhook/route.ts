export const runtime = "nodejs";

import {
  extractWhopMetadata,
  fulfillWhopPaidOrder,
  getPaymentProjectSlug,
  getWhopWebhookSecret,
  verifyWhopWebhookSignature,
  type WhopPaymentData,
} from "@/lib/whop";
import {
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteOrder,
} from "@/lib/supabase-rest";

interface WhopWebhookEnvelope {
  id?: string;
  type?: string;
  action?: string;
  data?: WhopPaymentData & {
    payment?: WhopPaymentData;
    payment_id?: string;
  };
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const webhookId = req.headers.get("webhook-id");
  const webhookTimestamp = req.headers.get("webhook-timestamp");
  const webhookSignature = req.headers.get("webhook-signature");

  const secret = getWhopWebhookSecret();
  if (!secret) {
    console.error("[Whop][Webhook] WHOP_WEBHOOK_SECRET is missing");
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const valid = verifyWhopWebhookSignature(
    rawBody,
    { webhookId, webhookTimestamp, webhookSignature },
    secret,
  );
  if (!valid) {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let envelope: WhopWebhookEnvelope;
  try {
    envelope = JSON.parse(rawBody) as WhopWebhookEnvelope;
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = String(envelope.type || envelope.action || "").trim().toLowerCase();
  const eventId = String(envelope.id || webhookId || `whop_${Date.now()}`);
  const data: WhopPaymentData = envelope.data?.payment || envelope.data || {};
  const meta = extractWhopMetadata(data);

  // Strict multi-site project isolation check
  const expectedProject = getPaymentProjectSlug();
  if (meta.project && meta.project.toLowerCase() !== expectedProject) {
    return Response.json({ received: true, ignored: true, reason: "project_mismatch" }, { status: 200 });
  }

  try {
    const orderNo = meta.orderNo || "";
    const existingLog = await sbSelect<{ event_id: string }>(
      tableName("webhook_events"),
      `event_id=eq.${encodeURIComponent(eventId)}&select=event_id&limit=1`,
    );
    if (existingLog.length > 0) {
      return Response.json({ received: true, duplicate: true }, { status: 200 });
    }

    if (eventType === "payment.succeeded" || eventType === "payment_succeeded") {
      if (orderNo) {
        const orders = await sbSelect<SiteOrder>(
          tableName("orders"),
          `order_no=eq.${encodeURIComponent(orderNo)}&select=*&limit=1`,
        );
        if (orders[0]) {
          await fulfillWhopPaidOrder(orders[0], data, eventId);
        }
      }
    } else if (eventType === "payment.failed" || eventType === "payment_failed") {
      if (orderNo) {
        await sbUpdate(
          tableName("orders"),
          `order_no=eq.${encodeURIComponent(orderNo)}&status=neq.paid`,
          {
            anyway_status: "failed",
            error_message: "Whop payment failed",
            updated_at: new Date().toISOString(),
          },
        );
      }
    } else if (eventType === "refund.created") {
      const paymentId = data.id || envelope.data?.payment_id || "";
      if (paymentId) {
        await sbUpdate(
          tableName("orders"),
          `provider_transaction_id=eq.${encodeURIComponent(paymentId)}`,
          {
            status: "refunded",
            updated_at: new Date().toISOString(),
          },
        );
      }
    } else if (eventType === "membership.deactivated") {
      const subId = data.id || data.membership?.id || data.membership_id || "";
      if (subId) {
        await sbUpdate(
          tableName("orders"),
          `sub_id=eq.${encodeURIComponent(subId)}`,
          {
            subscription_status: "deactivated",
            updated_at: new Date().toISOString(),
          },
        );
      }
    }

    await sbInsert(
      tableName("webhook_events"),
      {
        event_id: eventId,
        event_type: eventType || "whop.unknown",
        order_no: orderNo || null,
        anyway_order_id: data.id || null,
        status: "processed",
        payload: envelope as unknown as Record<string, unknown>,
        created_at: new Date().toISOString(),
        processed_at: new Date().toISOString(),
      },
      "resolution=ignore-duplicates,return=minimal",
    );

    return Response.json({ received: true, event_type: eventType }, { status: 200 });
  } catch (err) {
    console.error("[Whop][Webhook] processing error:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
