import Link from "next/link";
import DemoButton from "@/components/dashboard/demo-button";
import { ActivityList, Badge, DataTable, KeyValue, PageHeader, Panel, Progress, StatCard, StatGrid, npr } from "@/components/dashboard/ui";
import { bids, boqLines, chat, customerProjects, ledger, milestones, siteLogs } from "@/lib/mock-data";
import type { CurrentUser } from "@/lib/server-session";

function ProjectCard({ p }: { p: (typeof customerProjects)[number] }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-ink-900">{p.name}</h3>
          <p className="text-xs text-ink-500">{p.spec} · Contractor: {p.contractor}</p>
        </div>
        <Badge tone={p.tone}>{p.status}</Badge>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs"><span className="font-semibold text-ink-700">Phase: {p.phase} ({p.progress}%)</span><span className="text-ink-500">Escrow: {npr(p.escrow)}</span></div>
      <div className="mt-2"><Progress value={p.progress} tone="accent" /></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-500">Engineer: {p.engineer}</p>
        <div className="flex gap-2">
          <DemoButton>View site logs</DemoButton>
          <Link href="/dashboard/customer/workspace" className="rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-800">Open workspace</Link>
        </div>
      </div>
    </div>
  );
}

export function Overview(user: CurrentUser) {
  const inEscrow = customerProjects.reduce((s, p) => s + p.escrow, 0);
  return (
    <>
      <PageHeader title={`Welcome, ${user.full_name.split(" ")[0]}`} sample subtitle="Overview of your residential builds, escrow balance and pending approvals."
        actions={<DemoButton variant="accent" small={false}>+ New project</DemoButton>} />
      <StatGrid>
        <StatCard label="Active projects" value={customerProjects.length} hint="Both on schedule" />
        <StatCard label="Funds in escrow" value={npr(inEscrow)} hint="Server verified balance" />
        <StatCard label="Next milestone to fund" value={npr(milestones[3].amount)} hint={milestones[3].name} />
        <StatCard label="Pending approvals" value={1} tone="accent" hint="BOQ v2 ready to lock" />
      </StatGrid>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <h2 className="font-bold text-ink-900">My projects</h2>
          {customerProjects.map((p) => <ProjectCard key={p.id} p={p} />)}
        </div>
        <Panel title="Recent activity"><ActivityList items={siteLogs.map((l) => ({ title: l.title, meta: l.meta, tag: l.tag, tone: l.tone }))} /></Panel>
      </div>
    </>
  );
}

export function Projects() {
  return (
    <>
      <PageHeader title="My Projects" sample subtitle="Every project, from brief to handover." actions={<DemoButton variant="accent" small={false}>+ New project</DemoButton>} />
      <div className="space-y-4">{customerProjects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      <Panel title="Project brief wizard">
        <ol className="grid gap-3 text-sm sm:grid-cols-5">
          {["Plot details", "Lalpurja upload", "Cadastral naksha", "Ghar naksa upload", "Engineer matching"].map((s, i) => (
            <li key={s} className="rounded-xl border border-ink-200 bg-ink-50 p-3"><span className="text-xs font-bold text-accent-500">Step {i + 1}</span><p className="mt-1 font-semibold text-ink-800">{s}</p></li>
          ))}
        </ol>
      </Panel>
    </>
  );
}

export function Boq() {
  const total = boqLines.reduce((s, l) => s + l.qty * l.rate, 0);
  return (
    <>
      <PageHeader title="BOQ & Drawings" sample subtitle="Review the engineer's Bill of Quantities. Once you approve, the design is locked and cannot change."
        actions={<DemoButton variant="accent" small={false}>Review and lock BOQ</DemoButton>} />
      <Panel title="Bhaktapur Family Home: BOQ v2" action={<Badge tone="amber">Awaiting your approval</Badge>} flush>
        <DataTable head={["Category", "Item", "Unit", "Qty", "Rate", "Amount"]}
          rows={boqLines.map((l) => [l.cat, l.item, l.unit, l.qty.toLocaleString("en-IN"), npr(l.rate), npr(Math.round(l.qty * l.rate))])} />
        <p className="border-t border-ink-100 px-5 py-4 text-right text-sm">Estimated total <b className="ml-2 text-lg">{npr(Math.round(total))}</b></p>
      </Panel>
      <Panel title="Drawings"><p className="text-sm text-ink-600">Ghar naksa and structural drawings open in the drawing viewer with dimensions, once the file module is connected.</p></Panel>
    </>
  );
}

export function Bids() {
  const lowest = Math.min(...bids.map((b) => b.amount));
  return (
    <>
      <PageHeader title="Contractor Bids" sample subtitle="Every bid prices the same locked BOQ, so they are directly comparable." />
      <div className="grid gap-4 lg:grid-cols-3">
        {bids.map((b) => (
          <div key={b.name} className="rounded-2xl border border-ink-200 bg-white p-5">
            <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{b.name}</h3>{b.verified && <Badge tone="teal">Verified</Badge>}</div>
            <p className="mt-1 text-xs text-ink-500">{b.note}</p>
            <p className="mt-4 text-2xl font-extrabold">{npr(b.amount)}</p>
            {b.amount === lowest && <p className="text-xs font-semibold text-emerald-600">Lowest bid</p>}
            <div className="mt-4"><KeyValue rows={[["Timeline", `${b.months} months`], ["Rating", `${b.rating} ★`]]} /></div>
            <div className="mt-4"><DemoButton variant="dark">Award contract</DemoButton></div>
          </div>
        ))}
      </div>
    </>
  );
}

export function Escrow() {
  return (
    <>
      <PageHeader title="Escrow & Ledger" sample subtitle="Fund one milestone at a time. Funds are released only after the engineer approves the site evidence." />
      <Panel title="Lalitpur Residence: milestones" flush>
        <DataTable head={["Milestone", "Share", "Amount", "Status", ""]}
          rows={milestones.map((m) => [m.name, `${m.pct}%`, npr(m.amount), <Badge key={m.name} tone={m.tone}>{m.status}</Badge>,
            m.status === "Not funded" && m.name === milestones[3].name ? <DemoButton key={`${m.name}-b`} variant="primary">Fund milestone</DemoButton> : ""])} />
      </Panel>
      <Panel title="Ledger (append-only)" flush>
        <DataTable head={["Reference", "Date", "Type", "Amount", "Status"]}
          rows={ledger.map((t) => [t.id, t.date, t.type, npr(t.amount), <Badge key={t.id} tone={t.tone}>{t.status}</Badge>])} />
      </Panel>
    </>
  );
}

export function Workspace() {
  return (
    <>
      <PageHeader title="Chat & Site Logs" sample subtitle="Project chat and verified daily logs in one place." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Project chat">
          <ul className="space-y-3">
            {chat.map((m, i) => (
              <li key={i} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.who === "You" ? "ml-auto bg-brand-500 text-white" : "bg-ink-100 text-ink-900"}`}>
                <p className={`text-[11px] font-bold ${m.who === "You" ? "text-brand-100" : "text-ink-500"}`}>{m.who} · {m.role} · {m.time}</p>
                <p className="mt-0.5">{m.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2"><input disabled placeholder="Real-time chat arrives in the collaboration sprint" className="flex-1 rounded-lg border border-ink-200 bg-ink-50 px-3 py-2 text-sm" /><DemoButton variant="primary">Send</DemoButton></div>
        </Panel>
        <Panel title="Site logs"><ActivityList items={siteLogs.map((l) => ({ title: l.title, meta: l.meta, tag: l.tag, tone: l.tone }))} /></Panel>
      </div>
    </>
  );
}
