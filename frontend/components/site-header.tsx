import Link from "next/link";
import { cookies } from "next/headers";
import { Logo } from "@/components/logo";
import { ACCESS_COOKIE, roleHome, verifyAccess } from "@/lib/session";

const links = [
  ["How it works", "#how-it-works"],
  ["Roles", "#roles"],
  ["Features", "#features"],
  ["Why NirmanSutra", "#why"],
] as const;

export default async function SiteHeader() {
  const session = await verifyAccess((await cookies()).get(ACCESS_COOKIE)?.value);
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="transition hover:text-brand-600">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Link href={roleHome(session.role)}
              className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 transition hover:bg-ink-100">
                Log in
              </Link>
              <Link href="/register"
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
