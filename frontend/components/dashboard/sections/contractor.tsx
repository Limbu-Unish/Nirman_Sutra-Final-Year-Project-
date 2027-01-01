import Link from "next/link";
import DemoButton from "@/components/dashboard/demo-button";
import { ActivityList, Badge, DataTable, PageHeader, Panel, Progress, StatCard, StatGrid, npr, type Tone } from "@/components/dashboard/ui";
import { myBids, phases, taskBoard, tenders, portfolio } from "@/lib/mock-data";
import { serverApi, type CurrentUser } from "@/lib/server-session";

type Worker = { id: string; full_name: string; worker: { trade_role: string; is_active: boolean } | null };

/** Real worker list. An unverified contractor gets 403 from the API, so treat any failure as "not available". */
async function loadWorkers(): Promise<Worker[] | null> {
  try { return await serverApi<Worker[]>("/auth/foremen"); } catch { return null; }
}

const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
function expiry(label: string, iso: string) {
  const d = daysUntil(iso);
  const tone: Tone = d < 0 ? "red" : d < 60 ? "amber" : "green";
  return { label, iso, d, tone, text: d < 0 ? `Expired ${-d} days ago` : `${d} days left` };
}

const PhaseSchedule = () => (
  <Panel title="Phase schedule (Gantt)">
    <ul className="space-y-4">
      {phases.map((p) => (
        <li key={p.name}>
          <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{p.name}</span><span className="text-xs text-ink-500">{p.state} · {p.progress}%</span></div>
          <Progress value={p.progress} tone={p.progress === 100 ? "brand" : "accent"} />
        </li>
      ))}
    </ul>
  </Panel>
);

export async function Overview(user: CurrentUser) {
  const workers = await loadWorkers();
  const c = user.contractor;
  return (
    <>
      <PageHeader title={c?.company_name ?? "Contractor Dashboard"} sample="Live team and status, sample projects" subtitle="Your projects, tenders, site team and compliance in one view." />
      <StatGrid>
        <StatCard label="Active projects" value={2} />
        <StatCard label="Open tenders" value={tenders.length} tone="accent" hint="Matching your licence class" />
        <StatCard label="Site workers" live value={workers ? workers.filter((w) => w.worker?.is_active).length : "–"} hint={workers ? `${workers.length} accounts in total` : "Available once verified"} />
        <StatCard label="Verification" live value={user.is_verified ? "Verified" : "Pending"} tone={user.is_verified ? "brand" : "accent"} />
      </StatGrid>
      <div className="grid gap-5 xl:grid-cols-2">
        <PhaseSchedule />
        <Panel title="Daily and weekly task board"><ActivityList items={taskBoard.map((t) => ({ title: t.title, meta: t.meta, tag: t.tag, tone: t.tone }))} /></Panel>
      </div>
      <Panel title="Site team" action={<Link href="/dashboard/contractor/team" className="text-sm font-semibold text-brand-600 hover:text-brand-700">Manage team →</Link>}>
        {workers && workers.length > 0 ? (
          <ul className="divide-y divide-ink-100">
            {workers.slice(0, 5).map((w) => (
              <li key={w.id} className="flex items-center justify-between py-2.5 text-sm first:pt-0 last:pb-0">
                <span><b>{w.full_name}</b> <span className="text-ink-500">· {w.worker?.trade_role}</span></span>
                <Badge tone={w.worker?.is_active ? "green" : "gray"}>{w.worker?.is_active ? "Active" : "Deactivated"}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-600">{workers ? "No site workers yet. Add your first worker from the Site Team page." : "Site team tools unlock after an administrator verifies your account."}</p>
        )}
      </Panel>
    </>
  );
}

export function Marketplace() {
  return (
    <>
      <PageHeader title="Bid Marketplace" sample subtitle="Tenders with a locked BOQ. Submit one bid per project." />
      <Panel title="Open tenders" flush>
        <DataTable head={["Project", "Area", "BOQ value", "Closes in", "Bids so far", ""]}
          rows={tenders.map((t) => [<b key={t.project}>{t.project}</b>, t.area, npr(t.boq), t.deadline, t.bids, <DemoButton key={t.project + "b"} variant="dark">Place bid</DemoButton>])} />
      </Panel>
      <Panel title="My bids" flush>
        <DataTable head={["Project", "Your bid", "Status"]}
          rows={myBids.map((b) => [b.project, npr(b.amount), <Badge key={b.project} tone={b.tone}>{b.status}</Badge>])} />
      </Panel>
    </>
  );
}

export function Projects() {
  return (
    <>
      <PageHeader title="Project Manager" sample="Sample data" subtitle="Lalitpur Residence: site execution" />
      <div className="grid gap-5 xl:grid-cols-2">
        <PhaseSchedule />
        <Panel title="Daily and weekly task board" action={<DemoButton variant="dark">+ Task</DemoButton>}>
          <ActivityList items={taskBoard.map((t) => ({ title: t.title, meta: t.meta, tag: t.tag, tone: t.tone }))} />
        </Panel>
      </div>
    </>
  );
}

export function Compliance(user: CurrentUser) {
  const c = user.contractor;
  const docs = c ? [expiry("CAR insurance", c.car_ins_expiry), expiry("Workmen's compensation insurance", c.wc_ins_expiry)] : [];
  return (
    <>
      <PageHeader title="AI Compliance" sample="Live expiry dates, sample AI results" subtitle="Your licence and insurance documents are checked by AI, then reviewed by an administrator." />
      <Panel title="Your documents" flush>
        <DataTable head={["Document", "Expiry date", "Status"]}
          rows={[
            ...(c ? [["Contractor licence", `Class ${c.license_class} · ${c.license_no}`, <Badge key="lic" tone={user.is_verified ? "green" : "amber"}>{user.is_verified ? "Verified by admin" : "Awaiting review"}</Badge>]] : []),
            ...docs.map((d) => [d.label, d.iso, <Badge key={d.label} tone={d.tone}>{d.text}</Badge>]),
          ]} />
      </Panel>
      <Panel title="AI risk check" action={<DemoButton variant="dark">Upload document</DemoButton>}>
        <p className="text-sm text-ink-600">Uploaded files are hashed, scanned for fields (licence number, expiry, PAN) and given a risk score before an administrator decides. Document upload arrives with the compliance sprint.</p>
      </Panel>
    </>
  );
}

export function Portfolio() {
  return (
    <>
      <PageHeader title="Portfolio" sample subtitle="Platform-verified work counts for more than self-reported work." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Platform verified" action={<Badge tone="teal">Verified</Badge>}>
          <ul className="space-y-4">{portfolio.verified.map((p) => (<li key={p.name}><p className="font-semibold">{p.name} <span className="text-xs font-normal text-ink-500">({p.year})</span></p><p className="text-xs text-ink-500">{p.note} · {p.rating} ★</p></li>))}</ul>
        </Panel>
        <Panel title="Self reported" action={<DemoButton variant="dark">+ Add</DemoButton>}>
          <ul className="space-y-4">{portfolio.self.map((p) => (<li key={p.name}><p className="font-semibold">{p.name} <span className="text-xs font-normal text-ink-500">({p.year})</span></p><p className="text-xs text-ink-500">{p.note}</p></li>))}</ul>
        </Panel>
      </div>
    </>
  );
}
