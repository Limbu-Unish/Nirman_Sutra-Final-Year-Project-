"use client";
import { FormEvent, useState } from "react";
import { errorMessage } from "@/lib/errors";

export default function ChangePasswordForm() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const res = await fetch("/api/backend/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_password: data.get("current"), new_password: data.get("next") }),
    });
    if (res.status === 204) {
      form.reset();
      return setMessage({ ok: true, text: "Password changed." });
    }
    const body = await res.json().catch(() => ({}));
    setMessage({ ok: false, text: errorMessage(body.detail, "Could not change password") });
  }

  const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-medium text-slate-800">Change password</h2>
      <input name="current" type="password" required placeholder="Current password" autoComplete="current-password" className={input} />
      <input name="next" type="password" required minLength={8} placeholder="New password (min 8 characters)" autoComplete="new-password" className={input} />
      {message && <p role="status" className={`text-sm ${message.ok ? "text-green-700" : "text-red-600"}`}>{message.text}</p>}
      <button className="rounded-lg bg-[#0F2A47] px-4 py-2 text-sm font-medium text-white">Update password</button>
    </form>
  );
}
