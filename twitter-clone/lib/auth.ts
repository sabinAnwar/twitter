// lib/auth.ts
// Cookie helpers for route handlers (and Server Components).
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  TOKEN_MAX_AGE,
  verifyToken,
  type AuthPayload,
} from "@/lib/jwt";

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // JavaScript in the browser cannot read this cookie
    sameSite: "lax", // not sent along with cross-site POST requests
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// The one function every protected route handler calls:
// returns { id, username } for a valid login, otherwise null.
export async function getAuthUser(): Promise<AuthPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}
