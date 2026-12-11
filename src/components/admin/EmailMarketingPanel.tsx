"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, Mail, Search, Trash2 } from "lucide-react";
import { LEAD_STATUSES, MARKETING_COUNTRIES, marketingCountry } from "@/lib/marketing-countries";
import { LEAD_SEARCH_MAX_PER_AREA, PLACE_TYPES, type LeadSearchProgress } from "@/lib/lead-search";

export type LeadSearchRow = {
  id: string;
  countryCode: string;
  region: string | null;
  cities: string;
  placeTypes: string;
  limit: number;
  status: string;
  placesFound: number;
  sitesChecked: number;
  alreadyCaptured: number;
  remaining: number;
  leadsAdded: number;
  error: string | null;
  createdAt: string;
};

function progressText(p: LeadSearchProgress | undefined): string {
  if (!p || p.stage === "areas") return "Finding the areas…";
  if (p.stage === "places") return `Listing places… ${p.placesFound}`;
  return `Looking for emails on websites: ${p.sitesChecked} / ${p.sitesTotal} (${p.placesFound} places)`;
}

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
  rating: number | null;
  reviews: number | null;
  status: string;
  createdAt: string;
};

type LeadsResponse = { total: number; page: number; pageSize: number; leads: Lead[]; regions: { region: string; count: number }[] };

const inputCls =
  "w-full rounded-md border border-border bg-paper px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber";

function ColdEmailNote({ code }: { code: string }) {
  const rule = marketingCountry(code)?.coldEmail;
  if (rule === "consent")
    return <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] text-red-600">Cold email needs prior consent</span>;
  if (rule === "b2b-ok")
    return <span className="rounded-full bg-green/10 px-2 py-0.5 text-[11px] text-green">B2B email allowed with opt-out</span>;
  return <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] text-ink-soft">Check cold-email rules</span>;
}

/** Admin "Email Marketing" section. Tab 1: capture restaurant leads (with
 * email) from OpenStreetMap + their websites, by country/region/city.
 * Tab 2 (campaigns) comes next. */
