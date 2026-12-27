"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { errorMessage } from "@/lib/errors";

export type Worker = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  worker: { trade_role: string; is_active: boolean } | null;
};

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function TeamManager({ workers }: { workers: Worker[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/backend/auth/foremen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      form.reset();
      return router.refresh();
    }
    const data = await res.json().catch(() => ({}));
    setError(errorMessage(data.detail, "Could not create the worker account"));
  }

  async function toggle(w: Worker) {
    await fetch(`/api/backend/auth/foremen/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !w.worker?.is_active }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={create}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
      >
        <h2 className="font-medium text-slate-800 sm:col-span-2">
          Add a site worker
        </h2>
        <input
          name="full_name"
          required
          minLength={2}
          placeholder="Full name"
          className={input}
        />
        <input
          name="trade_role"
          required
          placeholder="Trade (e.g. Mason, Foreman)"
          className={input}
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Login email"
          className={input}
        />
        <input
          name="phone"
          required
          minLength={7}
          placeholder="Phone"
          className={input}
        />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Temporary password (min 8)"
          autoComplete="new-password"
          className={`${input} sm:col-span-2`}
        />
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            {error}
          </p>
        )}
        <button className="rounded-lg bg-[#0F2A47] px-4 py-2 text-sm font-medium text-white sm:col-span-2">
          Create worker account
        </button>
        <p className="text-xs text-slate-500 sm:col-span-2">
          Share the email and temporary password with the worker. They can
          change it after logging in.
        </p>
      </form>

      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2">Name</th>
            <th>Trade</th>
            <th>Email</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {workers.map((w) => (
            <tr key={w.id} className="border-t border-slate-200">
              <td className="py-2">{w.full_name}</td>
              <td>{w.worker?.trade_role}</td>
              <td>{w.email}</td>
              <td>{w.worker?.is_active ? "Active" : "Deactivated"}</td>
              <td className="text-right">
                <button
                  onClick={() => toggle(w)}
                  className="text-[#0F2A47] underline"
                >
                  {w.worker?.is_active ? "Deactivate" : "Reactivate"}
                </button>
              </td>
            </tr>
          ))}
          {workers.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-slate-400">
                No site workers yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
