// Next.js 16 uses proxy.ts. On Next.js 15 or older, name this file middleware.ts
// and rename the exported function to `middleware`.
import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  API_URL,
  REFRESH_COOKIE,
  clearAuthCookies,
  roleHome,
  setAuthCookies,
  verifyAccess,
  type Tokens,
} from "@/lib/session";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  let session = await verifyAccess(req.cookies.get(ACCESS_COOKIE)?.value);

  // Access token missing or expired: try the refresh token once.
  if (!session) {
    const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
    if (refresh) {
      const r = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
      }).catch(() => null);
      if (r?.ok) {
        const tokens: Tokens = await r.json();
        // Redirect to the same URL so the next request carries the fresh cookies.
        const res = NextResponse.redirect(req.nextUrl);
        setAuthCookies(res, tokens);
        return res;
      }
      // Refresh token is dead too: drop the stale cookies.
      const res = pathname.startsWith("/dashboard")
        ? NextResponse.redirect(new URL("/login", req.url))
        : NextResponse.next();
      clearAuthCookies(res);
      return res;
    }
  }

  if (pathname.startsWith("/dashboard")) {
    if (!session) return NextResponse.redirect(new URL("/login", req.url));
    // /dashboard/<role> is only for that role.
    const wanted = pathname.split("/")[2];
    if (wanted !== session.role) {
      return NextResponse.redirect(new URL(roleHome(session.role), req.url));
    }
  }

  // Already signed in: skip the login and register pages.
  if (session && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL(roleHome(session.role), req.url));
  }

  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/login", "/register"] };
