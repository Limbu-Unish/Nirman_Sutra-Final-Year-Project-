import Link from "next/link";
import UserReviewTable, { type ReviewUser } from "@/components/user-review-table";
import { serverApi } from "@/lib/server-session";

export default async function AdminUsersPage() {
  const users = await serverApi<ReviewUser[]>("/admin/users?limit=200");
  // Unverified engineers and contractors first
  const rank = (u: ReviewUser) => ((u.role === "engineer" || u.role === "contractor") && !u.is_verified ? 0 : 1);
  const sorted = [...users].sort((a, b) => rank(a) - rank(b));
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-8">
      <Link href="/dashboard/admin" className="text-sm text-slate-500 underline">← Dashboard</Link>
      <h1 className="text-2xl font-semibold text-[#0F2A47]">Users and verification</h1>
      <UserReviewTable users={sorted} />
    </main>
  );
}
