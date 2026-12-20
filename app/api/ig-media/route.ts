import { NextRequest } from "next/server";
import { isAllowedIgMediaHost } from "@/lib/instagram-live";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url") || "";
  if (!raw || raw.length > 2048) {
    return new Response("Missing url", { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return new Response("Invalid url", { status: 400 });
  }

  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    !isAllowedIgMediaHost(parsed.hostname)
  ) {
    return new Response("Forbidden host", { status: 403 });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: "https://www.instagram.com/",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8_000),
    });

    if (!upstream.ok) {
      return new Response("Image unavailable", { status: 404 });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.toLowerCase().startsWith("image/")) {
      return new Response("Unsupported media type", { status: 415 });
    }

    const contentLength = Number(upstream.headers.get("content-length") || 0);
    if (contentLength > 5 * 1024 * 1024) {
      return new Response("Image too large", { status: 413 });
    }

    const buf = await upstream.arrayBuffer();
    if (buf.byteLength > 5 * 1024 * 1024) {
      return new Response("Image too large", { status: 413 });
    }

    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Upstream image timeout", { status: 504 });
  }
}
