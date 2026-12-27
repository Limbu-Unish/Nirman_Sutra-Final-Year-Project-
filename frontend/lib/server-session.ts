import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, API_URL, type Role } from "@/lib/session";

export type CurrentUser = {
  id: string;
  email: string;
  phone: string;
  full_name: string;
  role: Role;
  is_verified: boolean;
  status: "active" | "suspended" | "deactivated";
  engineer: { nec_reg_no: string; discipline: string; category: string; experience_years: number } | null;
  contractor: {
    company_name: string; pan_vat_no: string; license_no: string; license_class: string;
    car_ins_expiry: string; wc_ins_expiry: string;
  } | null;
  worker: { contractor_id: string; trade_role: string; is_active: boolean } | null;
};

/** Server-side call to FastAPI as the signed-in user. Redirects (clearing cookies) if the session is gone or the account is no longer usable. */
export async function serverApi<T>(path: string): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/api/auth/expired");
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || (res.status === 403 && path === "/auth/me")) redirect("/api/auth/expired");
  if (!res.ok) throw new Error(`API ${path} failed with ${res.status}`);
  return res.json();
}

/** Call from Server Components. Redirects to /login if there is no valid session. */
export const requireUser = () => serverApi<CurrentUser>("/auth/me");
