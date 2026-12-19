"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { countryName, stageLabel } from "@/lib/partner-commission";

type Lead = {
  id: string;
  email: string;
  otherEmails: string | null;
  name: string;
  countryCode: string;
  region: string | null;
  city: string | null;
  address: string | null;
  website: string | null;
  phone: string | null;
  partnerId: string | null;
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


export function PartnerLeads() {
  const router = useRouter();
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const p = new URLSearchParams({ page: String(page) });
      if (country) p.set("country", country);
      if (region) p.set("region", region);
      if (q.trim()) p.set("q", q.trim());
      if (mine) p.set("mine", "1");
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
  }, [country, region, q, mine, page]);

  async function createDeal(lead: Lead) {
    setBusy(lead.id);
    setError(null);
    const res = await fetch("/api/partner/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: lead.id }),
    });
    const json = await res.json().catch(() => null);
    setBusy(null);
    if (!res.ok) {
      setError(json?.error ?? "Não foi possível criar a negociação.");
      return;
    }
    router.push(`/parceiros/negociacoes?deal=${json.deal.id}`);
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-4">
        <select value={country} onChange={(e) => { setCountry(e.target.value); setRegion(""); setPage(1); }} className={inputCls}>
          <option value="">Todos os países</option>
          {data?.countries.map((c) => (
            <option key={c.code} value={c.code}>{countryName(c.code)} ({c.count})</option>
          ))}
        </select>
        <select value={region} onChange={(e) => { setRegion(e.target.value); setPage(1); }} className={inputCls} disabled={!country}>
          <option value="">{country ? "Todas as regiões" : "Região (escolha um país)"}</option>
          {data?.regions.map((r) => (
            <option key={r.region} value={r.region}>{r.region} ({r.count})</option>
          ))}
        </select>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Buscar nome, e-mail, cidade" className={inputCls} />
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={mine} onChange={(e) => { setMine(e.target.checked); setPage(1); }} className="accent-amber" />
          Só os que estão comigo
        </label>
      </div>

      <p className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
        {data ? `${data.total} leads` : "Carregando…"}
        {loading && <Loader2 size={13} className="animate-spin" />}
      </p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-2 overflow-x-auto rounded-lg border border-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Restaurante</th>
              <th className="px-3 py-2 font-medium">Contato</th>
              <th className="px-3 py-2 font-medium">Local</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data?.leads.map((l) => (
              <tr key={l.id} className="align-top">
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
                <td className="px-3 py-2 text-right">
                  {l.deal ? (
                    <Link href={`/parceiros/negociacoes?deal=${l.deal.id}`} className="whitespace-nowrap text-xs text-amber hover:underline">
                      {stageLabel(l.deal.stage)} →
                    </Link>
                  ) : (
                    <button
                      onClick={() => createDeal(l)}
                      disabled={busy === l.id}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-border px-3 py-1 text-xs text-ink hover:border-amber hover:text-amber disabled:opacity-50"
                    >
                      {busy === l.id ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />} Criar negociação
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {data && data.leads.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm text-ink-soft">Nenhum lead encontrado.</td>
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
