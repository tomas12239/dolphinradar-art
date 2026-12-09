export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  createSessionToken,
  resolveAppOrigin,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  verifyGuestRecoveryToken,
} from "@/lib/auth-session";
import { isSupabaseConfigured, sbSelect, tableName, type SiteUser } from "@/lib/supabase-rest";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { token?: string; order_no?: string };
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const parsed = verifyGuestRecoveryToken(token);
    if (!parsed) {
      return NextResponse.json({ code: 404, message: "Invalid or expired recovery token" }, { status: 404 });
    }
    if (body.order_no && parsed.order_no !== body.order_no) {
      return NextResponse.json({ code: 403, message: "Recovery token order mismatch" }, { status: 403 });
    }

    let guestUser: SiteUser | null = null;
    if (isSupabaseConfigured()) {
      const rows = await sbSelect<SiteUser>(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(parsed.sub)}&select=*&limit=1`,
      );
      guestUser = rows[0] || null;
    }

    // Never mint a guest session for a formal Google user
    if (!guestUser || guestUser.signin_provider !== "guest") {
      return NextResponse.json({ code: 404, message: "Guest session unavailable" }, { status: 404 });
    }

    const sessionToken = createSessionToken(guestUser);
    const origin = resolveAppOrigin(req);
    const res = NextResponse.json({
      code: 0,
      data: {
        uuid: guestUser.uuid,
        email: guestUser.email,
        order_no: parsed.order_no,
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions(origin));
    return res;
  } catch (err) {
    console.error("[GuestRecover] failed:", err);
    return NextResponse.json({ code: 500, message: "Recovery failed" }, { status: 500 });
  }
}
