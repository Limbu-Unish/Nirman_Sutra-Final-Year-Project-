import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/session";

// Reached when the API rejects a session that still has cookies
// (account deactivated or suspended, user deleted). Clearing the cookies here
// stops proxy.ts from bouncing the user between /login and their dashboard.
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/login", req.url));
  clearAuthCookies(res);
  return res;
}
