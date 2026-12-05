// lib/jwt.ts
// Pure token helpers: no cookies, no Next.js imports, so the proxy can use them too.
import jwt from "jsonwebtoken";
import assert from "node:assert";

export const COOKIE_NAME = "token";
export const TOKEN_MAX_AGE = 60 * 60; // 1 hour, in seconds

// What we put inside the token (and what we get back from it)
export type AuthPayload = {
  id: string;
  username: string;
};

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  assert(
    secret,
    "Please define the JWT_SECRET environment variable inside .env.local",
  );
  return secret;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, getSecret(), { expiresIn: TOKEN_MAX_AGE });
}

// Returns the payload if the token is valid, otherwise null
export function verifyToken(token: string): AuthPayload | null {
  const secret = getSecret(); // outside the try: a missing secret should crash loudly
  try {
    const decoded = jwt.verify(token, secret);
    // jwt.verify can also return a plain string, but we only ever sign objects
    if (typeof decoded === "string") return null;
    return { id: decoded.id, username: decoded.username };
  } catch {
    // bad signature, expired, malformed, ...
    return null;
  }
}
