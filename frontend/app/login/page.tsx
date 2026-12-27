"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import AuthShell from "@/components/auth-shell";
import {
  Field,
  FormError,
  PasswordField,
  SubmitButton,
} from "@/components/fields";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        return setError(data.error ?? "Could not sign in. Please try again.");
      router.replace(data.redirect);
      router.refresh();
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue to your dashboard."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
        <div>
          <PasswordField
            label="Password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="Your password"
          />
          <div className="mt-2 text-right">
            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <FormError message={error} />
        <SubmitButton loading={loading} loadingText="Signing in…">
          Log in
        </SubmitButton>
      </form>

      <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
        <p className="font-semibold">Site worker?</p>
        <p className="mt-0.5 text-brand-700/90">
          Use the email and password your contractor gave you. Workers cannot
          create their own accounts.
        </p>
      </div>

      <p className="mt-8 text-center text-sm text-ink-600">
        New to NirmanSutra?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand-600 hover:text-brand-700"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
