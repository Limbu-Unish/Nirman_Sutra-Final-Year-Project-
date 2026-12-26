import Link from "next/link";
import TeamManager, { type Worker } from "@/components/team-manager";
import { serverApi } from "@/lib/server-session";

export default async function TeamPage() {
  // proxy.ts already limits /dashboard/contractor/* to contractors
  const workers = await serverApi<Worker[]>("/auth/foremen");
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <Link href="/dashboard/contractor" className="text-sm text-slate-500 underline">← Dashboard</Link>
      <h1 className="text-2xl font-semibold text-[#0F2A47]">Site team</h1>
      <TeamManager workers={workers} />
    </main>
  );
}
