"use client";
import { useId, useState } from "react";

export const inputClass =
  "block w-full rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/70 " +
  "transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15";

type Common = { label: string; hint?: string };
type InputProps = Common & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">;

export function Field({ label, hint, ...props }: InputProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">{label}</label>
      <input id={id} className={inputClass} {...props} />
      {hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, hint, children, ...props }: Common & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">{label}</label>
      <select id={id} className={inputClass} {...props}>{children}</select>
      {hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function PasswordField({ label, hint, ...props }: InputProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">{label}</label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} className={`${inputClass} pr-16`} {...props} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}
          className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-ink-500 transition hover:text-brand-600">
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{message}</p>
  );
}

export function SubmitButton({ loading, children, loadingText }: { loading: boolean; children: React.ReactNode; loadingText: string }) {
  return (
    <button disabled={loading}
      className="w-full rounded-lg bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-60">
      {loading ? loadingText : children}
    </button>
  );
}
