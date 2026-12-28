"use client";

import { useState } from "react";
import type { Ops2Dict } from "@/lib/dashboard-ops2-content";

type Printer = { id: string; name: string; brand: string; paperWidth: number; stationId: string | null; token: string; lastSeenAt: string | null; lastError: string | null };
type Station = { id: string; name: string; type: string };
type Section = { id: string; name: string; menu: string; stationId: string | null };

const input = "rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";

export function PrintersManager({
  restaurantId,
  siteUrl,
  initialPrinters,
  initialStations,
  sections: initialSections,
  printerLimit,
  canStations,
  dict,
}: {
  restaurantId: string;
  siteUrl: string;
  initialPrinters: Printer[];
  initialStations: Station[];
  sections: Section[];
  printerLimit: number | null;
  canStations: boolean;
  dict: Ops2Dict["printers"];
}) {
  const [printers, setPrinters] = useState(initialPrinters);
  const [stations, setStations] = useState(initialStations);
  const [sections, setSections] = useState(initialSections);
  const [form, setForm] = useState({ name: "", brand: "star", paperWidth: 80, stationId: "" });
  const [stationName, setStationName] = useState("");
  const [stationType, setStationType] = useState("kitchen");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const canAdd = printerLimit === null || printers.length < printerLimit;
  const base = siteUrl.replace(/\/$/, "");

  async function call(url: string, method: string, body?: unknown) {
    setError(false);
    setNotice(null);
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (!res?.ok) {
      setError(true);
      return null;
    }
    return res.json().catch(() => ({}));
  }

  async function addPrinter() {
    if (!form.name.trim()) return;
    const data = await call(`/api/restaurants/${restaurantId}/printers`, "POST", { ...form, stationId: form.stationId || null });
    if (data?.printer) {
      setPrinters((p) => [...p, { ...data.printer, lastSeenAt: null }]);
      setForm({ name: "", brand: "star", paperWidth: 80, stationId: "" });
    }
  }

  async function addStation() {
    if (!stationName.trim()) return;
    const data = await call(`/api/restaurants/${restaurantId}/stations`, "POST", { name: stationName, type: stationType });
    if (data?.station) {
      setStations((s) => [...s, data.station]);
      setStationName("");
    }
  }

  return (
    <div className="space-y-12">
      <section>
        <p className="text-sm text-ink-soft">{printerLimit === null ? dict.unlimited : dict.limit.replace("{n}", String(printerLimit))}</p>
        <p className="mt-1 text-sm text-ink-soft">{dict.browserPrint}</p>
        {error && <p className="mt-3 text-sm text-red-700">{dict.error}</p>}
        {notice && <p className="mt-3 text-sm text-green">{notice}</p>}

        <ul className="mt-4 space-y-3">
          {printers.map((p) => {
            const url = `${base}/api/print/${p.brand === "epson" ? "epson" : "star"}/${p.token}`;
            return (
              <li key={p.id} className="rounded-2xl border border-border bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold text-ink">
                    {p.name} <span className="text-sm font-normal text-ink-soft">· {p.brand === "epson" ? "Epson" : "Star"} · {p.paperWidth} mm</span>
                  </p>
                  <div className="flex gap-3 text-sm">
                    <button
                      onClick={async () => (await call(`/api/printers/${p.id}/test`, "POST")) && setNotice(dict.testQueued)}
                      className="text-ink-soft hover:text-amber"
                    >
                      {dict.test}
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm(dict.confirmRemove)) return;
                        if (await call(`/api/printers/${p.id}`, "DELETE")) setPrinters((all) => all.filter((x) => x.id !== p.id));
                      }}
                      className="text-ink-soft hover:text-red-700"
                    >
                      {dict.remove}
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-ink-soft">
                  {p.lastSeenAt ? dict.lastSeen.replace("{time}", new Date(p.lastSeenAt).toLocaleString()) : dict.never}
                  {p.lastError && <span className="ms-2 text-red-700">· {p.lastError}</span>}
                </p>
                {canStations && stations.length > 0 && (
                  <label className="mt-3 block text-xs text-ink-soft">
                    {dict.station}
                    <select
                      value={p.stationId ?? ""}
                      onChange={async (e) => {
                        const stationId = e.target.value || null;
                        if (await call(`/api/printers/${p.id}`, "PATCH", { stationId })) setPrinters((all) => all.map((x) => (x.id === p.id ? { ...x, stationId } : x)));
                      }}
                      className={`${input} ms-2`}
                    >
                      <option value="">{dict.noStation}</option>
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">{dict.url}</p>
                <input readOnly value={url} onFocus={(e) => e.target.select()} className={`${input} mt-1 w-full font-mono text-xs`} />
                <p className="mt-2 text-xs text-ink-soft">{p.brand === "epson" ? dict.epsonHelp : dict.starHelp}</p>
              </li>
            );
          })}
        </ul>

        {canAdd && (
          <div className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-panel p-5">
            <label className="text-xs text-ink-soft">
              {dict.name}
              <input value={form.name} maxLength={40} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${input} mt-1 block w-40`} />
            </label>
            <label className="text-xs text-ink-soft">
              {dict.brand}
              <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={`${input} mt-1 block`}>
                <option value="star">Star (CloudPRNT)</option>
                <option value="epson">Epson (Server Direct Print)</option>
              </select>
            </label>
            <label className="text-xs text-ink-soft">
              {dict.width}
              <select value={form.paperWidth} onChange={(e) => setForm({ ...form, paperWidth: Number(e.target.value) })} className={`${input} mt-1 block`}>
                <option value={80}>80 mm</option>
                <option value={58}>58 mm</option>
              </select>
            </label>
            {canStations && stations.length > 0 && (
              <label className="text-xs text-ink-soft">
                {dict.station}
                <select value={form.stationId} onChange={(e) => setForm({ ...form, stationId: e.target.value })} className={`${input} mt-1 block`}>
                  <option value="">{dict.noStation}</option>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button onClick={addPrinter} className="rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90">
              {dict.add}
            </button>
          </div>
        )}
      </section>

      {canStations && (
        <section>
          <h2 className="font-display text-xl text-ink">{dict.stationsTitle}</h2>
          <p className="mt-1 text-sm text-ink-soft">{dict.stationsIntro}</p>
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
            {stations.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-ink">
                  {s.name} <span className="text-xs text-ink-soft">· {dict.types[s.type as keyof Ops2Dict["printers"]["types"]] ?? s.type}</span>
                </span>
                <button
                  onClick={async () => {
                    if (await call(`/api/stations/${s.id}`, "DELETE")) {
                      setStations((all) => all.filter((x) => x.id !== s.id));
                      setSections((all) => all.map((x) => (x.stationId === s.id ? { ...x, stationId: null } : x)));
                    }
                  }}
                  className="text-sm text-ink-soft hover:text-red-700"
                >
                  {dict.remove}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <input value={stationName} maxLength={40} placeholder={dict.stationName} onChange={(e) => setStationName(e.target.value)} className={input} />
            <select value={stationType} onChange={(e) => setStationType(e.target.value)} className={input}>
              {(["kitchen", "bar", "other"] as const).map((k) => (
                <option key={k} value={k}>
                  {dict.types[k]}
                </option>
              ))}
            </select>
            <button onClick={addStation} className="rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90">
              {dict.addStation}
            </button>
          </div>

          {stations.length > 0 && sections.length > 0 && (
            <div className="mt-8">
              <h3 className="font-semibold text-ink">{dict.sectionsTitle}</h3>
              <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white">
                {sections.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">
                    <span className="text-ink">
                      {s.name} <span className="text-xs text-ink-soft">· {s.menu}</span>
                    </span>
                    <select
                      value={s.stationId ?? ""}
                      onChange={(e) => setSections((all) => all.map((x) => (x.id === s.id ? { ...x, stationId: e.target.value || null } : x)))}
                      className={input}
                    >
                      <option value="">{dict.noStationSection}</option>
                      {stations.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
              <button
                onClick={async () => {
                  if (await call(`/api/restaurants/${restaurantId}/station-map`, "PUT", { sections: sections.map((s) => ({ id: s.id, stationId: s.stationId })) })) setNotice(dict.saved);
                }}
                className="mt-3 rounded-full bg-amber px-5 py-2 text-sm font-semibold text-navy hover:opacity-90"
              >
                {dict.save}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
