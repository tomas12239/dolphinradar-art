export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, resolveAppOrigin } from "@/lib/auth-session";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}

export async function GET(req: Request) {
  const origin = resolveAppOrigin(req);
  const res = NextResponse.redirect(`${origin}/`, 302);
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
