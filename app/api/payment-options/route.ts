export const runtime = "nodejs";

import { isAnywayCheckoutReady } from "@/lib/anyway";
import { PAYMENT_CATALOG } from "@/lib/payment-catalog";

export async function GET() {
  return Response.json(
    {
      anyway: isAnywayCheckoutReady(),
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
