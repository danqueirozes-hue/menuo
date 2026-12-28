"use client";

import { useState } from "react";
import type { Ops2Dict } from "@/lib/dashboard-ops2-content";

type Section = { id: string; name: string; items: { id: string; name: string; isAvailable: boolean }[] };

/** Quick "sold out" switches for service (E5): off = hidden from the menu. */
export function SoldOutList({ menus, dict }: { menus: { id: string; name: string; sections: Section[] }[]; dict: Ops2Dict["orders"] }) {
  const [available, setAvailable] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(menus.flatMap((m) => m.sections.flatMap((s) => s.items.map((i) => [i.id, i.isAvailable]))))
  );
  const [error, setError] = useState(false);

  async function toggle(id: string, value: boolean) {
    setAvailable((a) => ({ ...a, [id]: value }));
    setError(false);
    const res = await fetch(`/api/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: value }),
    }).catch(() => null);
    if (!res?.ok) {
      setAvailable((a) => ({ ...a, [id]: !value }));
      setError(true);
    }
  }

  return (
    <div>
      {error && <p className="mb-3 text-sm text-red-700">{dict.error}</p>}
      {menus.map((m) => (
        <div key={m.id} className="mb-6">
          {menus.length > 1 && <h3 className="mb-2 font-semibold text-ink">{m.name}</h3>}
          {m.sections.map((s) => (
            <div key={s.id} className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{s.name}</p>
              <ul className="mt-1 divide-y divide-border rounded-xl border border-border bg-white">
                {s.items.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-2">
                    <span className={available[i.id] ? "text-ink" : "text-ink-soft line-through"}>{i.name}</span>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={available[i.id]} onChange={(e) => toggle(i.id, e.target.checked)} />
                      {available[i.id] ? dict.available : dict.soldOut}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
