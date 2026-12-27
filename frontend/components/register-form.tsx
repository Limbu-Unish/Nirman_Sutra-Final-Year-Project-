"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import AuthShell from "@/components/auth-shell";
import { Field, FormError, PasswordField, SelectField, SubmitButton } from "@/components/fields";

const ROLES = [
  { value: "customer", label: "Homeowner", hint: "Build or renovate a house" },
  { value: "engineer", label: "Engineer", hint: "Prepare BOQs, sign off work" },
  { value: "contractor", label: "Contractor", hint: "Bid on and build projects" },
] as const;
export type RegRole = (typeof ROLES)[number]["value"];

export default function RegisterForm({ initialRole }: { initialRole: RegRole }) {
  const router = useRouter();
  const [role, setRole] = useState<RegRole>(initialRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    // Send only non-empty fields so optional ones stay null on the server.
    const body: Record<string, string | number> = { role };
    new FormData(e.currentTarget).forEach((v, k) => {
      const value = String(v).trim();
      if (value === "") return;
      body[k] = k === "experience_years" ? Number(value) : value;
    });
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? "Could not create the account. Please try again.");
      router.replace(data.redirect);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell wide title="Create your account" subtitle="Choose how you will use NirmanSutra, then fill in your details.">
      <form onSubmit={onSubmit} className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink-800">I am a…</legend>
          <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup">
            {ROLES.map((r) => {
              const active = role === r.value;
              return (
                <button type="button" key={r.value} role="radio" aria-checked={active} onClick={() => setRole(r.value)}
                  className={`rounded-xl border p-3.5 text-left transition focus:outline-none focus:ring-4 focus:ring-brand-500/20 ${
                    active ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-ink-200 hover:border-ink-500/50"
                  }`}>
                  <span className={`block text-sm font-bold ${active ? "text-brand-700" : "text-ink-900"}`}>{r.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-500">{r.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" name="full_name" required minLength={2} autoComplete="name" placeholder="Your full name" />
          <Field label="Phone number" name="phone" type="tel" required minLength={7} autoComplete="tel" placeholder="98XXXXXXXX" />
          <div className="sm:col-span-2">
            <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
          </div>
          <div className="sm:col-span-2">
            <PasswordField label="Password" name="password" required minLength={8} maxLength={72} autoComplete="new-password"
              placeholder="At least 8 characters" hint="Use at least 8 characters." />
          </div>
        </div>

        {role === "engineer" && (
          <fieldset className="space-y-5 rounded-xl border border-ink-200 bg-ink-50/60 p-5">
            <legend className="px-2 text-sm font-bold text-ink-900">Engineer details</legend>
            <Field label="NEC registration number" name="nec_reg_no" required placeholder="e.g. 12345" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Discipline" name="discipline" required placeholder="e.g. Civil" />
              <Field label="NEC category" name="category" required placeholder="e.g. A" />
            </div>
            <Field label="Years of experience" name="experience_years" type="number" min={0} max={60} required placeholder="e.g. 5" />
          </fieldset>
        )}

        {role === "contractor" && (
          <fieldset className="space-y-5 rounded-xl border border-ink-200 bg-ink-50/60 p-5">
            <legend className="px-2 text-sm font-bold text-ink-900">Company details</legend>
            <Field label="Company name" name="company_name" required placeholder="Registered company name" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="PAN / VAT number" name="pan_vat_no" required />
              <Field label="Licence number" name="license_no" required />
            </div>
            <SelectField label="Licence class" name="license_class" required defaultValue="">
              <option value="" disabled>Select class</option>
              {["A", "B", "C", "D"].map((c) => <option key={c} value={c}>Class {c}</option>)}
            </SelectField>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="CAR insurance expiry" name="car_ins_expiry" type="date" required />
              <Field label="Workmen’s comp. expiry" name="wc_ins_expiry" type="date" required />
            </div>
          </fieldset>
        )}

        {role !== "customer" && (
          <p className="rounded-lg border border-accent-500/30 bg-accent-50 px-3.5 py-2.5 text-sm text-accent-600">
            An administrator verifies engineer and contractor accounts. You can sign in right away, but bidding and sign-off unlock after verification.
          </p>
        )}

        <FormError message={error} />
        <SubmitButton loading={loading} loadingText="Creating account…">Create account</SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-ink-600">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">Log in</Link>
      </p>
      <p className="mt-2 text-center text-xs text-ink-500">Site workers are added by their contractor and cannot register here.</p>
    </AuthShell>
  );
}
