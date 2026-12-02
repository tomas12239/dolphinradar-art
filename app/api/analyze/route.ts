import { NextRequest, NextResponse } from "next/server";
import { DEMO_PROFILES } from "@/lib/sample-data";

function normalizeUsername(raw: string): string {
  let s = raw.trim();
  s = s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  s = s.replace(/^@+/, "");
  s = s.split(/[/?#]/)[0] || "";
  return s.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30);
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("username") || "";
  const handle = normalizeUsername(raw);

  if (!handle) {
    return NextResponse.json(
      {
        status: "error",
        message: "Please enter a valid public Instagram username or profile URL.",
      },
      { status: 400 }
    );
  }

  // Match interactive demo profiles immediately
  const demoMatch = DEMO_PROFILES.find(
    (p) => p.handle.toLowerCase() === handle || p.handle.replace(/\./g, "") === handle.replace(/\./g, "")
  );
  if (demoMatch) {
    return NextResponse.json({
      status: "demo",
      query: handle,
      profile: demoMatch,
    });
  }

  // Optional authorized live upstream provider (strictly HTTPS only)
  const endpoint = (process.env.INSTAGRAM_PROVIDER_ENDPOINT || "").trim();
  const token = (process.env.INSTAGRAM_PROVIDER_TOKEN || "").trim();

  if (endpoint && endpoint.startsWith("https://")) {
    try {
      const targetUrl = new URL(endpoint);
      targetUrl.searchParams.set("username", handle);
      const upstream = await fetch(targetUrl.toString(), {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        cache: "no-store",
      });
      if (upstream.ok) {
        const payload = await upstream.json();
        return NextResponse.json({
          status: "live",
          query: handle,
          data: payload,
        });
      }
    } catch {
      return NextResponse.json(
        {
          status: "error",
          query: handle,
          message: "Upstream public-data provider timed out. Explore an interactive sample report instead.",
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      status: "provider_not_configured",
      query: handle,
      message:
        "Live Instagram lookup requires an authorized public-data provider to be connected. Try one of our interactive demo profiles (@wanderlust.maya, @studio.kairo, or @techcraft.lab) or open the full Sample Report.",
    },
    { status: 200 }
  );
}
