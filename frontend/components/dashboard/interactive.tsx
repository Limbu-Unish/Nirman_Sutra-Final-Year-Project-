"use client";
import { useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { Badge, Panel, Progress, type Tone } from "@/components/dashboard/ui";
import { verificationQueue, workerTasks } from "@/lib/mock-data";

/** Site worker task checklist. State lives on this screen only until the tasks API exists. */
export function WorkerTasks({ compact = false }: { compact?: boolean }) {
  const [done, setDone] = useState<Record<string, boolean>>(Object.fromEntries(workerTasks.map((t) => [t.id, t.done])));
  const count = Object.values(done).filter(Boolean).length;
  return (
    <Panel title="Today's tasks" action={<Badge tone="gray">{count} / {workerTasks.length} done</Badge>} flush>
      <ul className="divide-y divide-ink-100">
        {workerTasks.slice(0, compact ? 3 : undefined).map((t) => (
          <li key={t.id}>
            <label className="flex cursor-pointer items-start gap-3 px-5 py-4">
              <input type="checkbox" checked={done[t.id]} onChange={() => setDone({ ...done, [t.id]: !done[t.id] })}
                className="mt-1 h-5 w-5 rounded border-ink-200 accent-[#0f9688]" />
              <span className="min-w-0">
                <span className={`block text-sm font-medium ${done[t.id] ? "text-ink-500 line-through" : "text-ink-900"}`}>{t.title}</span>
                <span className="mt-0.5 block text-xs text-ink-500">{t.meta}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="border-t border-ink-100 px-5 py-3"><Progress value={(count / workerTasks.length) * 100} /></div>
    </Panel>
  );
}

type QueuedLog = { title: string; meta: string };

/** New daily log. Location capture is real (browser GPS). Saving is local to this screen until the IndexedDB queue ships. */
export function DailyLogForm() {
  const [gps, setGps] = useState<string>("");
  const [gpsErr, setGpsErr] = useState("");
  const [photos, setPhotos] = useState(0);
  const [saved, setSaved] = useState<QueuedLog[]>([]);

  function locate() {
    setGpsErr("");
    if (!("geolocation" in navigator)) return setGpsErr("This device cannot share its location.");
    navigator.geolocation.getCurrentPosition(
      (p) => setGps(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)} (±${Math.round(p.coords.accuracy)} m)`),
      () => setGpsErr("Location permission was denied. Allow it in the browser to tag your log."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSaved([{ title: String(f.get("area")), meta: `${photos} photo${photos === 1 ? "" : "s"} · ${gps ? "GPS tagged" : "no GPS"} · just now` }, ...saved]);
    e.currentTarget.reset();
    setPhotos(0);
    setGps("");
  }

  const input = "block w-full rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15";
  return (
    <div className="space-y-4">
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-ink-200 bg-white p-5">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-800" htmlFor="area">Work area</label>
          <select id="area" name="area" required className={input} defaultValue="">
            <option value="" disabled>Select area</option>
            <option>North plinth beam</option><option>South plinth beam</option><option>Footing backfill</option><option>Rebar inspection</option><option>Material store</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-800" htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" rows={3} placeholder="What was done today? Workers on site, materials used, problems." className={input} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-ink-200 px-3 py-4 text-center text-xs font-semibold text-ink-600 hover:border-brand-500">
            <Icon name="camera" className="h-6 w-6 text-brand-500" />
            {photos ? `${photos} photo${photos === 1 ? "" : "s"} added` : "Add photos"}
            <input type="file" accept="image/*" multiple capture="environment" className="sr-only" onChange={(e) => setPhotos(e.target.files?.length ?? 0)} />
          </label>
          <button type="button" onClick={locate}
            className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-ink-200 px-3 py-4 text-center text-xs font-semibold text-ink-600 hover:border-brand-500">
            <Icon name="pin" className="h-6 w-6 text-brand-500" />
            {gps ? "Location tagged" : "Tag my location"}
          </button>
        </div>
        {gps && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{gps}</p>}
        {gpsErr && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{gpsErr}</p>}
        <p className="flex items-center gap-2 text-xs text-ink-500"><Icon name="mic" className="h-4 w-4" /> Voice notes in Nepali arrive with the offline sync sprint.</p>
        <button className="w-full rounded-lg bg-accent-500 px-4 py-3 text-sm font-bold text-white hover:bg-accent-600">Save log</button>
      </form>
      {saved.length > 0 && (
        <Panel title="Saved on this screen" flush>
          <ul className="divide-y divide-ink-100">
            {saved.map((s, i) => (
              <li key={i} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-ink-500">{s.meta}</p></div>
                <Badge tone="amber">Queued locally</Badge>
              </li>
            ))}
          </ul>
          <p className="border-t border-ink-100 px-5 py-3 text-xs text-ink-500">Sample screen: logs are not stored or uploaded yet.</p>
        </Panel>
      )}
    </div>
  );
}

/** Admin AI-compliance queue (Figure 24 in the proposal). Decisions are local until the compliance module exists. */
export function VerificationReview() {
  const [selected, setSelected] = useState(verificationQueue[0].id);
  const [decisions, setDecisions] = useState<Record<string, { label: string; tone: Tone }>>({});
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const item = verificationQueue.find((v) => v.id === selected)!;

  function decide(label: string, tone: Tone) {
    if (reason.trim().length < 5) return setError("A decision reason is required for the audit log.");
    setError("");
    setDecisions({ ...decisions, [item.id]: { label, tone } });
    setReason("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <Panel title="Submissions" flush>
        <ul className="divide-y divide-ink-100">
          {verificationQueue.map((v) => (
            <li key={v.id}>
              <button onClick={() => { setSelected(v.id); setError(""); }}
                className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition ${selected === v.id ? "bg-brand-50" : "hover:bg-ink-50"}`}>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink-900">{v.name}</span>
                  <span className="block text-xs text-ink-500">{v.kind} · {v.docs}</span>
                </span>
                {decisions[v.id] ? <Badge tone={decisions[v.id].tone}>{decisions[v.id].label}</Badge> : <Badge tone={v.tone}>{v.risk}</Badge>}
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={`${item.name}: submission #${item.id}`} action={<Badge tone={item.tone}>{item.risk} RISK</Badge>}>
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <div className="grid place-items-center rounded-xl border border-ink-200 bg-ink-50 p-4 text-center">
            <Icon name="file" className="h-10 w-10 text-ink-500" />
            <p className="mt-2 break-all text-xs font-semibold text-ink-800">{item.file}</p>
            <p className="text-xs text-ink-500">Document preview</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ink-500">AI extracted and rule checks</p>
            <ul className="mt-2 space-y-2">
              {item.checks.map(([k, v, ok]) => (
                <li key={k} className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${ok ? "bg-ink-50" : "bg-red-50 text-red-800"}`}>
                  <span>{k}</span><span className="font-semibold">{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-5">
          <label htmlFor="reason" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-500">Decision reason (required for audit log)</label>
          <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
            placeholder="Explain approval, rejection or the clarification you need."
            className="block w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15" />
          {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button onClick={() => decide("Info requested", "blue")} className="rounded-lg border border-ink-200 px-4 py-2 text-sm font-semibold hover:bg-ink-50">Request more info</button>
            <button onClick={() => decide("Rejected", "red")} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Reject</button>
            <button onClick={() => decide("Approved", "green")} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Approve</button>
          </div>
          <p className="mt-3 text-xs text-ink-500">Sample queue: real accounts are verified on the Users page, which is connected to the backend.</p>
        </div>
      </Panel>
    </div>
  );
}
