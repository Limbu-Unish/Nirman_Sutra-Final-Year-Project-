import UserReviewTable, { type ReviewUser } from "@/components/user-review-table";
import { PageHeader } from "@/components/dashboard/ui";
import { serverApi } from "@/lib/server-session";

export default async function AdminUsersPage() {
  const users = await serverApi<ReviewUser[]>("/admin/users?limit=200");
  // Unverified engineers and contractors first
  const rank = (u: ReviewUser) => ((u.role === "engineer" || u.role === "contractor") && !u.is_verified ? 0 : 1);
  const sorted = [...users].sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <PageHeader title="Users and verification" subtitle="Verify engineer and contractor credentials, and suspend or restore accounts. Every action is audit logged." />
      <UserReviewTable users={sorted} />
    </>
  );
}
