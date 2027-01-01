import Frame from "@/components/dashboard/frame";
import { Callout } from "@/components/dashboard/ui";
import { NAV, ROLE_META } from "@/lib/dashboard-nav";
import { requireUser } from "@/lib/server-session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const needsVerification = user.role === "engineer" || user.role === "contractor";
  const meta = ROLE_META[user.role];

  return (
    <Frame
      role={user.role}
      items={NAV[user.role]}
      user={{
        name: user.full_name,
        email: user.email,
        roleLabel: meta.label,
        portal: meta.portal,
        verified: needsVerification ? user.is_verified : null,
        detail: user.worker ? `${user.worker.trade_role} · site worker` : undefined,
      }}
    >
      {needsVerification && !user.is_verified && (
        <Callout tone="amber" title="Your account is awaiting verification">
          An administrator must verify your credentials before you can {user.role === "engineer" ? "draft BOQs or sign off milestones" : "bid or manage a site team"}.
          You can explore the dashboard in the meantime.
        </Callout>
      )}
      {children}
    </Frame>
  );
}
