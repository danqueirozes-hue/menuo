"use client";

import { useCallback, useEffect, useState } from "react";
import { LANGUAGES } from "@/lib/languages";

type Row = {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  text: string;
  provider: string | null;
  hits: number;
};

export function AdminTranslationMemoryPanel() {
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("");
  const [data, setData] = useState<{ total: number; reused: number; rows: Row[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (query: string, target: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/translation-memory?q=${encodeURIComponent(query)}&lang=${encodeURIComponent(target)}`);
      if (!res.ok) throw new Error(String(res.status));
      setData(await res.json());
    } catch {
      setError("Could not load the translation memory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => void load(q, lang), 300);
    return () => clearTimeout(id);
  }, [q, lang, load]);

  async function remove(row: Row) {
    if (!confirm(`Delete "${row.sourceText}" → "${row.text}" (${row.targetLang})? The next menu with this text will be translated again.`)) return;
    const res = await fetch(`/api/admin/translation-memory?id=${encodeURIComponent(row.id)}`, { method: "DELETE" });
    if (res.ok) setData((d) => (d ? { ...d, total: d.total - 1, rows: d.rows.filter((r) => r.id !== row.id) } : d));
  }

  return (
    <div className="rounded-xl border border-border bg-panel p-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a dish or section name…"
          className="min-w-0 flex-1 rounded-md border border-border bg-paper px-3 py-2 text-sm text-ink"
        />
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="rounded-md border border-border bg-paper px-3 py-2 text-sm text-ink"
        >
          <option value="">All languages</option>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.englishName}
            </option>
          ))}
        </select>
      </div>

      {data && (
        <p className="mt-3 text-xs text-ink-soft">
          {data.total.toLocaleString("en")} stored translations · reused {data.reused.toLocaleString("en")} times
          (each reuse is one request no provider had to answer).
        </p>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-ink-soft">
            <tr>
              <th className="py-1 pr-3 font-normal">Original</th>
              <th className="py-1 pr-3 font-normal">Translation</th>
              <th className="py-1 pr-3 font-normal">Provider</th>
              <th className="py-1 pr-3 font-normal">Reused</th>
              <th className="py-1" />
            </tr>
          </thead>
          <tbody>
            {data?.rows.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="py-2 pr-3 text-ink">
                  <span className="mr-1 text-xs text-ink-soft">{r.sourceLang}</span>
                  {r.sourceText}
                </td>
                <td className="py-2 pr-3 text-ink">
                  <span className="mr-1 text-xs text-ink-soft">{r.targetLang}</span>
                  {r.text}
                </td>
                <td className="py-2 pr-3 text-ink-soft">{r.provider ?? "—"}</td>
                <td className="py-2 pr-3 text-ink-soft">{r.hits}</td>
                <td className="py-2 text-right">
                  <button onClick={() => void remove(r)} className="text-xs text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.rows.length === 0 && !loading && (
          <p className="py-4 text-sm text-ink-soft">No entries yet. They appear as menus get translated.</p>
        )}
        {loading && <p className="py-2 text-xs text-ink-soft">Loading…</p>}
      </div>
    </div>
  );
}
