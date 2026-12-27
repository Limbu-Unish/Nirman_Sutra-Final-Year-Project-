"use client";
import { useRouter } from "next/navigation";

export type ReviewUser = {
  id: string; full_name: string; email: string; phone: string; role: string;
  is_verified: boolean; status: string;
  engineer: { nec_reg_no: string; discipline: string; category: string; experience_years: number } | null;
  contractor: { company_name: string; pan_vat_no: string; license_no: string; license_class: string;
                car_ins_expiry: string; wc_ins_expiry: string } | null;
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

  const btn = "rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100";
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-xs uppercase text-slate-500">
        <tr><th className="py-2">User</th><th>Role</th><th>Credentials</th><th>Verified</th><th>Status</th><th /></tr>
      </thead>
      <tbody>
        {users.map((u) => {
          const needsReview = u.role === "engineer" || u.role === "contractor";
          return (
            <tr key={u.id} className="border-t border-slate-200 align-top">
              <td className="py-2">{u.full_name}<div className="text-xs text-slate-500">{u.email}</div></td>
              <td className="capitalize">{u.role}</td>
              <td className="text-xs text-slate-600">
                {u.engineer && <>NEC {u.engineer.nec_reg_no}<br />{u.engineer.discipline}, cat. {u.engineer.category}, {u.engineer.experience_years} yrs</>}
                {u.contractor && <>{u.contractor.company_name}<br />PAN {u.contractor.pan_vat_no} · Licence {u.contractor.license_no} ({u.contractor.license_class})<br />CAR exp. {u.contractor.car_ins_expiry} · WC exp. {u.contractor.wc_ins_expiry}</>}
              </td>
              <td>{needsReview ? (u.is_verified ? "Yes" : "Pending") : "n/a"}</td>
              <td>{u.status}</td>
              <td className="space-x-1 text-right whitespace-nowrap">
                {needsReview && (
                  <button className={btn} onClick={() => patch(`${u.id}/verify`, { is_verified: !u.is_verified })}>
                    {u.is_verified ? "Unverify" : "Verify"}
                  </button>
                )}
                {u.role !== "admin" && (
                  <button className={btn}
                    onClick={() => patch(`${u.id}/status`, { status: u.status === "active" ? "suspended" : "active" })}>
                    {u.status === "active" ? "Suspend" : "Reactivate"}
                  </button>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
