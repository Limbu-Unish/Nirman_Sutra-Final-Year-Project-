import ChangePasswordForm from "@/components/change-password-form";
import { ActivityList, KeyValue, PageHeader, Panel } from "@/components/dashboard/ui";
import { ROLE_META } from "@/lib/dashboard-nav";
import { notifications } from "@/lib/mock-data";
import type { CurrentUser } from "@/lib/server-session";

export function Settings(user: CurrentUser) {
  const rows: [string, React.ReactNode][] = [
    ["Name", user.full_name], ["Email", user.email], ["Phone", user.phone],
    ["Role", ROLE_META[user.role].label], ["Account status", user.status],
  ];
  if (user.role === "engineer" || user.role === "contractor") rows.push(["Verification", user.is_verified ? "Verified" : "Awaiting admin review"]);
  if (user.worker) rows.push(["Trade", user.worker.trade_role]);
  return (
    <>
      <PageHeader title={user.role === "foreman" ? "Profile" : "Account"} subtitle="Your details and sign-in security." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Profile"><KeyValue rows={rows} /></Panel>
        {user.engineer && (
          <Panel title="Credentials">
            <KeyValue rows={[["NEC registration", user.engineer.nec_reg_no], ["Discipline", user.engineer.discipline],
              ["Category", user.engineer.category], ["Experience", `${user.engineer.experience_years} years`]]} />
          </Panel>
        )}
        {user.contractor && (
          <Panel title="Company">
            <KeyValue rows={[["Company", user.contractor.company_name], ["PAN / VAT", user.contractor.pan_vat_no],
              ["Licence", `${user.contractor.license_no} (Class ${user.contractor.license_class})`],
              ["CAR insurance expiry", user.contractor.car_ins_expiry], ["Workmen's comp. expiry", user.contractor.wc_ins_expiry]]} />
          </Panel>
        )}
        <ChangePasswordForm />
      </div>
    </>
  );
}

export function Notifications(user: CurrentUser) {
  const items = (notifications[user.role] ?? []).map((n) => ({ title: n.title, meta: n.meta, tag: n.tag, tone: n.tone }));
  return (
    <>
      <PageHeader title="Notifications" sample subtitle="Real-time alerts arrive with the WebSocket collaboration sprint." />
      <Panel><ActivityList items={items} /></Panel>
    </>
  );
}