export function EmailMarketingPanel({ initialSearches }: { initialSearches: LeadSearchRow[] }) {
  const [tab, setTab] = useState<"capture" | "campaigns">("capture");

  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <div className="flex gap-1 rounded-full bg-paper p-1 w-fit">
        {(["capture", "campaigns"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? "bg-navy text-paper" : "text-ink-soft hover:text-amber"}`}
          >
            {t === "capture" ? "Lead capture" : "Campaigns"}
          </button>
        ))}
      </div>
      {tab === "capture" ? (
        <LeadCapture initialSearches={initialSearches} />
      ) : (
        <p className="mt-6 text-sm text-ink-soft">Campaigns (selecting leads by country and sending) come in the next step.</p>
      )}
    </div>
  );
}

function LeadCapture({ initialSearches }: { initialSearches: LeadSearchRow[] }) {
  const [countryCode, setCountryCode] = useState("PT");
  const [region, setRegion] = useState("");
  const [cities, setCities] = useState("");
  const [placeTypes, setPlaceTypes] = useState<string[]>(["restaurant"]);
  const [limit, setLimit] = useState(200);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [searches, setSearches] = useState(initialSearches);
  const [progress, setProgress] = useState<Record<string, LeadSearchProgress>>({});
  const [refreshKey, setRefreshKey] = useState(0);

  const cityList = cities.split("\n").map((c) => c.trim()).filter(Boolean);
  const maxPlaces = Math.min(1500, Math.max(1, cityList.length) * limit);

  function toggleType(key: string) {
    setPlaceTypes((t) => (t.includes(key) ? t.filter((x) => x !== key) : [...t, key]));
  }

  async function start(e: React.FormEvent) {
    e.preventDefault();
    if (!placeTypes.length) {
      setFormError("Pick at least one type of place.");
      return;
    }
    setBusy(true);
    setFormError(null);
    const res = await fetch("/api/admin/marketing/searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryCode, region, cities: cityList, placeTypes, limit }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setFormError(data.error || "Could not start the search.");
      return;
    }
    setSearches((s) => [
      {
        id: data.id, countryCode, region: region || null, cities: cityList.join("\n"), placeTypes: placeTypes.join(","), limit,
        status: "pending", placesFound: 0, sitesChecked: 0, alreadyCaptured: 0, remaining: 0, leadsAdded: 0, error: null, createdAt: new Date().toISOString(),
      },
      ...s,
    ]);
  }

  // Poll running searches every 4 s; the server saves the leads when done.
  const pendingIds = searches.filter((s) => s.status === "pending" || s.status === "saving").map((s) => s.id).join(",");
  useEffect(() => {
    if (!pendingIds) return;
    const timer = setInterval(async () => {
      for (const id of pendingIds.split(",")) {
        const res = await fetch(`/api/admin/marketing/searches/${id}`);
        if (!res.ok) continue;
        const { search, progress: p } = await res.json();
        if (p) setProgress((all) => ({ ...all, [id]: p }));
        if (search && search.status !== "pending" && search.status !== "saving") {
          setSearches((all) => all.map((x) => (x.id === id ? { ...x, ...search, createdAt: x.createdAt } : x)));
          setRefreshKey((k) => k + 1);
        }
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [pendingIds]);

  return (
    <div className="mt-6 space-y-8">
      <p className="rounded-lg bg-paper px-4 py-3 text-xs leading-relaxed text-ink-soft">
        Free sources: places come from OpenStreetMap and the email is read from the place&apos;s website (home and contact
        pages). Coverage is good in big and touristic cities and thinner in small towns. A search takes a few minutes.
      </p>

      <form onSubmit={start} className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-ink-soft">Country</label>
          <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className={inputCls}>
            {MARKETING_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="mt-1.5">
            <ColdEmailNote code={countryCode} />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-ink-soft">Region (optional)</label>
          <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. Algarve, Toscana, Andalucía" className={inputCls} />
        </div>
        <div>
          <label className="text-xs font-medium text-ink-soft">Cities (one per line, optional)</label>
          <textarea
            value={cities}
            onChange={(e) => setCities(e.target.value)}
            rows={4}
            placeholder={"Faro\nLagos\nAlbufeira"}
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-ink-soft">
            Empty = the whole region (or the whole country, if no region). Cities are looked up inside the region when one is given.
          </p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-ink-soft">Type of place</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {PLACE_TYPES.map((t) => (
                <label key={t.key} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm text-ink">
                  <input type="checkbox" checked={placeTypes.includes(t.key)} onChange={() => toggleType(t.key)} className="accent-amber" />
                  {t.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink-soft">Places per city (max {LEAD_SEARCH_MAX_PER_AREA})</label>
            <input
              type="number"
              min={1}
              max={LEAD_SEARCH_MAX_PER_AREA}
              value={limit}
              onChange={(e) => setLimit(Math.min(LEAD_SEARCH_MAX_PER_AREA, Math.max(1, Number(e.target.value) || 1)))}
              className={inputCls}
            />
            <p className="mt-1 text-[11px] text-ink-soft">
              Up to {maxPlaces} places with a website or email (max 1500 per search). Only those where an email is found become leads.
            </p>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-medium text-paper hover:bg-navy-soft disabled:opacity-50"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} Find leads
          </button>
          {formError && <p className="text-sm text-red-600">{formError}</p>}
        </div>
      </form>

      {searches.length > 0 && (
        <div>
          <p className="text-sm font-medium text-ink">Recent searches</p>
          <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
            {searches.slice(0, 8).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                <span className="text-ink">
                  {[s.cities.split("\n").filter(Boolean).join(", "), s.region, marketingCountry(s.countryCode)?.name ?? s.countryCode].filter(Boolean).join(" · ")}
                  <span className="ml-2 text-xs text-ink-soft">
                    {s.placeTypes.split(",").join(", ")} · {new Date(s.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                </span>
                {s.status === "pending" || s.status === "saving" ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-amber">
                    <Loader2 size={13} className="animate-spin" /> {progressText(progress[s.id])}
                  </span>
                ) : s.status === "failed" ? (
                  <span className="text-xs text-red-600">Failed: {s.error}</span>
                ) : (
                  <span className="text-right text-xs text-green">
                    {s.placesFound} new places · {s.sitesChecked} websites checked · {s.leadsAdded} new leads
                    <span className="block text-ink-soft">
                      {s.alreadyCaptured > 0 && `${s.alreadyCaptured} skipped (checked before) · `}
                      {s.remaining > 0 ? `${s.remaining} places left: run again for the next block` : "All places in this area checked"}
                    </span>
                    {s.error && <span className="block text-amber">{s.error}</span>}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <LeadsTable refreshKey={refreshKey} />
    </div>
  );
}

function LeadsTable({ refreshKey }: { refreshKey: number }) {
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const query = useCallback(
    (extra: Record<string, string> = {}) => {
      const p = new URLSearchParams();
      if (country) p.set("country", country);
      if (region) p.set("region", region);
      if (status) p.set("status", status);
      if (q.trim()) p.set("q", q.trim());
      for (const [k, v] of Object.entries(extra)) p.set(k, v);
      return p.toString();
    },
    [country, region, status, q]
  );

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await fetch(`/api/admin/marketing/leads?${query({ page: String(page) })}`);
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
  }, [query, page, refreshKey]);

  async function setLeadStatus(id: string, value: string) {
    setData((d) => d && { ...d, leads: d.leads.map((l) => (l.id === id ? { ...l, status: value } : l)) });
    await fetch(`/api/admin/marketing/leads/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: value }) });
  }

  async function remove(lead: Lead) {
    if (!confirm(`Delete ${lead.email}?`)) return;
    setData((d) => d && { ...d, total: d.total - 1, leads: d.leads.filter((l) => l.id !== lead.id) });
    await fetch(`/api/admin/marketing/leads/${lead.id}`, { method: "DELETE" });
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Mail size={15} /> Leads {data && <span className="text-ink-soft">({data.total})</span>}
          {loading && <Loader2 size={13} className="animate-spin text-ink-soft" />}
        </p>
        <a
          href={`/api/admin/marketing/leads?${query({ format: "csv" })}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-ink hover:border-amber hover:text-amber"
        >
          <Download size={13} /> Export CSV
        </a>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <select value={country} onChange={(e) => { setCountry(e.target.value); setRegion(""); setPage(1); }} className={inputCls}>
          <option value="">All countries</option>
          {MARKETING_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>
        <select value={region} onChange={(e) => { setRegion(e.target.value); setPage(1); }} className={inputCls} disabled={!country}>
          <option value="">{country ? "All regions" : "Region (pick a country)"}</option>
          {data?.regions.map((r) => (
            <option key={r.region} value={r.region}>{r.region} ({r.count})</option>
          ))}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputCls}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, email, city" className={inputCls} />
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Restaurant</th>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Location</th>
              <th className="px-3 py-2 font-medium">Rating</th>
              <th className="px-3 py-2 font-medium">Status</th>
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
                  <p className="text-ink">{l.email}</p>
                  {l.otherEmails && <p className="text-xs text-ink-soft">{l.otherEmails}</p>}
                </td>
                <td className="px-3 py-2 text-ink-soft">
                  {[l.city, l.region, l.countryCode].filter(Boolean).join(", ")}
                </td>
                <td className="px-3 py-2 text-ink-soft">{l.rating != null ? `${l.rating} (${l.reviews ?? 0})` : "—"}</td>
                <td className="px-3 py-2">
                  <select value={l.status} onChange={(e) => setLeadStatus(l.id, e.target.value)} className="rounded border border-border bg-paper px-2 py-1 text-xs">
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2 text-right">
                  <button onClick={() => remove(l)} aria-label="Delete lead" className="text-ink-soft hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {data && data.leads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-sm text-ink-soft">No leads yet.</td>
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
