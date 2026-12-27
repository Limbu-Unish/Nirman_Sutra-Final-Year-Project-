"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import AuthShell from "@/components/auth-shell";
import { FormError, PasswordField, SubmitButton } from "@/components/fields";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) return setError("The two passwords do not match.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? "Could not reset the password. Please try again.");
      setDone(true);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <AuthShell title="Reset link missing" subtitle="This page needs the link from your reset email.">
        <Link href="/forgot-password" className="inline-block rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-600">
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title="Password updated" subtitle="You can now log in with your new password.">
        <Link href="/login" className="inline-block rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-600">
          Go to log in
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set a new password" subtitle="Choose a password you have not used here before.">
      <form onSubmit={onSubmit} className="space-y-5">
        <PasswordField label="New password" name="password" required minLength={8} maxLength={72}
          autoComplete="new-password" placeholder="At least 8 characters" />
        <PasswordField label="Confirm new password" name="confirm" required minLength={8} maxLength={72}
          autoComplete="new-password" placeholder="Type it again" />
        <FormError message={error} />
        {error.includes("invalid or has expired") && (
          <Link href="/forgot-password" className="block text-sm font-semibold text-brand-600 hover:text-brand-700">
            Request a new reset link →
          </Link>
        )}
        <SubmitButton loading={loading} loadingText="Saving…">Update password</SubmitButton>
      </form>
    </AuthShell>
  );
}
