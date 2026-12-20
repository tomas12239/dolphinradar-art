export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { DEMO_PROFILES } from "@/lib/sample-data";
import { DEFAULT_LOCALE, isLocale, loadMessages } from "@/i18n";
import { getCurrentUser } from "@/lib/auth-session";
import {
  fetchLiveInstagramIntel,
  normalizeInstagramHandle,
} from "@/lib/instagram-live";
import { adaptLiveProfilePayload } from "@/lib/instagram-adapter";

export async function GET(request: NextRequest) {
  const rawLocale = request.nextUrl.searchParams.get("locale");
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const { api: t } = await loadMessages(locale);
  const raw = request.nextUrl.searchParams.get("username") || "";
  const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const handle = normalizeInstagramHandle(raw);

  if (!handle) {
    return NextResponse.json(
      { status: "error", message: t.invalidUsername },
      { status: 400 },
    );
  }

  const demoMatch = DEMO_PROFILES.find(
    (p) =>
      p.handle.toLowerCase() === handle ||
      p.handle.replace(/\./g, "") === handle.replace(/\./g, ""),
  );
  if (demoMatch) {
    return NextResponse.json(
      { status: "demo", query: handle, profile: demoMatch },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const currentUser = await getCurrentUser().catch(() => null);

  const liveProfile = await fetchLiveInstagramIntel(handle, {
    userUuid: currentUser?.uuid || null,
    forceRefresh,
  });

  if (liveProfile) {
    const adapted = adaptLiveProfilePayload(liveProfile);
    return NextResponse.json(
      {
        status: "live",
        query: handle,
        unlocked: adapted.unlocked,
        profile: adapted.profile,
        meta: adapted.meta,
        user: currentUser
          ? {
              authenticated: true,
              isGuest: currentUser.signin_provider === "guest",
              creditsBalance: Number(currentUser.credits_balance || 0),
              planId: currentUser.plan_id,
            }
          : {
              authenticated: false,
              isGuest: false,
              creditsBalance: 0,
              planId: "anonymous",
            },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      status: "not_found",
      query: handle,
      message: `We couldn't find a public Instagram profile for @${handle}. Double-check the spelling or try a live public account like @nasa, @nike, or @cristiano.`,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
