export const runtime = "nodejs";

import { getCurrentUser } from "@/lib/auth-session";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    {
      authenticated: Boolean(user),
      user: user
        ? {
            uuid: user.uuid,
            email: user.email,
            name: user.name,
            avatar_url: user.avatar_url,
            credits_balance: user.credits_balance,
            plan_id: user.plan_id,
          }
        : null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
