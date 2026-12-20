export const runtime = "nodejs";

import { PAYMENT_CATALOG } from "@/lib/payment-catalog";
import { isStripeCheckoutReady } from "@/lib/stripe-protocol";
import { isWhopCheckoutReady } from "@/lib/whop";

export async function GET() {
  const whopReady = isWhopCheckoutReady();
  const stripeReady = isStripeCheckoutReady();
  return Response.json(
    {
      whop: whopReady,
      stripe: stripeReady,
      anyway: false,
      primaryProvider: stripeReady ? "stripe" : whopReady ? "whop" : "none",
      plans: PAYMENT_CATALOG.map((p) => ({
        product_id: p.product_id,
        name: p.name,
        amount_cents: p.amount_cents,
        currency: p.currency,
        interval: p.interval,
        credits: p.credits,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
