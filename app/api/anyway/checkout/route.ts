export const runtime = "nodejs";

import { POST as stripeCheckoutPost } from "@/app/api/stripe/checkout/route";
import { isStripeCheckoutReady } from "@/lib/stripe-protocol";

/**
 * Legacy endpoint compatibility bridge:
 * Delegates seamlessly to Stripe Checkout so cached clients never hit frozen Anyway orgs.
 */
export async function POST(req: Request) {
  if (isStripeCheckoutReady()) {
    return stripeCheckoutPost(req);
  }
  return Response.json(
    { code: 503, message: "Checkout is temporarily unavailable. Please retry shortly." },
    { status: 503 },
  );
}
