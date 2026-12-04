export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE_NAME,
  createOAuthState,
  getGoogleClientId,
  isGoogleAuthConfigured,
  oauthStateCookieOptions,
  resolveAppOrigin,
  sanitizeCallbackUrl,
} from "@/lib/auth-session";

export async function GET(req: Request) {
  if (!isGoogleAuthConfigured()) {
    return NextResponse.json(
      { error: "Google sign-in is temporarily unavailable" },
      { status: 503 },
    );
  }
  const url = new URL(req.url);
  const callbackUrl = sanitizeCallbackUrl(url.searchParams.get("callbackUrl"));
  const origin = resolveAppOrigin(req);
  const redirectUri = `${origin}/api/auth/callback/google`;
  const { state, cookieValue } = createOAuthState(callbackUrl);

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", getGoogleClientId());
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(authUrl.toString(), 302);
  res.cookies.set(
    OAUTH_STATE_COOKIE_NAME,
    cookieValue,
    oauthStateCookieOptions(origin),
  );
  return res;
}
