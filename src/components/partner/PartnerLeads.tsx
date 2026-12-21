"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { countryName, stageLabel } from "@/lib/partner-commission";

type Lead = {
  id: string;
  email: string;
  otherEmails: string | null;
  name: string;
  countryCode: string;
  region: string | null;
  city: string | null;
  website: string | null;
  phone: string | null;
  partnerId: string | null;
  holderName: string | null;
  holderStage: string | null;
  deal: { id: string; stage: string } | null;
};

type LeadsResponse = {
  total: number;
  page: number;
  pageSize: number;
  leads: Lead[];
  regions: { region: string; count: number }[];
  countries: { code: string; count: number }[];
};

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

export function PartnerLeads({ selfId, isAdmin, team }: { selfId: string; isAdmin: boolean; team: { id: string; name: string }[] }) {
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [q, setQ] = useState("");
  const [holder, setHolder] = useState(isAdmin ? "free" : "");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [target, setTarget] = useState(selfId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const p = new URLSearchParams({ page: String(page) });
      if (country) p.set("country", country);
      if (region) p.set("region", region);
      if (q.trim()) p.set("q", q.trim());
      if (holder) p.set("holder", holder);
      const res = await fetch(`/api/partner/leads?${p}`);
      const json = res.ok ? await res.json() : null;
      if (!cancelled) {
        setData(json);
        setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [country, region, q, holder, page, reload]);

  // A lead can be selected if it is free, or (admins) held but untouched.
  const selectable = (l: Lead) => !l.partnerId || (isAdmin && l.partnerId !== target && l.holderStage === "lead") || (l.partnerId === selfId && !l.deal);
  const pageSelectable = data?.leads.filter(selectable) ?? [];
  const allOnPage = pageSelectable.length > 0 && pageSelectable.every((l) => selected.has(l.id));

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function toggleAll() {
    setSelected((s) => {
      const n = new Set(s);
      for (const l of pageSelectable) {
        if (allOnPage) n.delete(l.id);
        else n.add(l.id);
      }
      return n;
    });
  }

  async function send() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/partner/leads/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadIds: [...selected], partnerId: target }),
    });
    const json = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) {
      setMessage({ ok: false, text: json?.error ?? "Não foi possível enviar os leads." });
      return;
    }
    const who = target === selfId ? "para as suas Negociações" : `para ${team.find((t) => t.id === target)?.name ?? "o usuário"}`;
    const parts = [`${json.added} lead(s) enviado(s) ${who}, na etapa Lead.`];
    if (json.already) parts.push(`${json.already} já estava(m) lá.`);
    if (json.skipped) parts.push(`${json.skipped} não puderam ser enviados (já estão sendo trabalhados por outra pessoa).`);
    setMessage({ ok: true, text: parts.join(" ") });
    setSelected(new Set());
    setReload((r) => r + 1);
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const reset = () => {
    setPage(1);
    setSelected(new Set());
  };

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-4">
        <select value={country} onChange={(e) => { setCountry(e.target.value); setRegion(""); reset(); }} className={inputCls}>
          <option value="">Todos os países</option>
          {data?.countries.map((c) => (
            <option key={c.code} value={c.code}>{countryName(c.code)} ({c.count})</option>
          ))}
        </select>
        <select value={region} onChange={(e) => { setRegion(e.target.value); reset(); }} className={inputCls} disabled={!country}>
          <option value="">{country ? "Todas as regiões" : "Região (escolha um país)"}</option>
          {data?.regions.map((r) => (
            <option key={r.region} value={r.region}>{r.region} ({r.count})</option>
          ))}
        </select>
        <input value={q} onChange={(e) => { setQ(e.target.value); reset(); }} placeholder="Buscar nome, e-mail, cidade" className={inputCls} />
        <select value={holder} onChange={(e) => { setHolder(e.target.value); reset(); }} className={inputCls}>
          {!isAdmin && <option value="">Livres e meus</option>}
          {isAdmin && <option value="">Todos os leads</option>}
          <option value="free">Só livres</option>
          <option value="mine">Só os meus</option>
          {isAdmin && team.filter((t) => t.id !== selfId).map((t) => (
            <option key={t.id} value={t.id}>Com {t.name}</option>
          ))}
        </select>
      </div>

      <div className="sticky top-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-paper/95 px-3 py-2 backdrop-blur">
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          {data ? `${data.total} leads` : "Carregando…"}
          {loading && <Loader2 size={13} className="animate-spin" />}
          {selected.size > 0 && <span className="font-medium text-ink">· {selected.size} selecionado(s)</span>}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <select value={target} onChange={(e) => { setTarget(e.target.value); setSelected(new Set()); }} className="rounded-md border border-border bg-panel px-2 py-1.5 text-sm">
              <option value={selfId}>Para mim</option>
              {team.filter((t) => t.id !== selfId).map((t) => (
                <option key={t.id} value={t.id}>Para {t.name}</option>
              ))}
            </select>
          )}
          <button
            onClick={send}
            disabled={busy || selected.size === 0}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-1.5 text-sm text-paper hover:bg-navy-soft disabled:opacity-40"
          >
            {busy && <Loader2 size={13} className="animate-spin" />}
            {isAdmin && target !== selfId ? "Distribuir selecionados" : "Usar selecionados"}
          </button>
        </div>
      </div>
      {message && (
        <p className={`mt-2 text-sm ${message.ok ? "text-green" : "text-red-600"}`}>
          {message.text}{" "}
          {message.ok && target === selfId && (
            <Link href="/parceiros/negociacoes" className="text-amber hover:underline">Abrir Negociações →</Link>
          )}
        </p>
      )}

      <div className="mt-2 overflow-x-auto rounded-lg border border-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="w-10 px-3 py-2">
                <input type="checkbox" checked={allOnPage} onChange={toggleAll} disabled={pageSelectable.length === 0} aria-label="Selecionar todos da página" className="accent-amber" />
              </th>
              <th className="px-3 py-2 font-medium">Restaurante</th>
              <th className="px-3 py-2 font-medium">Contato</th>
              <th className="px-3 py-2 font-medium">Local</th>
              <th className="px-3 py-2 font-medium">Situação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data?.leads.map((l) => {
              const can = selectable(l);
              return (
                <tr key={l.id} className={`align-top ${selected.has(l.id) ? "bg-amber/5" : ""}`}>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selected.has(l.id)}
                      onChange={() => toggle(l.id)}
                      disabled={!can}
                      aria-label={`Selecionar ${l.name}`}
                      className="accent-amber disabled:opacity-30"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <p className="text-ink">{l.name}</p>
                    {l.website && (
                      <a href={l.website} target="_blank" rel="noreferrer" className="text-xs text-amber hover:underline">
                        {l.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").slice(0, 40)}
                      </a>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <a href={`mailto:${l.email}`} className="text-ink hover:text-amber">{l.email}</a>
                    {l.otherEmails && <p className="text-xs text-ink-soft">{l.otherEmails}</p>}
                    {l.phone && <p className="text-xs text-ink-soft">{l.phone}</p>}
                  </td>
                  <td className="px-3 py-2 text-ink-soft">
                    {[l.city, l.region, countryName(l.countryCode)].filter(Boolean).join(", ")}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-xs">
                    {l.deal ? (
                      <Link href={`/parceiros/negociacoes?deal=${l.deal.id}`} className="text-amber hover:underline">
                        Seu · {stageLabel(l.deal.stage)} →
                      </Link>
                    ) : l.partnerId ? (
                      <span className="text-ink-soft">
                        {l.holderName ?? "Reservado"}
                        {l.holderStage ? ` · ${stageLabel(l.holderStage)}` : ""}
                      </span>
                    ) : (
                      <span className="text-green">Livre</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {data && data.leads.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-sm text-ink-soft">Nenhum lead encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-border px-3 py-1 disabled:opacity-40">←</button>
          <span className="text-ink-soft">{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-border px-3 py-1 disabled:opacity-40">→</button>
        </div>
      )}
    </div>
  );
}
