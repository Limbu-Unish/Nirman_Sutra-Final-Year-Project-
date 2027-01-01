import TeamManager, { type Worker } from "@/components/team-manager";
import { PageHeader } from "@/components/dashboard/ui";
import { serverApi } from "@/lib/server-session";

export default async function TeamPage() {
  // proxy.ts already limits /dashboard/contractor/* to contractors
  let workers: Worker[] = [];
  let locked = false;
  try {
    workers = await serverApi<Worker[]>("/auth/foremen");
  } catch {
    locked = true; // 403 until an admin verifies the contractor
  }
  return (
    <>
      <PageHeader title="Site Team" subtitle="Create and manage the field workers who log progress on your sites." />
      {locked ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Site team tools unlock once an administrator verifies your account.
        </div>
      ) : (
        <TeamManager workers={workers} />
      )}
    </>
  );
}
