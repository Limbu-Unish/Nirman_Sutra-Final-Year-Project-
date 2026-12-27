import Link from "next/link";

/** The NirmanSutra mark: two interlocking rounded squares with an orange node. */
export function LogoMark({ className = "h-9 w-9", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="3" y="3" width="26" height="26" rx="8" fill="none" stroke="#0f9688" strokeWidth="5.5" />
      <rect x="19" y="19" width="26" height="26" rx="8" fill="none" stroke={onDark ? "#e2e8f0" : "#1e293b"} strokeWidth="5.5" />
      <rect x="20.2" y="20.2" width="8" height="8" rx="1.5" transform="rotate(45 24.2 24.2)" fill="#ea580c" />
    </svg>
  );
}

export function Logo({ href = "/", onDark = false, tagline = false }: { href?: string; onDark?: boolean; tagline?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="NirmanSutra home">
      <LogoMark onDark={onDark} />
      <span className="leading-none">
        <span className={`block text-xl font-extrabold tracking-tight ${onDark ? "text-white" : "text-ink-900"}`}>
          Nirman<span className={onDark ? "text-brand-400" : "text-brand-500"}>Sutra</span>
        </span>
        {tagline && (
          <span className={`mt-1 block text-[9px] font-semibold uppercase tracking-[0.2em] ${onDark ? "text-ink-200/70" : "text-ink-500"}`}>
            Design-first construction ecosystem
          </span>
        )}
      </span>
    </Link>
  );
}
