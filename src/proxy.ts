// Next.js 16+. On Next.js 15 or older, name this file middleware.ts and the function middleware.
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const { SEO_USER, SEO_PASSWORD } = process.env;
  const ok =
    !!SEO_USER && !!SEO_PASSWORD &&
    req.headers.get("authorization") === "Basic " + btoa(`${SEO_USER}:${SEO_PASSWORD}`);
  const res = ok
    ? NextResponse.next()
    : new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="SEO"' },
      });
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = { matcher: "/seo-details/:path*" };