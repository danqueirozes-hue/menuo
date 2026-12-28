"use client";

import { useState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { elapsed } from "@/lib/beep";
import type { Ops2Dict } from "@/lib/dashboard-ops2-content";
import { orderAction, useOrdersFeed } from "@/components/dashboard/useOrdersFeed";

/** E6: kitchen display. Accepted orders by arrival, with time and sound. */
export function KitchenBoard({
  restaurantId,
  stations,
  hasPrinters,
  dict,
}: {
  restaurantId: string;
  stations: { id: string; name: string }[];
  hasPrinters: boolean;
  dict: Ops2Dict;
}) {
  const t = dict.kitchen;
  const [station, setStation] = useState<string>("");
  const [notice, setNotice] = useState<string | null>(null);
  const feed = useOrdersFeed(`/api/restaurants/${restaurantId}/orders?scope=kitchen${station ? `&station=${station}` : ""}`, 3000, ["accepted"]);

  async function act(id: string, action: string) {
    const ok = await orderAction(id, action);
    if (ok && action === "reprint") setNotice(t.reprintQueued);
    feed.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={feed.enableSound}
          disabled={feed.sound}
          className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink hover:border-amber disabled:opacity-60"
        >
          {feed.sound ? dict.orders.soundOn : dict.orders.sound}
        </button>
        {stations.length > 0 && (
          <select value={station} onChange={(e) => setStation(e.target.value)} className="rounded-full border border-border bg-white px-4 py-2 text-sm">
            <option value="">{t.allStations}</option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <Link href={`/dashboard/r/${restaurantId}/printers`} prefetch={false} className="text-sm font-medium text-amber hover:underline">
          {t.settingsLink} →
        </Link>
        {feed.offline && <span className="text-sm text-red-700">{dict.orders.offline}</span>}
        {notice && <span className="text-sm text-green">{notice}</span>}
      </div>

      {feed.problems.map((p) => (
        <p key={p.id} className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          <TriangleAlert size={16} />
          {(p.reason === "offline" ? t.printerOffline : p.reason === "stuck" ? t.printerStuck : t.printerError).replace("{name}", p.name)}
        </p>
      ))}

      {feed.orders.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-ink-soft">{t.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {feed.orders.map((o) => (
            <li
              key={o.id}
              className={`flex flex-col rounded-2xl border-2 bg-white p-5 ${o.status === "accepted" ? "border-amber" : o.status === "ready" ? "border-green" : "border-navy/30"}`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-display text-2xl text-ink">
                  {dict.orders.table.replace("{table}", o.table)}
                  {o.space && <span className="ms-2 text-sm text-ink-soft">· {o.space}</span>}
                </span>
                <span className="text-sm text-ink-soft">{elapsed(o.acceptedAt ?? o.createdAt, feed.now)}</span>
              </div>
              <p className="text-xs text-ink-soft">
                #{o.number} · {dict.status[o.status as keyof Ops2Dict["status"]]}
              </p>
              <ul className="mt-3 flex-1 space-y-2">
                {o.items.map((i) => (
                  <li key={i.id} className="text-lg leading-snug text-ink">
                    <strong>{i.qty}×</strong> {i.name}
                    {i.variantLabel && <span className="text-ink-soft"> ({i.variantLabel})</span>}
                    {(i.notesTranslated || i.notesOriginal) && (
                      <p className="text-sm text-amber">
                        › {i.notesTranslated || i.notesOriginal}
                        {i.notesTranslated && i.notesOriginal && i.notesTranslated !== i.notesOriginal && (
                          <span className="ms-1 text-xs text-ink-soft">({i.notesOriginal})</span>
                        )}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              {(o.notesTranslated || o.notesOriginal) && (
                <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-sm text-ink">
                  <span className="font-semibold">{t.notes}:</span> {o.notesTranslated || o.notesOriginal}
                  {o.notesTranslated && o.notesOriginal && o.notesTranslated !== o.notesOriginal && (
                    <span className="ms-1 text-xs text-ink-soft">({o.notesOriginal})</span>
                  )}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {o.status === "accepted" && (
                  <button onClick={() => act(o.id, "preparing")} className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-paper hover:opacity-90">
                    {t.start}
                  </button>
                )}
                {o.status !== "ready" && (
                  <button onClick={() => act(o.id, "ready")} className="rounded-full bg-green px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
                    {t.ready}
                  </button>
                )}
                <a
                  href={`/dashboard/r/${restaurantId}/kitchen/ticket/${o.id}${station ? `?station=${station}` : ""}`}
                  target="_blank"
                  rel="noopener"
                  className="rounded-full border border-border px-4 py-2 text-sm text-ink hover:border-amber"
                >
                  {t.print}
                </a>
                {hasPrinters && (
                  <button onClick={() => act(o.id, "reprint")} className="rounded-full px-3 py-2 text-sm text-ink-soft hover:text-ink">
                    {t.reprint}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
