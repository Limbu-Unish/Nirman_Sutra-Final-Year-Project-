import Link from "next/link";
import { notFound } from "next/navigation";
import ChangePasswordForm from "@/components/change-password-form";
import LogoutButton from "@/components/logout-button";
import { requireUser } from "@/lib/server-session";
import { ROLES, type Role } from "@/lib/session";

// Placeholder shared by all five roles. Replace each with the real dashboard later
// (e.g. app/dashboard/customer/page.tsx takes priority over this [role] page).
export const instant = false;
export default async function Dashboard({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!ROLES.includes(role as Role)) notFound();

  const user = await requireUser();
  const awaiting =
    (user.role === "engineer" || user.role === "contractor") &&
    !user.is_verified;

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold capitalize text-[#0F2A47]">
            {user.role === "foreman" ? "Site worker" : user.role} dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Signed in as {user.full_name} ({user.email})
          </p>
          {user.worker && (
            <p className="text-sm text-slate-500">
              Trade: {user.worker.trade_role}
            </p>
          )}
          {user.contractor && (
            <p className="text-sm text-slate-500">
              {user.contractor.company_name}
            </p>
          )}
        </div>
        <LogoutButton />
      </header>

      {awaiting && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Your account is <b>awaiting verification</b>. An administrator must
          verify your credentials before you can bid, draft BOQs or sign off
          milestones.
        </div>
      )}

      <nav className="flex gap-3 text-sm">
        {user.role === "contractor" && (
          <Link
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white"
            href="/dashboard/contractor/team"
          >
            Manage site team
          </Link>
        )}
        {user.role === "admin" && (
          <Link
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white"
            href="/dashboard/admin/users"
          >
            Review users
          </Link>
        )}
      </nav>

      <ChangePasswordForm />
    </main>
  );
}
