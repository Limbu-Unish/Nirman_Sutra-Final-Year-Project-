import { NextResponse } from "next/server";
import { API_URL, errorMessage } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const r = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: body.email }),
  }).catch(() => null);
  if (!r) return NextResponse.json({ error: "Could not reach the server. Try again shortly." }, { status: 502 });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return NextResponse.json({ error: errorMessage(data.detail, "Could not send the reset link") }, { status: r.status });
  return NextResponse.json({ ok: true });
}
