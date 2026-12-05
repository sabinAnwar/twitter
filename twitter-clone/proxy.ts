// proxy.ts  (project root, next to the app folder)
// Layer 2: redirect page requests without a valid token before the page loads.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/jwt";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;

  // Not just "is there a cookie?" but "is it a valid, unexpired token?"
  if (!token || !verifyToken(token)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

// Only run for these paths. /login must NOT be in here (redirect loop!)
// API routes are not in here either: they protect themselves and answer 401.
export const config = {
  matcher: ["/profile/:path*"],
};
