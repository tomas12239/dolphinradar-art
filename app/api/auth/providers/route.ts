export const runtime = "nodejs";

import { getGoogleClientId, isGoogleAuthConfigured } from "@/lib/auth-session";

export async function GET() {
  const clientId = getGoogleClientId();
  const google = isGoogleAuthConfigured();
  return Response.json(
    {
      google,
      googleOneTap: Boolean(google && clientId),
      clientId: google ? clientId : null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
