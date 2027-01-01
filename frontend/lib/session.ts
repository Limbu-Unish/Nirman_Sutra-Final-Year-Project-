import { jwtVerify } from "jose";
import type { NextResponse } from "next/server";

export const ROLES = [
  "customer",
  "engineer",
  "contractor",
  "foreman",
  "admin",
] as const;
export type Role = (typeof ROLES)[number];

export const ACCESS_COOKIE = "ns_access";
export const REFRESH_COOKIE = "ns_refresh";
export const API_URL = process.env.API_URL ?? "http://localhost:8000";

export const roleHome = (role: Role) => `/dashboard/${role}`;

export type Tokens = {
  access_token: string;
  refresh_token: string;
  user: { role: Role };
};

/** Verifies signature, expiry and token type. Returns null if anything is wrong. */
export async function verifyAccess(token?: string) {
  if (!token) return null;
  try {
    if (!process.env.JWT_SECRET) {
      console.error("verifyAccess error: JWT_SECRET is missing in env");
      return null;
    }
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    if (payload.type !== "access") {
      console.error(
        "verifyAccess error: unexpected payload.type =",
        payload.type,
      );
      return null;
    }
    return {
      userId: String(payload.sub),
      role: payload.role as Role,
    };
  } catch (err) {
    console.error("verifyAccess error:", err);
    return null;
  }
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true, // JavaScript in the browser can never read these tokens
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

// Keep these lifetimes in step with ACCESS_TOKEN_MINUTES / REFRESH_TOKEN_DAYS(_FOREMAN) in backend/.env.
// Site workers get 30 days because the worker PWA syncs offline work days later.
export function setAuthCookies(res: NextResponse, t: Tokens) {
  const refreshDays = t.user.role === "foreman" ? 30 : 7;
  res.cookies.set(ACCESS_COOKIE, t.access_token, cookieOptions(60 * 60));
  res.cookies.set(
    REFRESH_COOKIE,
    t.refresh_token,
    cookieOptions(60 * 60 * 24 * refreshDays),
  );
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
}

export { errorMessage } from "./errors";
