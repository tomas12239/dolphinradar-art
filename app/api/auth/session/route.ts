export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";
import { reconcileUserPendingStripeOrders } from "@/lib/stripe-fulfillment";

export async function GET() {
  let user = await getCurrentUser();
  if (user) {
    const reconciled = await reconcileUserPendingStripeOrders(user.uuid).catch(() => false);
    if (reconciled) {
      user = (await getCurrentUser()) || user;
    }
  }
  return Response.json(
    {
      authenticated: Boolean(user),
      user: user
        ? {
            uuid: user.uuid,
            email: user.email,
            name: user.name,
            avatar_url: user.avatar_url,
            signin_provider: user.signin_provider,
            credits_balance: user.credits_balance,
            plan_id: user.plan_id,
          }
        : null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
