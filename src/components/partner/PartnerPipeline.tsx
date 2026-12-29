"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, Plus, Search, X } from "lucide-react";
import type { ClientDeal } from "@/lib/partner-deals";
import { countryName, PIPELINE_STAGES, type DealStage } from "@/lib/partner-commission";
import { PLAN_ORDER, PLANS, getPlan } from "@/lib/plans";

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";
const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-ink-soft";

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? "Algo deu errado. Tente de novo.");
  return json;
}

function planText(d: { plan: string | null; interval: string }) {
  const p = d.plan ? getPlan(d.plan) : null;
  return p ? `${p.name} · ${d.interval === "annual" ? "anual" : "mensal"}` : null;
}

/** Portal admins: whose pipeline is on screen ("todos" = everyone) and the team. */
export type PipelineScope = { selfId: string; viewing: string; team: { id: string; name: string }[] };

export function PartnerPipeline({
  initialDeals,
  openDealId,
  scope,
}: {
  initialDeals: ClientDeal[];
  openDealId?: string;
  scope?: PipelineScope;
}) {
  const viewingOther = !!scope && scope.viewing !== scope.selfId;
  const baseHref = scope && viewingOther ? `/parceiros/negociacoes?de=${scope.viewing}` : "/parceiros/negociacoes";
  const router = useRouter();
  const [deals, setDeals] = useState(initialDeals);
  const [editing, setEditing] = useState<ClientDeal | null>(() => initialDeals.find((d) => d.id === openDealId) ?? null);
  const [creating, setCreating] = useState(false);
  const [showLost, setShowLost] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Drop the ?deal= param once the card is open, so a refresh doesn't reopen it.
  useEffect(() => {
    if (openDealId) router.replace(baseHref, { scroll: false });
  }, [openDealId, router, baseHref]);

  const lost = useMemo(() => deals.filter((d) => d.stage === "lost"), [deals]);

  function upsert(deal: ClientDeal) {
    setDeals((list) => (list.some((d) => d.id === deal.id) ? list.map((d) => (d.id === deal.id ? deal : d)) : [deal, ...list]));
  }

  async function move(id: string, stage: DealStage) {
    const before = deals.find((d) => d.id === id);
    if (!before || before.stage === stage) return;
    setError(null);
    upsert({ ...before, stage });
    try {
      const { deal } = await api(`/api/partner/deals/${id}`, "PATCH", { stage });
      upsert(deal);
    } catch (e) {
      upsert(before);
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">Negociações</h1>
          <p className="mt-1 text-sm text-ink-soft">Arraste os cards entre as etapas ou abra um card para editar.</p>
        </div>
        {scope && (
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            Pipeline de
            <select
              value={scope.viewing}
              onChange={(e) => {
                const v = e.target.value;
                router.push(v === scope.selfId ? "/parceiros/negociacoes" : `/parceiros/negociacoes?de=${v}`);
              }}
              className="rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none"
            >
              <option value={scope.selfId}>Meu pipeline</option>
              <option value="todos">Toda a equipe</option>
              {scope.team
                .filter((p) => p.id !== scope.selfId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
        )}
        {!viewingOther && (
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
        >
          <Plus size={16} /> Nova negociação
        </button>
        )}
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex gap-3 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const cards = deals.filter((d) => d.stage === stage.key);
          return (
            <section
              key={stage.key}
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(stage.key);
              }}
              onDragLeave={() => setOverStage((s) => (s === stage.key ? null : s))}
              onDrop={(e) => {
                e.preventDefault();
                setOverStage(null);
                const id = e.dataTransfer.getData("text/plain") || dragId;
                if (id) move(id, stage.key);
              }}
              className={`flex w-64 shrink-0 flex-col rounded-xl border p-2 transition-colors ${
                overStage === stage.key ? "border-amber bg-amber/10" : "border-border bg-panel/60"
              }`}
            >
              <header className="flex items-center justify-between px-2 py-1.5">
                <h2 className={`text-sm font-medium ${stage.key === "won" ? "text-green" : "text-ink"}`}>{stage.label}</h2>
                <span className="rounded-full bg-paper px-2 text-xs text-ink-soft">{cards.length}</span>
              </header>
              <div className="flex min-h-24 flex-col gap-2">
                {cards.map((d) => (
                  <DealCard
                    key={d.id}
                    deal={d}
                    showOwner={scope?.viewing === "todos"}
                    onOpen={() => setEditing(d)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", d.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragId(d.id);
                    }}
                    onDragEnd={() => setDragId(null)}
                    dragging={dragId === d.id}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {lost.length > 0 && (
        <div className="mt-2">
          <button onClick={() => setShowLost((v) => !v)} className="text-sm text-ink-soft hover:text-amber">
            {showLost ? "Ocultar" : "Mostrar"} negociações perdidas ({lost.length})
          </button>
          {showLost && (
            <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {lost.map((d) => (
                <DealCard key={d.id} deal={d} showOwner={scope?.viewing === "todos"} onOpen={() => setEditing(d)} />
              ))}
            </div>
          )}
        </div>
      )}

      {(editing || creating) && (
        <DealModal
          key={editing?.id ?? "new"}
          deal={editing}
          team={scope?.team}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSaved={(deal) => {
            // Handed to someone else while looking at one person's pipeline.
            if (scope && scope.viewing !== "todos" && deal.partnerId !== scope.viewing) {
              setDeals((list) => list.filter((d) => d.id !== deal.id));
              setEditing(null);
              setCreating(false);
              return;
            }
            upsert(deal);
            setCreating(false);
            setEditing(deal);
          }}
          onDeleted={(id) => {
            setDeals((list) => list.filter((d) => d.id !== id));
            setEditing(null);
          }}
          onAddedLeads={(added) => {
            added.forEach(upsert);
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}

function DealCard({
  deal,
  showOwner,
  onOpen,
  onDragStart,
  onDragEnd,
  dragging,
}: {
  deal: ClientDeal;
  showOwner?: boolean;
  onOpen: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  dragging?: boolean;
}) {
  const plan = planText(deal);
  return (
    <button
      type="button"
      draggable={!!onDragStart}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      className={`w-full cursor-pointer rounded-lg border border-border bg-panel p-3 text-left shadow-sm transition hover:border-amber ${
        dragging ? "opacity-40" : ""
      }`}
    >
      <p className="text-sm font-medium text-ink">{deal.name}</p>
      {showOwner && <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-amber">{deal.partnerName}</p>}
      {(deal.contactName || deal.city) && (
        <p className="mt-0.5 text-xs text-ink-soft">{[deal.contactName, deal.city].filter(Boolean).join(" · ")}</p>
      )}
      {plan && <p className="mt-2 inline-block rounded-full bg-amber/15 px-2 py-0.5 text-xs text-navy">{plan}</p>}
      {deal.stage === "won" &&
        (deal.customerEmail ? (
          <p className="mt-2 flex items-center gap-1 text-xs text-green">
            <CheckCircle2 size={12} /> Conta vinculada
          </p>
        ) : (
          <p className="mt-2 flex items-center gap-1 text-xs text-amber">
            <AlertTriangle size={12} /> Vincule a conta MENUO
          </p>
        ))}
    </button>
  );
}

type Form = {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  countryCode: string;
  plan: string;
  interval: string;
  stage: string;
  notes: string;
};

function toForm(d: ClientDeal | null): Form {
  return {
    name: d?.name ?? "",
    contactName: d?.contactName ?? "",
    email: d?.email ?? "",
    phone: d?.phone ?? "",
    city: d?.city ?? "",
    countryCode: d?.countryCode ?? "",
    plan: d?.plan ?? "",
    interval: d?.interval ?? "monthly",
    stage: d?.stage ?? "lead",
    notes: d?.notes ?? "",
  };
}

function DealModal({
  deal,
  team,
  onClose,
  onSaved,
  onDeleted,
  onAddedLeads,
}: {
  deal: ClientDeal | null;
  /** Portal admins: hand the deal to another partner. */
  team?: { id: string; name: string }[];
  onClose: () => void;
  onSaved: (d: ClientDeal) => void;
  onDeleted: (id: string) => void;
  onAddedLeads: (deals: ClientDeal[]) => void;
}) {
  const [mode, setMode] = useState<"lead" | "new">(deal ? "new" : "lead");
  const [form, setForm] = useState<Form>(() => toForm(deal));
  const [customerEmail, setCustomerEmail] = useState(deal?.customerEmail ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function payload() {
    return {
      ...form,
      countryCode: form.countryCode.trim().toUpperCase() || null,
      plan: form.plan || null,
      contactName: form.contactName || null,
      email: form.email || null,
      phone: form.phone || null,
      city: form.city || null,
      notes: form.notes || null,
    };
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (!form.name.trim()) throw new Error("Informe o nome do estabelecimento.");
      const { deal: saved } = deal
        ? await api(`/api/partner/deals/${deal.id}`, "PATCH", payload())
        : await api("/api/partner/deals", "POST", payload());
      onSaved(saved);
      if (!deal) onClose();
    });
  };

  const link = (email: string) =>
    run(async () => {
      const { deal: saved } = await api(`/api/partner/deals/${deal!.id}`, "PATCH", { customerEmail: email });
      onSaved(saved);
    });

  const reassign = (partnerId: string) =>
    run(async () => {
      const { deal: saved } = await api(`/api/partner/deals/${deal!.id}`, "PATCH", { partnerId });
      onSaved(saved);
    });

  const remove = () =>
    run(async () => {
      if (!confirm(`Excluir a negociação "${deal!.name}"?`)) return;
      await api(`/api/partner/deals/${deal!.id}`, "DELETE");
      onDeleted(deal!.id);
    });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-paper p-5 shadow-xl sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-xl text-ink">{deal ? deal.name : "Nova negociação"}</h2>
          <button onClick={onClose} aria-label="Fechar" className="text-ink-soft hover:text-ink">
            <X size={20} />
          </button>
        </div>

        {deal && team && team.length > 0 && (
          <label className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            Responsável
            <select
              value={deal.partnerId}
              disabled={busy || deal.commissions > 0}
              onChange={(e) => reassign(e.target.value)}
              className="rounded-md border border-border bg-panel px-3 py-1.5 text-sm text-ink focus:border-amber focus:outline-none disabled:opacity-60"
            >
              {team.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {deal.commissions > 0 && <span className="text-xs">(já gerou comissões: não pode mudar)</span>}
          </label>
        )}

        {!deal && (
          <div className="mt-4 inline-flex rounded-full border border-border p-1 text-sm">
            <button onClick={() => setMode("lead")} className={`rounded-full px-4 py-1.5 ${mode === "lead" ? "bg-navy text-paper" : "text-ink"}`}>
              Puxar dos Leads
            </button>
            <button onClick={() => setMode("new")} className={`rounded-full px-4 py-1.5 ${mode === "new" ? "bg-navy text-paper" : "text-ink"}`}>
              Criar novo
            </button>
          </div>
        )}

        {!deal && mode === "lead" ? (
          <LeadPicker onAdded={onAddedLeads} />
        ) : (
          <form onSubmit={save} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>Estabelecimento *</label>
                <input value={form.name} onChange={set("name")} className={inputCls} required />
              </div>
              <div>
                <label className={labelCls}>Pessoa de contato</label>
                <input value={form.contactName} onChange={set("contactName")} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Telefone</label>
                <input value={form.phone} onChange={set("phone")} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>E-mail</label>
                <input type="email" value={form.email} onChange={set("email")} className={inputCls} />
              </div>
              <div className="grid grid-cols-[1fr_5rem] gap-2">
                <div>
                  <label className={labelCls}>Cidade</label>
                  <input value={form.city} onChange={set("city")} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>País</label>
                  <input value={form.countryCode} onChange={set("countryCode")} maxLength={2} placeholder="IT" className={`${inputCls} uppercase`} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Plano</label>
                <select value={form.plan} onChange={set("plan")} className={inputCls}>
                  <option value="">A definir</option>
                  {PLAN_ORDER.map((k) => (
                    <option key={k} value={k}>{PLANS[k].name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Pagamento</label>
                <select value={form.interval} onChange={set("interval")} className={inputCls}>
                  <option value="monthly">Mensal</option>
                  <option value="annual">Anual</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Etapa</label>
                <select value={form.stage} onChange={set("stage")} className={inputCls}>
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                  <option value="lost">Perdida</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Anotações</label>
                <textarea value={form.notes} onChange={set("notes")} rows={4} className={inputCls} />
              </div>
            </div>

            {deal && (
              <div className="rounded-lg border border-border bg-panel p-4">
                <p className="text-sm font-medium text-ink">Conta MENUO do cliente</p>
                <p className="mt-1 text-xs text-ink-soft">
                  Informe o e-mail com que o cliente criou a conta no MENUO. As comissões são calculadas sobre os pagamentos dessa conta.
                </p>
                {deal.customerEmail ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-1.5 text-green">
                      <CheckCircle2 size={15} /> {deal.customerEmail}
                      {deal.customerPlan && (
                        <span className="text-ink-soft">
                          · {getPlan(deal.customerPlan)?.name ?? deal.customerPlan} ({deal.customerStatus})
                        </span>
                      )}
                    </span>
                    {deal.commissions === 0 && (
                      <button type="button" onClick={() => link("")} disabled={busy} className="text-xs text-ink-soft hover:text-red-600">
                        Desvincular
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="cliente@restaurante.com" className={inputCls} />
                    <button
                      type="button"
                      onClick={() => link(customerEmail)}
                      disabled={busy || !customerEmail.trim()}
                      className="shrink-0 rounded-full border border-border px-4 text-sm text-ink hover:border-amber hover:text-amber disabled:opacity-50"
                    >
                      Vincular
                    </button>
                  </div>
                )}
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {deal && deal.commissions === 0 ? (
                <button type="button" onClick={remove} disabled={busy} className="text-sm text-ink-soft hover:text-red-600">
                  Excluir
                </button>
              ) : (
                <span />
              )}
              <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft disabled:opacity-50">
                {busy && <Loader2 size={14} className="animate-spin" />} Salvar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

type PickLead = { id: string; name: string; email: string; city: string | null; countryCode: string; partnerId: string | null; deal: { id: string; stage: string } | null };

/** Pick one or more free leads: they go straight to the board as "Lead"
 * (qualification happens later, on the card). */
function LeadPicker({ onAdded }: { onAdded: (d: ClientDeal[]) => void }) {
  const [q, setQ] = useState("");
  const [leads, setLeads] = useState<PickLead[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const res = await fetch(`/api/partner/leads?${new URLSearchParams({ q: q.trim(), holder: "free" })}`);
      const json = res.ok ? await res.json() : null;
      if (!cancelled) setLeads(json?.leads ?? []);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function add() {
    setBusy(true);
    setError(null);
    try {
      const res = await api("/api/partner/leads/assign", "POST", { leadIds: [...selected] });
      if (!res.added) throw new Error("Esses leads já foram pegos por outra pessoa. Atualize a lista.");
      onAdded(res.deals);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lead livre por nome, e-mail ou cidade" className={`${inputCls} pl-9`} />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <ul className="mt-3 max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-panel">
        {leads === null && <li className="p-4 text-sm text-ink-soft">Carregando…</li>}
        {leads?.length === 0 && <li className="p-4 text-sm text-ink-soft">Nenhum lead livre encontrado.</li>}
        {leads?.map((l) => (
          <li key={l.id}>
            <label className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${selected.has(l.id) ? "bg-amber/5" : ""}`}>
              <input type="checkbox" checked={selected.has(l.id)} onChange={() => toggle(l.id)} className="accent-amber" />
              <span className="min-w-0">
                <span className="block truncate text-sm text-ink">{l.name}</span>
                <span className="block truncate text-xs text-ink-soft">{[l.email, l.city, countryName(l.countryCode)].filter(Boolean).join(" · ")}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-sm text-ink-soft">{selected.size} selecionado(s)</span>
        <button
          onClick={add}
          disabled={busy || selected.size === 0}
          className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft disabled:opacity-40"
        >
          {busy && <Loader2 size={14} className="animate-spin" />} Adicionar como Lead
        </button>
      </div>
    </div>
  );
}
