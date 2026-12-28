"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export type AdminRow = { id: string; name: string; email: string; createdAt: string; lastLoginAt: string | null };

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

async function call(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? "Request failed");
  return json;
}

export function AdminAdminsPanel({ admins, selfId }: { admins: AdminRow[]; selfId: string }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    run("create", async () => {
      const res = await call("/api/admin/admins", "POST", form);
      setNotice(
        res.existing
          ? `${form.email} already had an account: it now has admin access and keeps its own password.`
          : `Access created. ${form.email} signs in at /login with the password you set.`
      );
      setForm({ name: "", email: "", password: "" });
      setShowForm(false);
    });
  };

  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          Admins sign in at <Link href="/login" className="text-amber hover:underline">/login</Link> and open /admin.
          An email that already has a MENUO account keeps its password.
        </p>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-ink hover:border-amber hover:text-amber"
        >
          <Plus size={13} /> New admin
        </button>
      </div>

      {showForm && (
        <form onSubmit={create} className="mt-4 grid gap-2 rounded-lg border border-border bg-paper p-4 sm:grid-cols-4">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          <input required type="email" placeholder="Email (login)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          <input minLength={8} placeholder="Password (min. 8, new accounts)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} />
          <button disabled={busy === "create"} className="rounded-full bg-navy px-4 py-2 text-sm text-paper hover:bg-navy-soft disabled:opacity-50">
            {busy === "create" ? "Creating…" : "Create access"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {notice && <p className="mt-3 text-sm text-green">{notice}</p>}

      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Admin</th>
              <th className="px-3 py-2 font-medium">Since</th>
              <th className="px-3 py-2 font-medium">Last login</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {admins.map((a) => (
              <tr key={a.id}>
                <td className="px-3 py-2">
                  <span className="block text-ink">
                    {a.name}
                    {a.id === selfId && <span className="ml-1.5 text-xs text-ink-soft">(you)</span>}
                  </span>
                  <span className="block text-xs text-ink-soft">{a.email}</span>
                </td>
                <td className="px-3 py-2 text-ink-soft">{new Date(a.createdAt).toLocaleDateString("en-GB")}</td>
                <td className="px-3 py-2 text-ink-soft">{a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString("en-GB") : "never"}</td>
                <td className="px-3 py-2">
                  {a.id !== selfId && (
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        disabled={!!busy}
                        onClick={() => {
                          const password = prompt(`New password for ${a.name} (min. 8 characters):`);
                          if (password) run(`pw-${a.id}`, () => call(`/api/admin/admins/${a.id}`, "PATCH", { password }));
                        }}
                        className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber disabled:opacity-50"
                      >
                        Reset password
                      </button>
                      <button
                        disabled={!!busy}
                        onClick={() => confirm(`Remove admin access from ${a.name}? Their account stays.`) && run(`d-${a.id}`, () => call(`/api/admin/admins/${a.id}`, "DELETE"))}
                        className="rounded-full border border-border px-3 py-1 text-red-600 hover:border-red-600 disabled:opacity-50"
                      >
                        Remove access
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
