import { notFound } from "next/navigation";
import { overviews } from "@/components/dashboard/sections";
import { requireUser } from "@/lib/server-session";
import { ROLES, type Role } from "@/lib/session";

export default async function DashboardHome({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!ROLES.includes(role as Role)) notFound();
  const user = await requireUser();
  return <>{await overviews[role as Role](user)}</>;
}
