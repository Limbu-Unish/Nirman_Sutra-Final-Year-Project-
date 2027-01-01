import type { ReactNode } from "react";

const TONES = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/25",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  teal: "bg-brand-50 text-brand-700 ring-brand-600/20",
  gray: "bg-ink-100 text-ink-600 ring-ink-500/20",
} as const;
export type Tone = keyof typeof TONES;

/** Rupee amounts with Nepali/Indian digit grouping, e.g. Rs. 14,50,000 */
export const npr = (n: number) => `Rs. ${n.toLocaleString("en-IN")}`;

export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, sample, actions }: { title: string; subtitle?: string; sample?: boolean | string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">{title}</h1>
          {sample && <Badge tone="amber">{typeof sample === "string" ? sample : "Sample data"}</Badge>}
        </div>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-ink-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, tone, live }: { label: string; value: ReactNode; hint?: string; tone?: "accent" | "red" | "brand"; live?: boolean }) {
  const color = tone === "accent" ? "text-accent-500" : tone === "red" ? "text-red-600" : tone === "brand" ? "text-brand-600" : "text-ink-900";
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</p>
        {live && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-600">Live</span>}
      </div>
      <p className={`mt-2 text-2xl font-extrabold tracking-tight ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

export function Panel({ title, action, children, flush, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; flush?: boolean; className?: string }) {
  return (
    <section className={`rounded-2xl border border-ink-200 bg-white ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
          {title && <h2 className="font-bold text-ink-900">{title}</h2>}
          {action}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function Progress({ value, tone = "brand" }: { value: number; tone?: "brand" | "accent" | "dark" }) {
  const bar = tone === "accent" ? "bg-accent-500" : tone === "dark" ? "bg-ink-800" : "bg-brand-500";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function DataTable({ head, rows, empty = "Nothing here yet." }: { head: string[]; rows: ReactNode[][]; empty?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead>
          <tr className="border-b border-ink-100 text-xs font-semibold uppercase tracking-wide text-ink-500">
            {head.map((h, i) => <th key={i} className="px-5 py-3 font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {rows.map((r, i) => (
            <tr key={i} className="align-middle">
              {r.map((c, j) => <td key={j} className="px-5 py-3.5 text-ink-800">{c}</td>)}
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={head.length} className="px-5 py-10 text-center text-ink-500">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function Bars({ data, highlight }: { data: { label: string; value: number; display?: string }[]; highlight?: number }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((d, i) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-xs font-semibold text-ink-600">{d.display ?? d.value}</span>
          <div className={`w-full rounded-t-lg ${i === (highlight ?? data.length - 1) ? "bg-brand-500" : "bg-brand-100"}`}
            style={{ height: `${Math.max(6, (d.value / max) * 100)}%` }} />
          <span className="text-xs text-ink-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Callout({ tone = "amber", title, children }: { tone?: "amber" | "red" | "teal" | "blue"; title?: string; children: ReactNode }) {
  const c = { amber: "border-amber-300 bg-amber-50 text-amber-900", red: "border-red-300 bg-red-50 text-red-900", teal: "border-brand-200 bg-brand-50 text-brand-700", blue: "border-sky-200 bg-sky-50 text-sky-900" }[tone];
  return (
    <div className={`rounded-xl border p-4 text-sm ${c}`}>
      {title && <p className="font-bold">{title}</p>}
      <div className={title ? "mt-0.5" : ""}>{children}</div>
    </div>
  );
}

export function ActivityList({ items }: { items: { title: string; meta: string; tone?: Tone; tag?: string }[] }) {
  return (
    <ul className="divide-y divide-ink-100">
      {items.map((a, i) => (
        <li key={i} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink-900">{a.title}</p>
            <p className="mt-0.5 text-xs text-ink-500">{a.meta}</p>
          </div>
          {a.tag && <Badge tone={a.tone ?? "gray"}>{a.tag}</Badge>}
        </li>
      ))}
    </ul>
  );
}

export function KeyValue({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-ink-100 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-2.5 first:pt-0 last:pb-0">
          <dt className="text-ink-500">{k}</dt>
          <dd className="font-medium text-ink-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
