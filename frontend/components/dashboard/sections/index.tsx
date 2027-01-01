import type { ReactNode } from "react";
import type { CurrentUser } from "@/lib/server-session";
import type { Role } from "@/lib/session";
import * as admin from "./admin";
import * as contractor from "./contractor";
import * as customer from "./customer";
import * as engineer from "./engineer";
import * as foreman from "./foreman";
import { Notifications, Settings } from "./shared";

type Render = (user: CurrentUser) => ReactNode | Promise<ReactNode>;

export const overviews: Record<Role, Render> = {
  customer: customer.Overview, engineer: engineer.Overview, contractor: contractor.Overview, foreman: foreman.Overview, admin: admin.Overview,
};

// slug -> page. "team" (contractor) and "users" (admin) are separate real pages under app/dashboard.
export const sections: Record<Role, Record<string, Render>> = {
  customer: { projects: customer.Projects, boq: customer.Boq, bids: customer.Bids, escrow: customer.Escrow, workspace: customer.Workspace, notifications: Notifications, settings: Settings },
  engineer: { projects: engineer.Projects, boq: engineer.Boq, signoffs: engineer.Signoffs, portfolio: engineer.Portfolio, notifications: Notifications, settings: Settings },
  contractor: { marketplace: contractor.Marketplace, projects: contractor.Projects, compliance: contractor.Compliance, portfolio: contractor.Portfolio, notifications: Notifications, settings: Settings },
  foreman: { logs: foreman.Logs, tasks: foreman.Tasks, sync: foreman.Sync, settings: Settings },
  admin: { verification: admin.Verification, disputes: admin.Disputes, ratings: admin.Ratings, escrow: admin.Escrow, settings: Settings },
};
