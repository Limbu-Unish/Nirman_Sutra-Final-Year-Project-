"use client";
import { useRouter } from "next/navigation";
import { Badge, DataTable, Panel } from "@/components/dashboard/ui";

export type ReviewUser = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  is_verified: boolean;
  status: string;
  engineer: {
    nec_reg_no: string;
    discipline: string;
    category: string;
    experience_years: number;
  } | null;
  contractor: {
    company_name: string;
    pan_vat_no: string;
    license_no: string;
    license_class: string;
    car_ins_expiry: string;
    wc_ins_expiry: string;
  } | null;
};

export default function UserReviewTable({ users }: { users: ReviewUser[] }) {
  const router = useRouter();

  async function patch(path: string, body: object) {
    await fetch(`/api/backend/admin/users/${path}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    router.refresh();
  }

  const btn =
    "rounded-lg border border-ink-200 px-2.5 py-1 text-xs font-semibold text-ink-800 hover:bg-ink-50";
  return (
    <Panel flush>
      <DataTable
        head={["User", "Role", "Credentials", "Verified", "Status", ""]}
        empty="No users yet."
        rows={users.map((u) => {
          const needsReview = u.role === "engineer" || u.role === "contractor";
          return [
            <span key={u.id}>
              <b>{u.full_name}</b>
              <br />
              <span className="text-xs text-ink-500">{u.email}</span>
            </span>,
            <span key={u.id + "r"} className="capitalize">
              {u.role === "foreman" ? "site worker" : u.role}
            </span>,
            <span key={u.id + "c"} className="text-xs text-ink-600">
              {u.engineer && (
                <>
                  NEC {u.engineer.nec_reg_no}
                  <br />
                  {u.engineer.discipline}, cat. {u.engineer.category},{" "}
                  {u.engineer.experience_years} yrs
                </>
              )}
              {u.contractor && (
                <>
                  {u.contractor.company_name}
                  <br />
                  PAN {u.contractor.pan_vat_no} · Licence{" "}
                  {u.contractor.license_no} ({u.contractor.license_class})<br />
                  CAR exp. {u.contractor.car_ins_expiry} · WC exp.{" "}
                  {u.contractor.wc_ins_expiry}
                </>
              )}
            </span>,
            needsReview ? (
              <Badge key={u.id + "v"} tone={u.is_verified ? "green" : "amber"}>
                {u.is_verified ? "Verified" : "Pending"}
              </Badge>
            ) : (
              <span key={u.id + "n"} className="text-ink-500">
                n/a
              </span>
            ),
            <Badge
              key={u.id + "s"}
              tone={u.status === "active" ? "green" : "red"}
            >
              {u.status}
            </Badge>,
            <span
              key={u.id + "a"}
              className="flex justify-end gap-1.5 whitespace-nowrap"
            >
              {needsReview && (
                <button
                  className={btn}
                  onClick={() =>
                    patch(`${u.id}/verify`, { is_verified: !u.is_verified })
                  }
                >
                  {u.is_verified ? "Unverify" : "Verify"}
                </button>
              )}
              {u.role !== "admin" && (
                <button
                  className={btn}
                  onClick={() =>
                    patch(`${u.id}/status`, {
                      status: u.status === "active" ? "suspended" : "active",
                    })
                  }
                >
                  {u.status === "active" ? "Suspend" : "Reactivate"}
                </button>
              )}
            </span>,
          ];
        })}
      />
    </Panel>
  );
}
