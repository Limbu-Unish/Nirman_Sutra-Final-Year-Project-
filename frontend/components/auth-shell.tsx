import Link from "next/link";
import { Logo } from "@/components/logo";

const points = [
  "BOQ locked before work begins",
  "Funds released only on engineer approval",
  "Credentials verified before anyone bids",
  "Site logs that work offline",
];

/** Split layout used by the login and register pages. */
export default function AuthShell({
  title, subtitle, children, wide = false,
}: { title: string; subtitle: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="blueprint-dark relative hidden flex-col justify-between bg-gradient-to-br from-ink-900 via-ink-900 to-brand-700 p-10 text-white lg:flex">
        <Logo onDark tagline />
        <div>
          <h2 className="max-w-sm text-3xl font-extrabold leading-tight tracking-tight">
            Build with a clear record, from first drawing to handover.
          </h2>
          <ul className="mt-8 space-y-3.5 text-sm text-ink-200/85">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span className="h-2 w-2 flex-none rotate-45 bg-accent-500" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-ink-200/50">Final year project prototype</p>
      </aside>

      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <div className="lg:hidden"><Logo /></div>
          <Link href="/" className="ml-auto text-sm font-medium text-ink-500 transition hover:text-ink-900">← Back to home</Link>
        </div>
        <div className="flex flex-1 items-start justify-center px-5 pb-12 pt-4 sm:px-8 sm:pt-10 lg:items-center">
          <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
            <p className="mt-2 text-sm text-ink-600">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
