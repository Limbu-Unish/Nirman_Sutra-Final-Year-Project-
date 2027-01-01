"use client";
import { FormEvent, useState } from "react";
import { FormError, PasswordField } from "@/components/fields";
import { errorMessage } from "@/lib/errors";

export default function ChangePasswordForm() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const res = await fetch("/api/backend/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_password: data.get("current"),
        new_password: data.get("next"),
      }),
    });
    if (res.status === 204) {
      form.reset();
      return setMessage({ ok: true, text: "Password changed." });
    }
    const body = await res.json().catch(() => ({}));
    setMessage({
      ok: false,
      text: errorMessage(body.detail, "Could not change password"),
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-ink-200 bg-white p-5"
    >
      <h2 className="font-bold text-ink-900">Change password</h2>
      <PasswordField
        label="Current password"
        name="current"
        required
        autoComplete="current-password"
      />
      <PasswordField
        label="New password"
        name="next"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        hint="At least 8 characters."
      />
      {message && !message.ok && <FormError message={message.text} />}
      {message?.ok && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
        >
          {message.text}
        </p>
      )}
      <button className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">
        Update password
      </button>
    </form>
  );
}
