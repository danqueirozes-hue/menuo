"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import type { GroupDict } from "@/lib/dashboard-group-content";

export type GridCell = { itemId: string; priceCents: number; localPrice: boolean; localHidden: boolean; isAvailable: boolean };
export type GridRow = { masterItemId: string; section: string; name: string; hasVariants: boolean; cells: (GridCell | null)[] };
type Column = { restaurantId: string; name: string; currency: string; isMaster: boolean };
type Change = { priceCents?: number; resetPrice?: boolean; localHidden?: boolean };

const th = "px-3 py-2 text-start text-xs font-semibold uppercase tracking-wide text-ink-soft";

function toCents(v: string): number | null {
  const n = Number(v.replace(",", ".").trim());
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

/** Group price grid: every location side by side, editable in place. */
export function GroupPriceGrid({
  masterMenuId,
  columns,
  rows,
  dict,
}: {
  masterMenuId: string;
  columns: Column[];
  rows: GridRow[];
  dict: GroupDict["prices"];
}) {
  const router = useRouter();
  const [changes, setChanges] = useState<Map<string, Change>>(new Map());
  const [drafts, setDrafts] = useState<Map<string, string>>(new Map());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [percent, setPercent] = useState("");
  const [adjustIn, setAdjustIn] = useState<Set<string>>(() => new Set(columns.map((c) => c.restaurantId)));

  const masterPriceDraft = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const c = r.cells[0]!;
      m.set(r.masterItemId, changes.get(c.itemId)?.priceCents ?? c.priceCents);
    }
    return m;
  }, [rows, changes]);

  function change(itemId: string, patch: Change) {
    setChanges((prev) => new Map(prev).set(itemId, { ...prev.get(itemId), ...patch }));
    setMsg(null);
  }

  async function post(url: string, method: string, body: unknown) {
    setBusy(true);
    setMsg(null);
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    const data = res ? await res.json().catch(() => ({})) : null;
    if (!res?.ok) {
      setMsg({ text: dict.error, error: true });
      return null;
    }
    return data ?? {};
  }

  async function save() {
    if (!changes.size) return;
    const ok = await post("/api/group/items", "PATCH", { changes: [...changes.entries()].map(([itemId, c]) => ({ itemId, ...c })) });
    if (!ok) return;
    setChanges(new Map());
    setDrafts(new Map());
    setMsg({ text: dict.saved });
    router.refresh();
  }

  async function setAvailable(masterItemId: string, available: boolean) {
    if (await post("/api/group/availability", "POST", { masterItemId, available })) router.refresh();
  }

  async function adjust() {
    const p = Number(percent.replace(",", "."));
    if (!Number.isFinite(p) || p === 0) return;
    if (!adjustIn.size) return setMsg({ text: dict.selectLocations, error: true });
    const data = await post("/api/group/adjust", "POST", { masterMenuId, restaurantIds: [...adjustIn], percent: p });
    if (!data) return;
    setPercent("");
    setChanges(new Map());
    setDrafts(new Map());
    setMsg({ text: dict.applied.replace("{n}", String(data.changed ?? 0)) });
    router.refresh();
  }

  return (
    <div className="mt-6">
      <div className="rounded-2xl border border-border bg-white p-4">
        <p className="font-semibold text-ink">{dict.adjustTitle}</p>
        <p className="mt-1 text-xs text-ink-soft">{dict.adjustHelp}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {columns.map((c) => (
            <label key={c.restaurantId} className="flex items-center gap-1.5 text-sm text-ink">
              <input
                type="checkbox"
                className="accent-amber"
                checked={adjustIn.has(c.restaurantId)}
                onChange={() =>
                  setAdjustIn((s) => {
                    const n = new Set(s);
                    if (n.has(c.restaurantId)) n.delete(c.restaurantId);
                    else n.add(c.restaurantId);
                    return n;
                  })
                }
              />
              {c.name}
            </label>
          ))}
          <span className="ms-auto flex items-center gap-1">
            <input
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              inputMode="decimal"
              placeholder="+5"
              className="w-20 rounded-lg border border-border px-2 py-1 text-end text-sm"
            />
            <span className="text-sm text-ink-soft">{dict.percent}</span>
            <button onClick={adjust} disabled={busy || !percent} className="ms-2 rounded-full bg-navy px-4 py-1.5 text-sm font-semibold text-paper disabled:opacity-40">
              {dict.apply}
            </button>
          </span>
        </div>
      </div>

      <div className="sticky top-0 z-10 mt-4 flex flex-wrap items-center gap-3 bg-paper/95 py-2">
        <button onClick={save} disabled={busy || !changes.size} className="rounded-full bg-amber px-4 py-1.5 text-sm font-semibold text-navy disabled:opacity-40">
          {busy ? dict.saving : dict.save}
        </button>
        {changes.size > 0 && <span className="text-sm text-ink-soft">{dict.unsaved}</span>}
        {msg && <span className={`text-sm ${msg.error ? "text-red-600" : "text-green"}`}>{msg.text}</span>}
      </div>

      <div className="mt-2 overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-max">
          <thead className="border-b border-border">
            <tr>
              <th className={th}>{dict.dish}</th>
              {columns.map((c) => (
                <th key={c.restaurantId} className={`${th} text-end`}>
                  {c.name}
                  {c.isMaster && <span className="ms-1 normal-case text-amber">({dict.masterCol})</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => {
              const showSection = i === 0 || rows[i - 1].section !== r.section;
              const allAvailable = r.cells.every((c) => !c || c.isAvailable);
              return (
                <FragmentRow key={r.masterItemId} showSection={showSection} section={r.section} colSpan={columns.length + 1}>
                  <tr className="align-top">
                    <td className="px-3 py-2 text-sm text-ink">
                      <p className="font-medium">{r.name}</p>
                      <button
                        onClick={() => setAvailable(r.masterItemId, !allAvailable)}
                        disabled={busy}
                        className={`mt-1 rounded-full border px-2 py-0.5 text-xs ${allAvailable ? "border-border text-ink-soft hover:border-red-400 hover:text-red-600" : "border-red-300 bg-red-50 text-red-700 hover:border-green hover:text-green"}`}
                      >
                        {allAvailable ? dict.soldOutAll : dict.availableAll}
                      </button>
                    </td>
                    {r.cells.map((c, idx) => {
                      const col = columns[idx];
                      if (!c) return <td key={col.restaurantId} className="px-3 py-2 text-end text-xs text-ink-soft">—</td>;
                      const ch = changes.get(c.itemId);
                      const hidden = ch?.localHidden ?? c.localHidden;
                      const local = col.isMaster ? false : ch?.resetPrice ? false : ch?.priceCents !== undefined ? true : c.localPrice;
                      const shownCents = col.isMaster
                        ? (ch?.priceCents ?? c.priceCents)
                        : local
                          ? (ch?.priceCents ?? c.priceCents)
                          : masterPriceDraft.get(r.masterItemId)!;
                      const draft = drafts.get(c.itemId);
                      return (
                        <td key={col.restaurantId} className={`px-3 py-2 text-end ${hidden ? "opacity-50" : ""}`}>
                          {r.hasVariants ? (
                            <span className="text-xs text-ink-soft">{dict.options}</span>
                          ) : (
                            <input
                              aria-label={`${r.name} · ${col.name}`}
                              inputMode="decimal"
                              value={draft ?? (shownCents / 100).toFixed(2)}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDrafts((d) => new Map(d).set(c.itemId, v));
                                const cents = toCents(v);
                                if (cents !== null) change(c.itemId, { priceCents: cents, resetPrice: undefined });
                              }}
                              className={`w-24 rounded-lg border px-2 py-1 text-end text-sm tabular-nums ${local ? "border-amber" : "border-border"}`}
                            />
                          )}
                          {!col.isMaster && (
                            <div className="mt-1 flex items-center justify-end gap-2 text-[11px] text-ink-soft">
                              {!r.hasVariants &&
                                (local ? (
                                  <button
                                    title={dict.reset}
                                    onClick={() => {
                                      setDrafts((d) => {
                                        const n = new Map(d);
                                        n.delete(c.itemId);
                                        return n;
                                      });
                                      change(c.itemId, { resetPrice: true, priceCents: undefined });
                                    }}
                                    className="flex items-center gap-0.5 text-amber hover:underline"
                                  >
                                    <RotateCcw size={11} /> {dict.local}
                                  </button>
                                ) : (
                                  <span>{dict.follows}</span>
                                ))}
                              <button
                                title={hidden ? dict.show : dict.hide}
                                aria-label={hidden ? dict.show : dict.hide}
                                onClick={() => change(c.itemId, { localHidden: !hidden })}
                                className="hover:text-amber"
                              >
                                {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                              </button>
                            </div>
                          )}
                          {hidden && <p className="text-[11px] text-ink-soft">{dict.hidden}</p>}
                          {!c.isAvailable && <p className="text-[11px] text-red-600">{dict.soldOut}</p>}
                        </td>
                      );
                    })}
                  </tr>
                </FragmentRow>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentRow({ showSection, section, colSpan, children }: { showSection: boolean; section: string; colSpan: number; children: React.ReactNode }) {
  return (
    <>
      {showSection && (
        <tr className="bg-paper/60">
          <td colSpan={colSpan} className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {section}
          </td>
        </tr>
      )}
      {children}
    </>
  );
}
