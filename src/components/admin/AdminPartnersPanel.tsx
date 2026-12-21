"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Loader2, Plus } from "lucide-react";
import { formatEuro, stageLabel } from "@/lib/partner-commission";
import { getPlan } from "@/lib/plans";

export type AdminPartnerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  countries: string;
  role: string;
  active: boolean;
  lastLoginAt: string | null;
  deals: number;
  won: number;
  pendingCents: number;
  paidCents: number;
  customers: { dealId: string; name: string; stage: string; customerEmail: string | null; plan: string | null; status: string | null }[];
  pending: { id: string; paidAt: string; deal: string; plan: string; interval: string; installment: number; totalCents: number }[];
};

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

async function call(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? "Request failed");
  return json;
}

export function AdminPartnersPanel({ partners }: { partners: AdminPartnerRow[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(partners.length === 0);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", countries: "" });
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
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
      await call("/api/admin/partners", "POST", form);
      setForm({ name: "", email: "", password: "", phone: "", countries: "" });
      setShowForm(false);
    });
  };

  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          Partners sign in at <Link href="/parceiros" className="text-amber hover:underline">/parceiros</Link> with the email and password set here.
        </p>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-ink hover:border-amber hover:text-amber"
        >
          <Plus size={13} /> New partner
        </button>
      </div>

      {showForm && (
        <form onSubmit={create} className="mt-4 grid gap-2 rounded-lg border border-border bg-paper p-4 sm:grid-cols-5">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          <input required type="email" placeholder="Email (login)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          <input required minLength={8} placeholder="Password (min. 8)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} />
          <input placeholder="Countries: IT, PT (empty = all)" value={form.countries} onChange={(e) => setForm({ ...form, countries: e.target.value })} className={inputCls} />
          <button disabled={busy === "create"} className="rounded-full bg-navy px-4 py-2 text-sm text-paper hover:bg-navy-soft disabled:opacity-50">
            {busy === "create" ? "Creating…" : "Create access"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Partner</th>
              <th className="px-3 py-2 font-medium">Countries</th>
              <th className="px-3 py-2 text-right font-medium">Deals</th>
              <th className="px-3 py-2 text-right font-medium">Won</th>
              <th className="px-3 py-2 text-right font-medium">To pay</th>
              <th className="px-3 py-2 text-right font-medium">Paid</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {partners.map((p) => (
              <PartnerRow key={p.id} p={p} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} busy={busy} run={run} />
            ))}
            {partners.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-sm text-ink-soft">No partners yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PartnerRow({
  p,
  open,
  onToggle,
  busy,
  run,
}: {
  p: AdminPartnerRow;
  open: boolean;
  onToggle: () => void;
  busy: string | null;
  run: (key: string, fn: () => Promise<unknown>) => void;
}) {
  const url = `/api/admin/partners/${p.id}`;
  return (
    <>
      <tr className={p.active ? "" : "opacity-50"}>
        <td className="px-3 py-2">
          <button onClick={onToggle} className="flex items-start gap-1 text-left">
            {open ? <ChevronDown size={15} className="mt-0.5" /> : <ChevronRight size={15} className="mt-0.5" />}
            <span>
              <span className="block text-ink">
                {p.name}
                {p.role === "admin" && <span className="ml-1.5 rounded-full bg-navy px-1.5 py-0.5 text-[10px] text-paper">Admin</span>}
                {!p.active && " (inactive)"}
              </span>
              <span className="block text-xs text-ink-soft">{p.email}</span>
            </span>
          </button>
        </td>
        <td className="px-3 py-2 text-ink-soft">{p.countries || "All"}</td>
        <td className="px-3 py-2 text-right text-ink-soft">{p.deals}</td>
        <td className="px-3 py-2 text-right text-ink-soft">{p.won}</td>
        <td className="px-3 py-2 text-right font-medium text-ink">{formatEuro(p.pendingCents)}</td>
        <td className="px-3 py-2 text-right text-ink-soft">{formatEuro(p.paidCents)}</td>
        <td className="px-3 py-2 text-right">
          {p.pendingCents > 0 && (
            <button
              disabled={!!busy}
              onClick={() => confirm(`Mark ${formatEuro(p.pendingCents)} as paid to ${p.name}?`) && run(`pay-${p.id}`, () => call(url, "PATCH", { payout: true }))}
              className="whitespace-nowrap rounded-full bg-green/15 px-3 py-1 text-xs text-green hover:bg-green/25 disabled:opacity-50"
            >
              {busy === `pay-${p.id}` ? "…" : "Mark as paid"}
            </button>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={7} className="bg-paper px-4 py-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <button disabled={!!busy} onClick={() => run(`sync-${p.id}`, () => call(url, "PATCH", { sync: true }))} className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber">
                {busy === `sync-${p.id}` ? <Loader2 size={12} className="inline animate-spin" /> : "Refresh commissions"}
              </button>
              <button
                disabled={!!busy}
                onClick={() => {
                  const password = prompt(`New password for ${p.name} (min. 8 characters):`);
                  if (password) run(`pw-${p.id}`, () => call(url, "PATCH", { password }));
                }}
                className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber"
              >
                Reset password
              </button>
              <button
                disabled={!!busy}
                onClick={() => {
                  const countries = prompt("Countries (ISO codes separated by commas, empty = all):", p.countries);
                  if (countries !== null) run(`c-${p.id}`, () => call(url, "PATCH", { countries }));
                }}
                className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber"
              >
                Edit countries
              </button>
              <button disabled={!!busy} onClick={() => run(`a-${p.id}`, () => call(url, "PATCH", { active: !p.active }))} className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber">
                {p.active ? "Deactivate" : "Reactivate"}
              </button>
              <button
                disabled={!!busy}
                onClick={() => run(`r-${p.id}`, () => call(url, "PATCH", { role: p.role === "admin" ? "user" : "admin" }))}
                className="rounded-full border border-border px-3 py-1 hover:border-amber hover:text-amber"
              >
                {p.role === "admin" ? "Make user" : "Make portal admin"}
              </button>
              <button
                disabled={!!busy}
                onClick={() => confirm(`Delete ${p.name}? Their deals and commission history are removed and their leads go back to the pool.`) && run(`d-${p.id}`, () => call(url, "DELETE"))}
                className="rounded-full border border-border px-3 py-1 text-red-600 hover:border-red-600"
              >
                Delete
              </button>
              <span className="self-center text-ink-soft">
                Last login: {p.lastLoginAt ? new Date(p.lastLoginAt).toLocaleString("en-GB") : "never"}
              </span>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Customers linked</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {p.customers.length === 0 && <li className="text-ink-soft">None yet.</li>}
                  {p.customers.map((c) => (
                    <li key={c.dealId} className="text-ink">
                      {c.name} <span className="text-ink-soft">· {c.customerEmail} · {c.plan ? getPlan(c.plan)?.name ?? c.plan : "no plan"} ({c.status ?? "—"}) · {stageLabel(c.stage)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Commissions to pay</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {p.pending.length === 0 && <li className="text-ink-soft">Nothing pending.</li>}
                  {p.pending.map((c) => (
                    <li key={c.id} className="flex justify-between gap-3 text-ink">
                      <span>
                        {new Date(c.paidAt).toLocaleDateString("en-GB")} · {c.deal} ·{" "}
                        <span className="text-ink-soft">{c.interval === "annual" ? "annual" : `month ${c.installment}`}</span>
                      </span>
                      <span>{formatEuro(c.totalCents)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
