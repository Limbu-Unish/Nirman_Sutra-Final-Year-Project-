"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.replace(data.redirect);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F2A47]">Log in to NirmanSutra</h1>
          <p className="mt-1 text-sm text-slate-500">You will be taken to your dashboard.</p>
          <p className="mt-1 text-xs text-slate-400">Site workers: use the email and password your contractor gave you.</p>
        </div>
        <input name="email" type="email" required placeholder="Email" autoComplete="email"
          className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input name="password" type="password" required placeholder="Password" autoComplete="current-password"
          className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={loading}
          className="w-full rounded-lg bg-[#0F2A47] py-2 font-medium text-white disabled:opacity-60">
          {loading ? "Signing in…" : "Log in"}
        </button>
        <p className="text-center text-sm text-slate-500">
          New here? <Link href="/register" className="font-medium text-[#0F2A47] underline">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
