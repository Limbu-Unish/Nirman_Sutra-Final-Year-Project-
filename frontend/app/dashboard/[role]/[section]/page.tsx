import { notFound } from "next/navigation";
import { sections } from "@/components/dashboard/sections";
import { requireUser } from "@/lib/server-session";
import { ROLES, type Role } from "@/lib/session";

export default async function SectionPage({
  params,
}: {
  params: Promise<{ role: string; section: string }>;
}) {
  const { role, section } = await params;
  if (!ROLES.includes(role as Role)) notFound();
  const render = sections[role as Role]?.[section];
  if (!render) notFound();
  const user = await requireUser();
  return <>{await render(user)}</>;
}
