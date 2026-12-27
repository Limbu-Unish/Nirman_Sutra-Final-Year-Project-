"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import AuthShell from "@/components/auth-shell";
import { Field, FormError, SubmitButton } from "@/components/fields";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? "Something went wrong. Please try again.");
      setSentTo(email);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <AuthShell title="Check your email" subtitle="We have sent the next step if that address is registered.">
        <div className="rounded-xl border border-brand-100 bg-brand-50 p-5 text-sm text-brand-700">
          <p>
            If <b className="break-all">{sentTo}</b> belongs to an account, a reset link is on its way. The link works once and
            expires in 30 minutes.
          </p>
          <p className="mt-3 text-brand-700/90">Nothing arrived? Check your spam folder, or try again with the email you registered with.</p>
        </div>
        <button onClick={() => setSentTo("")} className="mt-5 text-sm font-semibold text-brand-600 hover:text-brand-700">
          Use a different email
        </button>
        <p className="mt-8 text-center text-sm text-ink-600">
          <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">← Back to log in</Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your account email and we will send you a link to set a new one.">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <FormError message={error} />
        <SubmitButton loading={loading} loadingText="Sending…">Send reset link</SubmitButton>
      </form>
      <div className="mt-6 rounded-xl border border-ink-200 bg-ink-50 p-4 text-sm text-ink-600">
        <p className="font-semibold text-ink-800">Site worker?</p>
        <p className="mt-0.5">The reset link goes to the email your contractor set up for you. If you cannot open that mailbox, ask your contractor.</p>
      </div>
      <p className="mt-8 text-center text-sm text-ink-600">
        Remembered it? <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">Log in</Link>
      </p>
    </AuthShell>
  );
}
