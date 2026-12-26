"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const ROLES = [
  { value: "customer", label: "Homeowner", hint: "Build or renovate a house" },
  { value: "engineer", label: "Engineer", hint: "Prepare BOQs and sign off work" },
  { value: "contractor", label: "Contractor", hint: "Bid on and build projects" },
] as const;
type RegRole = (typeof ROLES)[number]["value"];

const input = "w-full rounded-lg border border-slate-300 px-3 py-2";
const label = "mb-1 block text-xs font-medium text-slate-500";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<RegRole>("customer");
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
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.replace(data.redirect);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <form onSubmit={onSubmit} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#0F2A47]">Create your account</h1>

        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button type="button" key={r.value} onClick={() => setRole(r.value)}
              className={`rounded-xl border p-3 text-left ${
                role === r.value ? "border-amber-500 bg-amber-50" : "border-slate-200"
              }`}>
              <div className="text-sm font-semibold">{r.label}</div>
              <div className="text-xs text-slate-500">{r.hint}</div>
            </button>
          ))}
        </div>

        <input name="full_name" required minLength={2} placeholder="Full name" className={input} />
        <input name="email" type="email" required placeholder="Email" autoComplete="email" className={input} />
        <input name="phone" required minLength={7} placeholder="Phone number" className={input} />
        <input name="password" type="password" required minLength={8} placeholder="Password (min 8 characters)"
          autoComplete="new-password" className={input} />

        {role === "engineer" && (
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
            <legend className="px-1 text-sm font-medium text-slate-600">Engineer details</legend>
            <input name="nec_reg_no" required placeholder="NEC registration number" className={input} />
            <div className="grid grid-cols-2 gap-2">
              <input name="discipline" required placeholder="Discipline (e.g. Civil)" className={input} />
              <input name="category" required placeholder="NEC category (e.g. A)" className={input} />
            </div>
            <input name="experience_years" type="number" min={0} max={60} required
              placeholder="Years of experience" className={input} />
          </fieldset>
        )}

        {role === "contractor" && (
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
            <legend className="px-1 text-sm font-medium text-slate-600">Company details</legend>
            <input name="company_name" required placeholder="Company name" className={input} />
            <div className="grid grid-cols-2 gap-2">
              <input name="pan_vat_no" required placeholder="PAN / VAT number" className={input} />
              <input name="license_no" required placeholder="Licence number" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="license_class">Licence class</label>
              <select id="license_class" name="license_class" required className={input} defaultValue="">
                <option value="" disabled>Select class</option>
                {["A", "B", "C", "D"].map((c) => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={label} htmlFor="car_ins_expiry">CAR insurance expiry</label>
                <input id="car_ins_expiry" name="car_ins_expiry" type="date" required className={input} />
              </div>
              <div>
                <label className={label} htmlFor="wc_ins_expiry">Workmen&apos;s comp. expiry</label>
                <input id="wc_ins_expiry" name="wc_ins_expiry" type="date" required className={input} />
              </div>
            </div>
          </fieldset>
        )}

        {role !== "customer" && (
          <p className="text-xs text-slate-500">
            Engineer and contractor accounts are verified by an administrator before bidding or sign-off.
          </p>
        )}

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={loading}
          className="w-full rounded-lg bg-[#0F2A47] py-2 font-medium text-white disabled:opacity-60">
          {loading ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Already registered? <Link href="/login" className="font-medium text-[#0F2A47] underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}
