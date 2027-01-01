"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/dashboard/icons";
import { hrefFor, type NavItem } from "@/lib/dashboard-nav";
import type { Role } from "@/lib/session";

export type FrameUser = { name: string; email: string; roleLabel: string; portal: string; verified: boolean | null; detail?: string };

function useActive(role: Role, items: NavItem[]) {
  const pathname = usePathname();
  const isActive = (i: NavItem) => {
    const href = hrefFor(role, i.slug);
    return pathname === href || (i.slug !== "" && pathname.startsWith(href + "/"));
  };
  return { isActive, current: items.find(isActive) };
}

function useLogout() {
  const router = useRouter();
  return async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };
}

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

function SidebarBody({ role, items, user, onNavigate }: { role: Role; items: NavItem[]; user: FrameUser; onNavigate?: () => void }) {
  const { isActive } = useActive(role, items);
  return (
    <div className="flex h-full flex-col bg-ink-900 text-ink-200">
      <div className="px-5 pb-4 pt-5">
        <Logo onDark href={hrefFor(role, "")} />
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">{user.portal}</p>
      </div>
      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((i) => {
          const active = isActive(i);
          return (
            <Link key={i.slug} href={hrefFor(role, i.slug)} onClick={onNavigate} aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white/10 text-white" : "text-ink-200/75 hover:bg-white/5 hover:text-white"}`}>
              {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-accent-500" />}
              <Icon name={i.icon} className="h-[18px] w-[18px]" />
              {i.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-white/10 px-5 py-4 text-xs text-ink-200/70">
        <p className="flex items-center gap-2"><Icon name="lock" className="h-3.5 w-3.5 text-brand-400" /> Escrow protected</p>
        <p className="flex items-center gap-2"><Icon name="shield" className="h-3.5 w-3.5 text-brand-400" /> Every action audit logged</p>
      </div>
    </div>
  );
}

function UserChip({ user }: { user: FrameUser }) {
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold leading-tight text-ink-900">{user.name}</p>
        <p className="text-xs text-ink-500">{user.roleLabel}{user.verified === true && " · Verified"}{user.verified === false && " · Pending"}</p>
      </div>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">{initials(user.name)}</span>
    </div>
  );
}

/** Desktop sidebar + mobile drawer for customer, engineer, contractor and admin. */
function PortalFrame({ role, items, user, children }: { role: Role; items: NavItem[]; user: FrameUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { current } = useActive(role, items);
  const logout = useLogout();
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen bg-ink-50 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen lg:block"><SidebarBody role={role} items={items} user={user} /></aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">
            <SidebarBody role={role} items={items} user={user} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-lg p-2 text-ink-800 hover:bg-ink-100 lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Icon name="menu" />
            </button>
            <p className="truncate text-sm font-semibold text-ink-600">{current?.label ?? "Dashboard"}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href={hrefFor(role, "notifications")} aria-label="Notifications" className={`relative rounded-lg p-2 text-ink-600 hover:bg-ink-100 ${items.some((i) => i.slug === "notifications") ? "" : "hidden"}`}>
              <Icon name="bell" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500" />
            </Link>
            <UserChip user={user} />
            <button onClick={logout} className="rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-800 hover:bg-ink-100">Log out</button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

/** Mobile-first layout for site workers: top status bar and a bottom tab bar (installable PWA feel). */
function WorkerFrame({ role, items, user, children }: { role: Role; items: NavItem[]; user: FrameUser; children: React.ReactNode }) {
  const { isActive } = useActive(role, items);
  const logout = useLogout();
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);

  return (
    <div className="min-h-screen bg-ink-100">
      <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col bg-ink-50 shadow-xl shadow-ink-900/5">
        <header className="bg-ink-900 px-5 pb-5 pt-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Logo onDark href={hrefFor(role, "")} />
              <p className="mt-3 truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-ink-200/70">{user.detail ?? "Site worker"}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${online ? "bg-emerald-400/15 text-emerald-300" : "bg-accent-500/20 text-accent-50"}`}>
                <Icon name={online ? "wifi" : "wifioff"} className="h-3.5 w-3.5" /> {online ? "Online" : "Offline"}
              </span>
              <button onClick={logout} className="text-xs font-semibold text-ink-200/70 underline underline-offset-2 hover:text-white">Log out</button>
            </div>
          </div>
        </header>
        <main className="flex-1 space-y-4 px-4 pb-28 pt-4">{children}</main>
        <nav aria-label="Worker" className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-lg grid-cols-5 border-t border-ink-200 bg-white pb-[env(safe-area-inset-bottom)]">
          {items.map((i) => {
            const active = isActive(i);
            return (
              <Link key={i.slug} href={hrefFor(role, i.slug)} aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${active ? "text-brand-600" : "text-ink-500"}`}>
                <Icon name={i.icon} className="h-5 w-5" />
                {i.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function Frame(props: { role: Role; items: NavItem[]; user: FrameUser; children: React.ReactNode }) {
  return props.role === "foreman" ? <WorkerFrame {...props} /> : <PortalFrame {...props} />;
}
