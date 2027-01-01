"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Field, FormError, PasswordField } from "@/components/fields";
import { Badge, DataTable, Panel } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/errors";

export type Worker = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  worker: { trade_role: string; is_active: boolean } | null;
};

export default function TeamManager({ workers }: { workers: Worker[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/backend/auth/foremen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      form.reset();
      return router.refresh();
    }
    const data = (await res?.json().catch(() => ({}))) ?? {};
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
    <div className="space-y-6">
      <Panel title="Add a site worker">
        <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" name="full_name" required minLength={2} />
          <Field
            label="Trade"
            name="trade_role"
            required
            placeholder="Mason, Carpenter, Foreman"
          />
          <Field label="Login email" name="email" type="email" required />
          <Field label="Phone" name="phone" type="tel" required minLength={7} />
          <div className="sm:col-span-2">
            <PasswordField
              label="Temporary password"
              name="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              hint="Share the email and this password with the worker. They can change it after logging in."
            />
          </div>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <div className="sm:col-span-2">
            <button
              disabled={busy}
              className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {busy ? "Creating…" : "Create worker account"}
            </button>
          </div>
        </form>
      </Panel>

      <Panel title={`Your site team (${workers.length})`} flush>
        <DataTable
          head={["Name", "Trade", "Email", "Status", ""]}
          empty="No site workers yet."
          rows={workers.map((w) => [
            <b key={w.id}>{w.full_name}</b>,
            w.worker?.trade_role,
            w.email,
            <Badge
              key={w.id + "s"}
              tone={w.worker?.is_active ? "green" : "gray"}
            >
              {w.worker?.is_active ? "Active" : "Deactivated"}
            </Badge>,
            <button
              key={w.id + "b"}
              onClick={() => toggle(w)}
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              {w.worker?.is_active ? "Deactivate" : "Reactivate"}
            </button>,
          ])}
        />
      </Panel>
    </div>
  );
}
