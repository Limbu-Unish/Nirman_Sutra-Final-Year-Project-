import Link from "next/link";
import { DailyLogForm, WorkerTasks } from "@/components/dashboard/interactive";
import { Icon } from "@/components/dashboard/icons";
import { ActivityList, Badge, Callout, PageHeader, Panel } from "@/components/dashboard/ui";
import { siteLogs, syncQueue } from "@/lib/mock-data";
import type { CurrentUser } from "@/lib/server-session";

export function Overview(user: CurrentUser) {
  const queued = syncQueue.filter((s) => s.state !== "Synced").length;
  return (
    <>
      <h1 className="sr-only">Home</h1>
      <div className="rounded-2xl bg-white p-5 ring-1 ring-ink-200">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Today's site</p>
        <p className="mt-1 font-bold text-ink-900">Lalitpur Residence</p>
        <p className="text-sm text-ink-600">Plinth beam and tie beam · PRJ-2083-04</p>
        <div className="mt-2"><Badge tone="amber">Sample data</Badge> <span className="ml-1 text-xs text-ink-500">Hello, {user.full_name.split(" ")[0]}</span></div>
      </div>
      <Link href="/dashboard/foreman/sync" className="flex items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <span className="flex items-center gap-3"><Icon name="sync" className="h-5 w-5" /><span><b>{queued} logs queued to sync</b><br /><span className="text-xs">Saved on this device. Auto-syncs on network.</span></span></span>
        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold">{queued}</span>
      </Link>
      <Link href="/dashboard/foreman/logs" className="flex items-center justify-between rounded-2xl bg-accent-500 px-5 py-4 text-white shadow-lg shadow-accent-500/25">
        <span className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-ink-900"><Icon name="mic" className="h-5 w-5" /></span>
          <span><b className="block">New daily log</b><span className="text-xs text-white/85">Voice note and site photos, even offline</span></span></span>
        <span aria-hidden="true">→</span>
      </Link>
      <WorkerTasks compact />
      <Panel title="Recent site logs" action={<Link href="/dashboard/foreman/logs" className="text-xs font-semibold text-brand-600">View all</Link>}>
        <ActivityList items={siteLogs.map((l) => ({ title: l.title, meta: l.meta, tag: l.tag, tone: l.tone }))} />
      </Panel>
    </>
  );
}

export function Logs() {
  return (
    <>
      <PageHeader title="New daily log" subtitle="Photos and location are attached to the milestone as evidence." />
      <DailyLogForm />
      <Panel title="Previous logs"><ActivityList items={siteLogs.map((l) => ({ title: l.title, meta: l.meta, tag: l.tag, tone: l.tone }))} /></Panel>
    </>
  );
}

export function Tasks() {
  return (<><PageHeader title="Tasks" subtitle="Assigned by your contractor and engineer." /><WorkerTasks /></>);
}

export function Sync() {
  return (
    <>
      <PageHeader title="Sync and offline queue" sample subtitle="Logs are saved on this device first and upload automatically when the network returns." />
      <Callout tone="teal" title="Offline-first">The installable app keeps working without internet. The device queue (IndexedDB) and automatic sync are built in the offline PWA sprint.</Callout>
      <Panel title="Queue" flush>
        <ul className="divide-y divide-ink-100">
          {syncQueue.map((s, i) => (
            <li key={i} className="flex items-start justify-between gap-3 px-5 py-4">
              <div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-ink-500">{s.meta}</p></div>
              <Badge tone={s.tone}>{s.state}</Badge>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
