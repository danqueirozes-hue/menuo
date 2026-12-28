"use client";

import { useState } from "react";
import type { OpsDict } from "@/lib/dashboard-ops-content";
import type { GlossaryTermDTO } from "@/lib/glossary-api";

const input =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

type Draft = { id: string | null; term: string; mode: "keep" | "fixed"; translations: Record<string, string>; shared: boolean };
const EMPTY: Draft = { id: null, term: "", mode: "keep", translations: {}, shared: false };

/** Re-translates the menus a glossary change touched, batch by batch. */
async function retranslate(menuIds: string[], onProgress: (done: number) => void) {
  let done = 0;
  for (const menuId of menuIds) {
    for (let guard = 0; guard < 60; guard++) {
      const res = await fetch("/api/publish/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuId }),
      });
      if (!res.ok) break;
      const data = (await res.json().catch(() => ({}))) as { remaining?: number; translatedInBatch?: number };
      if (!data.remaining || !data.translatedInBatch) break;
    }
    onProgress(++done);
  }
}

export function GlossaryEditor({
  restaurantId,
  initial,
  languages,
  canShare,
  dict,
}: {
  restaurantId: string;
  initial: GlossaryTermDTO[];
  languages: { code: string; label: string }[];
  canShare: boolean;
  dict: OpsDict["glossary"];
}) {
  const [terms, setTerms] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function afterChange(menuIds: string[]) {
    if (!menuIds.length) return;
    setNotice(null);
    setProgress({ done: 0, total: menuIds.length });
    await retranslate(menuIds, (done) => setProgress({ done, total: menuIds.length }));
    setProgress(null);
    setNotice(dict.regenerated);
  }

  async function save() {
    if (!draft || !draft.term.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch(draft.id ? `/api/glossary/${draft.id}` : `/api/restaurants/${restaurantId}/glossary`, {
      method: draft.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, restaurantId }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.status === 409 ? dict.duplicate : dict.error);
      return;
    }
    const data = (await res.json()) as { term: GlossaryTermDTO; menuIds: string[] };
    setTerms((all) =>
      [...all.filter((t) => t.id !== data.term.id), data.term].sort((a, b) => a.term.localeCompare(b.term))
    );
    setDraft(null);
    await afterChange(data.menuIds);
  }

  async function remove(id: string) {
    if (!window.confirm(dict.confirmRemove)) return;
    const res = await fetch(`/api/glossary/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError(dict.error);
      return;
    }
    const data = (await res.json()) as { menuIds: string[] };
    setTerms((all) => all.filter((t) => t.id !== id));
    await afterChange(data.menuIds);
  }

  return (
    <div>
      {progress && (
        <p className="mb-4 rounded-lg bg-amber-soft/40 px-4 py-2 text-sm text-ink">
          {dict.regenerating.replace("{done}", String(progress.done)).replace("{total}", String(progress.total))}
        </p>
      )}
      {notice && !progress && <p className="mb-4 rounded-lg bg-green/10 px-4 py-2 text-sm text-green">{notice}</p>}

      {draft ? (
        <div className="rounded-2xl border border-border bg-panel p-5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">{dict.term}</label>
          <input
            className={`${input} mt-1`}
            value={draft.term}
            maxLength={120}
            placeholder={dict.termPlaceholder}
            onChange={(e) => setDraft({ ...draft, term: e.target.value })}
          />
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-soft">{dict.mode}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink">
            {(["keep", "fixed"] as const).map((m) => (
              <label key={m} className="flex items-center gap-2">
                <input type="radio" checked={draft.mode === m} onChange={() => setDraft({ ...draft, mode: m })} />
                {m === "keep" ? dict.modeKeep : dict.modeFixed}
              </label>
            ))}
          </div>
          {draft.mode === "fixed" && (
            <div className="mt-4">
              <p className="text-xs text-ink-soft">{dict.fixedHint}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {languages.map((l) => (
                  <label key={l.code} className="block text-xs text-ink-soft">
                    {l.label}
                    <input
                      className={`${input} mt-1`}
                      value={draft.translations[l.code] ?? ""}
                      maxLength={200}
                      onChange={(e) =>
                        setDraft({ ...draft, translations: { ...draft.translations, [l.code]: e.target.value } })
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
          {canShare && (
            <label className="mt-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={draft.shared} onChange={(e) => setDraft({ ...draft, shared: e.target.checked })} />
              {dict.shared}
            </label>
          )}
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          <div className="mt-5 flex gap-3">
            <button
              onClick={save}
              disabled={busy || !draft.term.trim()}
              className="rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90 disabled:opacity-50"
            >
              {dict.save}
            </button>
            <button onClick={() => (setDraft(null), setError(null))} className="text-sm text-ink-soft hover:text-amber">
              {dict.cancel}
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setDraft(EMPTY)}
          disabled={!!progress}
          className="rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90 disabled:opacity-50"
        >
          {dict.add}
        </button>
      )}

      {!draft && error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-white">
        {terms.length === 0 && <li className="p-5 text-sm text-ink-soft">{dict.empty}</li>}
        {terms.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-medium text-ink">{t.term}</p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {t.mode === "keep"
                  ? dict.modeKeep
                  : `${dict.modeFixed}: ${Object.entries(t.translations)
                      .map(([code, text]) => `${code} “${text}”`)
                      .join(", ")}`}
                {t.shared && <span className="ml-2 rounded-full bg-navy/5 px-2 py-0.5">{dict.sharedBadge}</span>}
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                disabled={!!progress}
                onClick={() => (setError(null), setDraft({ id: t.id, term: t.term, mode: t.mode, translations: t.translations, shared: t.shared }))}
                className="text-ink-soft hover:text-amber disabled:opacity-50"
              >
                {dict.edit}
              </button>
              <button disabled={!!progress} onClick={() => remove(t.id)} className="text-ink-soft hover:text-red-700 disabled:opacity-50">
                {dict.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
