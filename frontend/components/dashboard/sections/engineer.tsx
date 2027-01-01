import DemoButton from "@/components/dashboard/demo-button";
import { Badge, DataTable, PageHeader, Panel, StatCard, StatGrid, npr } from "@/components/dashboard/ui";
import { boqLines, boqWork, invitations, portfolio, signoffs } from "@/lib/mock-data";
import type { CurrentUser } from "@/lib/server-session";

const InvitationsTable = () => (
  <DataTable head={["Project", "Plot", "Est. budget", "Received", ""]}
    rows={invitations.map((i) => [<b key={i.project}>{i.project}</b>, i.plot, npr(i.budget), i.received,
      <span key={i.project + "a"} className="flex gap-2"><DemoButton variant="dark">Accept</DemoButton><DemoButton>Decline</DemoButton></span>])} />
);

const SignoffTable = () => (
  <DataTable head={["Project and milestone", "Site logs", "Release", ""]}
    rows={signoffs.map((s) => [<span key={s.milestone}><b>{s.project}</b><br /><span className="text-xs text-ink-500">{s.milestone}</span></span>,
      <Badge key={s.milestone + "b"} tone={s.ready ? "green" : "amber"}>{s.logs}</Badge>, npr(s.amount),
      <DemoButton key={s.milestone + "c"} variant={s.ready ? "accent" : "outline"}>{s.ready ? "Review" : "Inspect"}</DemoButton>])} />
);

export function Overview(user: CurrentUser) {
  const e = user.engineer;
  return (
    <>
      <PageHeader title="Engineer Dashboard" sample="Live credentials, sample projects" subtitle={e ? `NEC #${e.nec_reg_no} · ${e.discipline}, category ${e.category}` : undefined} />
      <StatGrid>
        <StatCard label="Active projects" value={5} />
        <StatCard label="BOQs awaiting draft" value={2} tone="accent" />
        <StatCard label="Milestones awaiting sign-off" value={signoffs.length} />
        <StatCard label="Verification" value={user.is_verified ? "Verified" : "Pending"} tone={user.is_verified ? "brand" : "accent"} live hint="Set by an administrator" />
      </StatGrid>
      <Panel title="New project invitations" flush><InvitationsTable /></Panel>
      <Panel title="Pending sign-offs" flush><SignoffTable /></Panel>
    </>
  );
}

export function Projects() {
  return (<><PageHeader title="Project Invitations" sample subtitle="Homeowners matched to you by discipline and location." /><Panel flush><InvitationsTable /></Panel></>);
}

export function Boq() {
  return (
    <>
      <PageHeader title="BOQ Workspace" sample subtitle="Prepare quantities across Structural, MEP, Finishing and Preliminary work, then send to the customer for approval." />
      <Panel title="Your BOQs" flush>
        <DataTable head={["Project", "Version", "Status", "Total", ""]}
          rows={boqWork.map((b) => [<b key={b.project}>{b.project}</b>, b.version, <Badge key={b.project + "s"} tone={b.tone}>{b.status}</Badge>, npr(b.total),
            <DemoButton key={b.project + "o"}>{b.status === "Locked" ? "View" : "Open"}</DemoButton>])} />
      </Panel>
      <Panel title="Patan Townhouse: draft v1" action={<DemoButton variant="dark">+ Add line</DemoButton>} flush>
        <DataTable head={["Category", "Item", "Unit", "Qty", "Rate"]}
          rows={boqLines.slice(0, 5).map((l) => [l.cat, l.item, l.unit, l.qty.toLocaleString("en-IN"), npr(l.rate)])} />
      </Panel>
    </>
  );
}

export function Signoffs() {
  return (
    <>
      <PageHeader title="Milestone Sign-offs" sample subtitle="Approve a milestone only after checking GPS-tagged site evidence. Approval releases escrow funds to the contractor." />
      <Panel flush><SignoffTable /></Panel>
    </>
  );
}

export function Portfolio() {
  return (
    <>
      <PageHeader title="Portfolio" sample subtitle="Platform-verified work is shown separately from work you report yourself." />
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
