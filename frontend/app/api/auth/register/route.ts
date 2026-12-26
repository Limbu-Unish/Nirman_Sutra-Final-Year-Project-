import { NextResponse } from "next/server";
import { API_URL, errorMessage, roleHome, setAuthCookies } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json();
  const r = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) {
    return NextResponse.json({ error: errorMessage(data.detail, "Registration failed") }, { status: r.status });
  }
  const res = NextResponse.json({ redirect: roleHome(data.user.role) }, { status: 201 });
  setAuthCookies(res, data);
  return res;
}
