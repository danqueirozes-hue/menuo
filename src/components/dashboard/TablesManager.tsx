"use client";

import { useState } from "react";
import Link from "next/link";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";
import type { OpsDict } from "@/lib/dashboard-ops-content";

type Table = { id: string; label: string; qrToken: string; active: boolean };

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
}: {
  restaurantId: string;
  siteUrl: string;
  initial: Table[];
  hasMenu: boolean;
  dict: OpsDict["tables"];
}) {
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

  async function patch(t: Table, body: Partial<{ label: string; active: boolean; regenerate: boolean }>) {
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
