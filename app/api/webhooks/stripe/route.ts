export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  DOLPHINRADAR_SITE_KEY,
  getStripeSecretKey,
  verifyStripeCheckoutSessionPaid,
  verifyStripeWebhookHmac,
} from "@/lib/stripe-protocol";
import { fulfillVerifiedStripeOrder } from "@/lib/stripe-fulfillment";
import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  tableName,
  type SiteOrder,
} from "@/lib/supabase-rest";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (!rawBody || rawBody.length > 512 * 1024) {
      return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
    }

    const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
    const sigCheck = await verifyStripeWebhookHmac({
      rawPayload: rawBody,
      signatureHeader: request.headers.get("stripe-signature"),
      webhookSecret,
    });
    if (!sigCheck.valid) {
      return NextResponse.json({ error: sigCheck.reason }, { status: sigCheck.status });
    }

    let event: {
      id?: string;
      type?: string;
      data?: {
        object?: {
          id?: string;
          client_reference_id?: string | null;
          metadata?: Record<string, string>;
        };
      };
    };
    try {
      event = JSON.parse(rawBody) as typeof event;
    } catch {
      return NextResponse.json({ error: "malformed_webhook_payload" }, { status: 400 });
    }

    const eventType = String(event.type || "");
    if (
      eventType !== "checkout.session.completed" &&
      eventType !== "checkout.session.async_payment_succeeded"
    ) {
      return NextResponse.json({ received: true, ignored: "non_paid_event" }, { status: 200 });
    }

    const obj = event.data?.object;
    const meta = obj?.metadata || {};
    if (meta.site_key && meta.site_key !== DOLPHINRADAR_SITE_KEY) {
      return NextResponse.json({ received: true, ignored: "other_site_order" }, { status: 200 });
    }

    const orderNo = (meta.order_no || meta.order_id || obj?.client_reference_id || "").trim();
    const sessionId = (obj?.id || "").trim();
    if (!orderNo || !sessionId.startsWith("cs_")) {
      return NextResponse.json({ received: true, ignored: "missing_order_or_session" }, { status: 200 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
    }

    const rows = await sbSelect<SiteOrder>(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(orderNo)}&select=*&limit=1`,
    );
    const localOrder = rows[0];
    if (!localOrder) {
      return NextResponse.json({ received: true, ignored: "order_not_found" }, { status: 200 });
    }

    const stripeKey = getStripeSecretKey();
    if (!stripeKey.startsWith("sk_")) {
      return NextResponse.json({ error: "stripe_key_missing" }, { status: 503 });
    }

    const verified = await verifyStripeCheckoutSessionPaid({
      secretKey: stripeKey,
      sessionId,
      expectedOrderNo: localOrder.order_no,
      expectedSiteKey: DOLPHINRADAR_SITE_KEY,
      expectedAmountCents: Number(localOrder.amount_cents || 0),
      expectedCurrency: (localOrder.currency || "USD").toUpperCase(),
    });
    if (!verified.paid) {
      return NextResponse.json({ received: true, ignored: verified.reason }, { status: 200 });
    }

    const result = await fulfillVerifiedStripeOrder(localOrder, {
      sessionId: verified.sessionId,
      paymentIntentId: verified.paymentIntentId,
      customerEmail: verified.customerEmail,
    });

    await sbInsert(
      tableName("webhook_events"),
      {
        event_id: event.id || `stripe_${sessionId}`,
        event_type: eventType,
        order_no: localOrder.order_no,
        anyway_order_id: verified.paymentIntentId,
        status: "processed",
        payload: { provider: "stripe", sessionId, orderNo: localOrder.order_no },
        processed_at: new Date().toISOString(),
      },
      "resolution=ignore-duplicates,return=minimal",
    ).catch(() => {});

    return NextResponse.json(
      { received: true, fulfilled: result.newlyFulfilled },
      { status: 200 },
    );
  } catch (err) {
    console.error("[Stripe][Webhook] error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "webhook_processing_error" }, { status: 500 });
  }
}
