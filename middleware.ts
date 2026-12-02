import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || request.nextUrl.hostname || "")
    .toLowerCase()
    .split(":")[0];

  // Canonicalize bare apex domain to https://www.dolphinradar.art with 301
  if (host === "dolphinradar.art") {
    const target = new URL(
      request.nextUrl.pathname + request.nextUrl.search,
      "https://www.dolphinradar.art"
    );
    return NextResponse.redirect(target, 301);
  }

  const response = NextResponse.next();

  // Keep workers.dev staging hostname out of search engine indexes
  if (host.endsWith(".workers.dev")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
