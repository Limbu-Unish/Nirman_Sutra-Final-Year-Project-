import Link from "next/link";
import DemoButton from "@/components/dashboard/demo-button";
import { VerificationReview } from "@/components/dashboard/interactive";
import { ActivityList, Badge, Bars, DataTable, KeyValue, PageHeader, Panel, StatCard, StatGrid, npr } from "@/components/dashboard/ui";
import { auditEvents, disputes, escrowMonthly, flaggedRatings, ledger } from "@/lib/mock-data";
import { serverApi, type CurrentUser } from "@/lib/server-session";

type U = { role: string; is_verified: boolean; status: string };

export async function Overview(_user: CurrentUser) {
  let users: U[] | null = null;
  try { users = await serverApi<U[]>("/admin/users?limit=200"); } catch { users = null; }
  const pending = users?.filter((u) => (u.role === "engineer" || u.role === "contractor") && !u.is_verified).length;
  const count = (r: string) => users?.filter((u) => u.role === r).length ?? 0;
  return (
    <>
      <PageHeader title="Governance and platform health" sample="Cards marked Live use real data" />
      <StatGrid>
        <StatCard label="Pending verifications" live value={pending ?? "–"} tone="accent" hint="Engineers and contractors" />
        <StatCard label="Registered users" live value={users?.length ?? "–"} />
        <StatCard label="Open disputes" value={disputes.filter((d) => d.status !== "Resolved").length} tone="red" />
        <StatCard label="Funds held in escrow" value="Rs. 4,82,50,000" />
      </StatGrid>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Escrow volume (crore Rs.)"><Bars data={escrowMonthly} /></Panel>
        <Panel title="Users by role" action={<Badge tone="teal">Live</Badge>}>
          <KeyValue rows={[["Homeowners", count("customer")], ["Engineers", count("engineer")], ["Contractors", count("contractor")], ["Site workers", count("foreman")], ["Administrators", count("admin")]]} />
        </Panel>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Quick actions">
          <div className="flex flex-col gap-2">
            <Link href="/dashboard/admin/users" className="rounded-lg bg-ink-900 px-4 py-3 text-sm font-semibold text-white hover:bg-ink-800">Review {pending ?? ""} pending verifications</Link>
            <Link href="/dashboard/admin/disputes" className="rounded-lg border border-ink-200 px-4 py-3 text-sm font-semibold hover:bg-ink-50">Arbitrate open escrow disputes</Link>
          </div>
        </Panel>
        <Panel title="Recent audit events"><ActivityList items={auditEvents} /></Panel>
      </div>
    </>
  );
}

export function Verification() {
  return (
    <>
      <PageHeader title="AI Compliance Verification Queue" sample subtitle="AI-extracted fields and rule checks help you decide. Every decision is written to the audit log." />
      <VerificationReview />
    </>
  );
}

export function Disputes() {
  return (
    <>
      <PageHeader title="Dispute Hub" sample subtitle="Arbitrate escrow disputes using the immutable audit trail." />
      <Panel flush>
        <DataTable head={["Case", "Project", "Raised by", "Held amount", "Reason", "Status", ""]}
          rows={disputes.map((d) => [d.id, <b key={d.id}>{d.project}</b>, d.raisedBy, npr(d.amount), d.reason, <Badge key={d.id + "s"} tone={d.tone}>{d.status}</Badge>,
            d.status === "Resolved" ? "" : <DemoButton key={d.id + "b"} variant="dark">Open case</DemoButton>])} />
      </Panel>
    </>
  );
}

export function Ratings() {
  return (
    <>
      <PageHeader title="Ratings oversight and audit log" sample subtitle="Professionals below 3.5 stars are flagged for review." />
      <Panel title="Flagged professionals" flush>
        <DataTable head={["Name", "Role", "Rating", "Reviews", "Flag", ""]}
          rows={flaggedRatings.map((r) => [<b key={r.who}>{r.who}</b>, r.role, `${r.rating} ★`, r.reviews, <Badge key={r.who + "f"} tone="red">{r.flag}</Badge>, <DemoButton key={r.who + "r"}>Review</DemoButton>])} />
      </Panel>
      <Panel title="Audit log (append-only)"><ActivityList items={auditEvents} /></Panel>
    </>
  );
}

export function Escrow() {
  return (
    <>
      <PageHeader title="Escrow Ledger" sample subtitle="Every funding and release is an append-only ledger entry." />
      <Panel flush>
        <DataTable head={["Reference", "Date", "Type", "Project", "Amount", "Status"]}
          rows={ledger.map((t) => [t.id, t.date, t.type, t.project, npr(t.amount), <Badge key={t.id} tone={t.tone}>{t.status}</Badge>])} />
      </Panel>
    </>
  );
}
