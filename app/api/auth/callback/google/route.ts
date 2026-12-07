export const runtime = "nodejs";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createSessionToken,
  getGoogleClientId,
  getGoogleClientSecret,
  isGoogleAuthConfigured,
  resolveAppOrigin,
  sessionCookieOptions,
  upsertGoogleUser,
  verifyOAuthState,
} from "@/lib/auth-session";
import { localizePath, stripLocaleFromPath } from "@/i18n/config";

export async function GET(req: Request) {
  const origin = resolveAppOrigin(req);
  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(`${origin}/auth/signin?error=config`, 302);
  }

  const url = new URL(req.url);
  const error = url.searchParams.get("error");
  if (error) {
    return NextResponse.redirect(
      `${origin}/auth/signin?error=${encodeURIComponent(error)}`,
      302,
    );
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const stateCookie = store.get(OAUTH_STATE_COOKIE_NAME)?.value;
  const verifiedState = verifyOAuthState(stateCookie, state);

  if (!code || !verifiedState) {
    return NextResponse.redirect(`${origin}/auth/signin?error=state_mismatch`, 302);
  }

  try {
    const redirectUri = `${origin}/api/auth/callback/google`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: getGoogleClientId(),
        client_secret: getGoogleClientSecret(),
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(12_000),
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
      id_token?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("Google token exchange failed");
    }

    const userInfoRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        signal: AbortSignal.timeout(10_000),
      },
    );
    const info = (await userInfoRes.json().catch(() => ({}))) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };
    if (!userInfoRes.ok || !info.email) {
      throw new Error("Google userinfo lookup failed");
    }

    const user = await upsertGoogleUser({
      email: info.email,
      name: info.name,
      avatarUrl: info.picture,
    });
    const sessionToken = createSessionToken(user);

    const res = NextResponse.redirect(
      `${origin}${verifiedState.callbackUrl}`,
      302,
    );
    res.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      sessionCookieOptions(origin),
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  } catch (err) {
    console.error(
      "[Auth][Callback] Google OAuth failed:",
      err instanceof Error ? err.message : err,
    );
    const { locale } = stripLocaleFromPath(verifiedState.callbackUrl);
    return NextResponse.redirect(
      `${origin}${localizePath("/auth/signin", locale)}?error=oauth_failed`,
      302,
    );
  }
}
