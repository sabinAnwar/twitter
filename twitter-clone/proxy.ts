// Runs before every request (pages, API routes and images).
// 1. IP allowlist: while ALLOWED_IPS is set, only those addresses can open the app.
// 2. Layer 2 of Milestone 4: /profile needs a valid token before the page loads.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/jwt";

// "127.0.0.1, ::1, 203.0.113.7" → ["127.0.0.1", "::1", "203.0.113.7"]
function allowedIps(): string[] {
  return (process.env.ALLOWED_IPS ?? "")
    .split(",")
    .map((ip) => normalizeIp(ip))
    .filter(Boolean);
}

// "::ffff:127.0.0.1" is the same as "127.0.0.1", written the IPv6 way
function normalizeIp(ip: string): string {
  const trimmed = ip.trim();
  return trimmed.startsWith("::ffff:") ? trimmed.slice(7) : trimmed;
}

// Who is asking? Next.js (and Vercel) put the visitor's address first in
// x-forwarded-for. Self-hosted without a proxy in front, a client could fake it.
function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0];
  return normalizeIp(forwarded ?? request.headers.get("x-real-ip") ?? "");
}

export function proxy(request: NextRequest) {
  const allowed = allowedIps();
  if (allowed.length > 0 && !allowed.includes(clientIp(request))) {
    return new NextResponse("This app is private for now.", { status: 403 });
  }

  if (request.nextUrl.pathname.startsWith("/profile")) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    // Not just "is there a cookie?" but "is it a valid, unexpired token?"
    if (!token || !verifyToken(token)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

// Every path except Next.js' own static files. Only /profile is redirected,
// so /login can't loop. API routes still check the login themselves (401).
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
