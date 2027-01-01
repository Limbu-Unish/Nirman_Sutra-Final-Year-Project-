import type { Role } from "@/lib/session";

export type IconName =
  | "home" | "building" | "file" | "scale" | "bank" | "chat" | "bell" | "user" | "inbox" | "check"
  | "award" | "store" | "gantt" | "team" | "shield" | "tasks" | "sync" | "gavel" | "star" | "ledger"
  | "logout" | "menu" | "x" | "camera" | "mic" | "pin" | "plus" | "wifi" | "wifioff" | "lock" | "clock" | "alert";

export type NavItem = { label: string; slug: string; icon: IconName };

export const ROLE_META: Record<Role, { label: string; portal: string }> = {
  customer: { label: "Homeowner", portal: "Customer portal" },
  engineer: { label: "Engineer", portal: "Engineer portal" },
  contractor: { label: "Contractor", portal: "Contractor portal" },
  foreman: { label: "Site worker", portal: "Site app" },
  admin: { label: "Administrator", portal: "Governance" },
};

// "" is the overview page. Slugs map to /dashboard/<role>/<slug>.
// "team" (contractor) and "users" (admin) are real pages wired to the backend; the rest use sample data.
export const NAV: Record<Role, NavItem[]> = {
  customer: [
    { label: "Dashboard", slug: "", icon: "home" },
    { label: "My Projects", slug: "projects", icon: "building" },
    { label: "BOQ & Drawings", slug: "boq", icon: "file" },
    { label: "Contractor Bids", slug: "bids", icon: "scale" },
    { label: "Escrow & Ledger", slug: "escrow", icon: "bank" },
    { label: "Chat & Site Logs", slug: "workspace", icon: "chat" },
    { label: "Notifications", slug: "notifications", icon: "bell" },
    { label: "Account", slug: "settings", icon: "user" },
  ],
  engineer: [
    { label: "Dashboard", slug: "", icon: "home" },
    { label: "Project Invitations", slug: "projects", icon: "inbox" },
    { label: "BOQ Workspace", slug: "boq", icon: "file" },
    { label: "Milestone Sign-offs", slug: "signoffs", icon: "check" },
    { label: "Portfolio", slug: "portfolio", icon: "award" },
    { label: "Notifications", slug: "notifications", icon: "bell" },
    { label: "Account", slug: "settings", icon: "user" },
  ],
  contractor: [
    { label: "Dashboard", slug: "", icon: "home" },
    { label: "Bid Marketplace", slug: "marketplace", icon: "store" },
    { label: "Project Manager", slug: "projects", icon: "gantt" },
    { label: "Site Team", slug: "team", icon: "team" },
    { label: "AI Compliance", slug: "compliance", icon: "shield" },
    { label: "Portfolio", slug: "portfolio", icon: "award" },
    { label: "Notifications", slug: "notifications", icon: "bell" },
    { label: "Account", slug: "settings", icon: "user" },
  ],
  foreman: [
    { label: "Home", slug: "", icon: "home" },
    { label: "Logs", slug: "logs", icon: "file" },
    { label: "Tasks", slug: "tasks", icon: "tasks" },
    { label: "Sync", slug: "sync", icon: "sync" },
    { label: "Profile", slug: "settings", icon: "user" },
  ],
  admin: [
    { label: "Overview", slug: "", icon: "home" },
    { label: "Verification Queue", slug: "verification", icon: "shield" },
    { label: "Users", slug: "users", icon: "team" },
    { label: "Dispute Hub", slug: "disputes", icon: "gavel" },
    { label: "Ratings & Audit Log", slug: "ratings", icon: "star" },
    { label: "Escrow Ledger", slug: "escrow", icon: "ledger" },
    { label: "Account", slug: "settings", icon: "user" },
  ],
};

export const hrefFor = (role: Role, slug: string) => (slug ? `/dashboard/${role}/${slug}` : `/dashboard/${role}`);
