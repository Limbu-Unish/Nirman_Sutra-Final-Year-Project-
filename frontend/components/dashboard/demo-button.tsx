"use client";
import { useState } from "react";

const STYLES = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  dark: "bg-ink-900 text-white hover:bg-ink-800",
  accent: "bg-accent-500 text-white hover:bg-accent-600",
  danger: "bg-red-600 text-white hover:bg-red-700",
  outline: "border border-ink-200 bg-white text-ink-800 hover:border-ink-500",
} as const;

/** A button for a feature whose backend is built in a later sprint. Clicking shows a short note instead of failing silently. */
export default function DemoButton({ children, variant = "outline", small = true, note = "Sample screen: this action connects to the backend in a later sprint." }:
  { children: React.ReactNode; variant?: keyof typeof STYLES; small?: boolean; note?: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-block">
      <button type="button"
        onClick={() => { setShow(true); setTimeout(() => setShow(false), 2800); }}
        className={`rounded-lg font-semibold transition focus:outline-none focus:ring-4 focus:ring-brand-500/20 ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"} ${STYLES[variant]}`}>
        {children}
      </button>
      {show && (
        <span role="status" className="absolute right-0 top-full z-20 mt-2 w-60 rounded-lg bg-ink-900 px-3 py-2 text-left text-xs font-normal text-white shadow-lg">
          {note}
        </span>
      )}
    </span>
  );
}
