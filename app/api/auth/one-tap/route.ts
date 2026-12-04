export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getGoogleClientId,
  isGoogleAuthConfigured,
  resolveAppOrigin,
  sessionCookieOptions,
  upsertGoogleUser,
} from "@/lib/auth-session";

export async function POST(req: Request) {
  if (!isGoogleAuthConfigured()) {
    return NextResponse.json({ error: "Google auth not configured" }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as { credential?: string };
  const credential = typeof body.credential === "string" ? body.credential.trim() : "";
  if (!credential) {
    return NextResponse.json({ error: "Missing Google credential" }, { status: 400 });
  }

  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { signal: AbortSignal.timeout(10_000) },
    );
    const info = (await verifyRes.json().catch(() => ({}))) as {
      aud?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
    };
    if (
      !verifyRes.ok ||
      info.aud !== getGoogleClientId() ||
      !info.email ||
      String(info.email_verified) !== "true"
    ) {
      return NextResponse.json({ error: "Invalid Google ID token" }, { status: 401 });
    }

    const user = await upsertGoogleUser({
      email: info.email,
      name: info.name,
      avatarUrl: info.picture,
    });
    const origin = resolveAppOrigin(req);
    const res = NextResponse.json({ ok: true, user }, { status: 200 });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      createSessionToken(user),
      sessionCookieOptions(origin),
    );
    return res;
  } catch (err) {
    console.error("[Auth][OneTap] failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Sign-in verification failed" }, { status: 500 });
  }
}
