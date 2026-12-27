import { NextResponse } from "next/server";
import { API_URL, errorMessage } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const r = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: body.token, new_password: body.new_password }),
  }).catch(() => null);
  if (!r) return NextResponse.json({ error: "Could not reach the server. Try again shortly." }, { status: 502 });
  if (r.status === 204) return NextResponse.json({ ok: true });
  const data = await r.json().catch(() => ({}));
  return NextResponse.json({ error: errorMessage(data.detail, "Could not reset the password") }, { status: r.status });
}
