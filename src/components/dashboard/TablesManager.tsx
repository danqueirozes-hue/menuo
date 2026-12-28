"use client";

import { useState } from "react";
import Link from "next/link";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";
import type { OpsDict } from "@/lib/dashboard-ops-content";
import type { Ops2Dict } from "@/lib/dashboard-ops2-content";

type Table = { id: string; label: string; qrToken: string; active: boolean; spaceId?: string | null };
type Space = { id: string; name: string };

const input =
  "rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
}

export function TablesManager({
  restaurantId,
  siteUrl,
  initial,
  hasMenu,
  dict,
  initialSpaces = null,
  spacesDict,
}: {
  restaurantId: string;
  siteUrl: string;
  initial: Table[];
  hasMenu: boolean;
  dict: OpsDict["tables"];
  /** E6 (Hospitality): null when the plan has no spaces. */
  initialSpaces?: Space[] | null;
  spacesDict?: Ops2Dict["spaces"];
}) {
  const [spaces, setSpaces] = useState<Space[] | null>(initialSpaces);
  const [spaceName, setSpaceName] = useState("");
  const [tables, setTables] = useState(initial);
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const url = (t: Table) => `${siteUrl.replace(/\/$/, "")}/t/${t.qrToken}`;
  const fileName = (t: Table, ext: string) => `menuo-${dict.label.toLowerCase()}-${t.label.replace(/[^\w-]+/g, "_")}.${ext}`;

  async function add() {
    setBusy(true);
    setError(false);
    const res = await fetch(`/api/restaurants/${restaurantId}/tables`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    });
    setBusy(false);
    if (!res.ok) return setError(true);
    setTables(((await res.json()) as { tables: Table[] }).tables);
  }

  async function addSpace() {
    if (!spaceName.trim()) return;
    const res = await fetch(`/api/restaurants/${restaurantId}/spaces`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: spaceName }),
    });
    if (!res.ok) return setError(true);
    const { space } = (await res.json()) as { space: Space };
    setSpaces((all) => [...(all ?? []), space]);
    setSpaceName("");
  }

  async function removeSpace(id: string) {
    if (spacesDict && !window.confirm(spacesDict.confirmRemove)) return;
    const res = await fetch(`/api/spaces/${id}`, { method: "DELETE" });
    if (!res.ok) return setError(true);
    setSpaces((all) => (all ?? []).filter((s) => s.id !== id));
    setTables((all) => all.map((t) => (t.spaceId === id ? { ...t, spaceId: null } : t)));
  }

  async function patch(t: Table, body: Partial<{ label: string; active: boolean; regenerate: boolean; spaceId: string | null }>) {
    setError(false);
    const res = await fetch(`/api/tables/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return setError(true);
    const { table } = (await res.json()) as { table: Table };
    setTables((all) => all.map((x) => (x.id === table.id ? table : x)));
  }

  async function remove(t: Table) {
    if (!window.confirm(dict.confirmRemove)) return;
    const res = await fetch(`/api/tables/${t.id}`, { method: "DELETE" });
    if (!res.ok) return setError(true);
    setTables((all) => all.filter((x) => x.id !== t.id));
  }

  return (
    <div>
      {!hasMenu && <p className="mb-4 rounded-lg bg-amber-soft/40 px-4 py-2 text-sm text-ink">{dict.noMenu}</p>}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-panel p-5">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {dict.addCount}
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
            className={`${input} mt-1 block w-24`}
          />
        </label>
        <button
          onClick={add}
          disabled={busy}
          className="rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90 disabled:opacity-50"
        >
          {dict.addLabel}
        </button>
        <Link href={`/dashboard/r/${restaurantId}/calls`} prefetch={false} className="ml-auto text-sm font-medium text-amber hover:underline">
          {dict.callsLink} →
        </Link>
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{dict.error}</p>}

      {spaces && spacesDict && (
        <div className="mt-6 rounded-2xl border border-border bg-white p-5">
          <p className="font-semibold text-ink">{spacesDict.title}</p>
          <p className="mt-1 text-sm text-ink-soft">{spacesDict.intro}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {spaces.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1 text-sm text-ink">
                {s.name}
                <button onClick={() => removeSpace(s.id)} aria-label={spacesDict.remove} className="text-ink-soft hover:text-red-700">
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input value={spaceName} maxLength={40} placeholder={spacesDict.name} onChange={(e) => setSpaceName(e.target.value)} className={input} />
            <button onClick={addSpace} className="rounded-full border border-border px-4 py-2 text-sm font-medium text-ink hover:border-amber">
              {spacesDict.add}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-white">
        {tables.length === 0 && <li className="p-5 text-sm text-ink-soft">{dict.empty}</li>}
        {tables.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="text-sm text-ink-soft">{dict.label}</span>
            <input
              defaultValue={t.label}
              maxLength={20}
              onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== t.label && patch(t, { label: e.target.value.trim() })}
              className={`${input} w-24`}
            />
            {spaces && spaces.length > 0 && spacesDict && (
              <select value={t.spaceId ?? ""} onChange={(e) => patch(t, { spaceId: e.target.value || null })} className={input}>
                <option value="">{spacesDict.none}</option>
                {spaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={t.active} onChange={(e) => patch(t, { active: e.target.checked })} />
              {t.active ? dict.active : dict.inactive}
            </label>
            <div className="ml-auto flex flex-wrap gap-3 text-sm">
              <button
                onClick={async () => download(await generateQrDataUrl(url(t)), fileName(t, "png"))}
                className="text-ink-soft hover:text-amber"
              >
                {dict.qrPng}
              </button>
              <button
                onClick={async () => {
                  const svg = await generateQrSvg(url(t));
                  const href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
                  download(href, fileName(t, "svg"));
                  setTimeout(() => URL.revokeObjectURL(href), 1000);
                }}
                className="text-ink-soft hover:text-amber"
              >
                {dict.qrSvg}
              </button>
              <button
                onClick={() => window.confirm(dict.confirmNewQr) && patch(t, { regenerate: true })}
                className="text-ink-soft hover:text-amber"
              >
                {dict.newQr}
              </button>
              <button onClick={() => remove(t)} className="text-ink-soft hover:text-red-700">
                {dict.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
