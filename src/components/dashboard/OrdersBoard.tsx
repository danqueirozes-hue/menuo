"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/currency";
import { elapsed } from "@/lib/beep";
import type { Ops2Dict } from "@/lib/dashboard-ops2-content";
import { FeedOrder, orderAction, useOrdersFeed } from "@/components/dashboard/useOrdersFeed";

function Notes({ translated, original }: { translated: string | null; original: string | null }) {
  if (!translated && !original) return null;
  return (
    <p className="mt-1 text-sm text-ink">
      › {translated || original}
      {translated && original && translated !== original && <span className="ms-2 text-xs text-ink-soft">({original})</span>}
    </p>
  );
}

export function OrdersBoard({
  restaurantId,
  languages,
  dict,
}: {
  restaurantId: string;
  languages: Record<string, string>;
  dict: Ops2Dict;
}) {
  const t = dict.orders;
  const feed = useOrdersFeed(`/api/restaurants/${restaurantId}/orders?scope=staff`, 3000, ["pending"]);
  const [editing, setEditing] = useState<{ id: string; qty: Record<string, number> } | null>(null);
  const [error, setError] = useState(false);

  async function act(order: FeedOrder, action: string, items?: { id: string; qty: number }[]) {
    if (action === "rejected" && !window.confirm(t.confirmReject)) return;
    setError(false);
    const ok = await orderAction(order.id, action, items);
    if (!ok) setError(true);
    setEditing(null);
    feed.refresh();
  }

  const pending = feed.orders.filter((o) => o.status === "pending");
  const active = feed.orders.filter((o) => o.status !== "pending");

  function card(o: FeedOrder) {
    const isEditing = editing?.id === o.id;
    return (
      <li key={o.id} className={`rounded-2xl border-2 bg-white p-5 ${o.status === "pending" ? "border-amber" : "border-border"}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-display text-xl text-ink">
            {t.table.replace("{table}", o.table)}
            {o.space && <span className="ms-2 text-sm text-ink-soft">· {o.space}</span>}
          </span>
          <span className="text-sm text-ink-soft">
            {t.orderNo.replace("{n}", String(o.number))} · {elapsed(o.createdAt, feed.now)}
          </span>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {t.language.replace("{language}", languages[o.customerLang] ?? o.customerLang)} · {dict.status[o.status as keyof Ops2Dict["status"]]}
        </p>
        <ul className="mt-3 space-y-2">
          {o.items.map((i) => (
            <li key={i.id}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink">
                  {isEditing ? (
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={editing.qty[i.id] ?? i.qty}
                      onChange={(e) => setEditing({ id: o.id, qty: { ...editing.qty, [i.id]: Math.max(0, Math.min(99, Number(e.target.value) || 0)) } })}
                      className="me-2 w-14 rounded border border-border px-2 py-1 text-sm"
                    />
                  ) : (
                    <strong className="me-1">{i.qty}×</strong>
                  )}
                  {i.name}
                  {i.variantLabel && <span className="text-ink-soft"> ({i.variantLabel})</span>}
                </span>
                <span className="text-sm text-ink-soft">{formatPrice(i.qty * i.unitPriceCents, o.currency, o.kitchenLang)}</span>
              </div>
              <Notes translated={i.notesTranslated} original={i.notesOriginal} />
            </li>
          ))}
        </ul>
        {(o.notesTranslated || o.notesOriginal) && (
          <div className="mt-3 rounded-lg bg-paper px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{t.notes}</p>
            <Notes translated={o.notesTranslated} original={o.notesOriginal} />
          </div>
        )}
        <p className="mt-3 text-sm font-semibold text-ink">
          {t.total}: {formatPrice(o.totalCents, o.currency, o.kitchenLang)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {o.status === "pending" &&
            (isEditing ? (
              <>
                <button
                  onClick={() => act(o, "accepted", Object.entries(editing.qty).map(([id, qty]) => ({ id, qty })))}
                  className="rounded-full bg-green px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  {t.acceptEdited}
                </button>
                <button onClick={() => setEditing(null)} className="px-3 py-2 text-sm text-ink-soft hover:text-ink">
                  {t.cancel}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => act(o, "accepted")} className="rounded-full bg-green px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
                  {t.accept}
                </button>
                <button onClick={() => setEditing({ id: o.id, qty: {} })} className="rounded-full border border-border px-4 py-2 text-sm text-ink hover:border-amber">
                  {t.edit}
                </button>
                <button onClick={() => act(o, "rejected")} className="rounded-full px-4 py-2 text-sm text-red-700 hover:bg-red-50">
                  {t.reject}
                </button>
              </>
            ))}
          {o.status === "accepted" && <StepButton label={t.toPreparing} onClick={() => act(o, "preparing")} />}
          {(o.status === "accepted" || o.status === "preparing") && <StepButton label={t.toReady} onClick={() => act(o, "ready")} />}
          {["accepted", "preparing", "ready"].includes(o.status) && <StepButton label={t.toDelivered} onClick={() => act(o, "delivered")} />}
          {o.status !== "pending" && (
            <label className="ms-auto flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={o.posPosted} onChange={() => act(o, "posted")} />
              {o.posPosted ? t.posted : t.markPosted}
            </label>
          )}
        </div>
      </li>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={feed.enableSound}
          disabled={feed.sound}
          className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink hover:border-amber disabled:opacity-60"
        >
          {feed.sound ? t.soundOn : t.sound}
        </button>
        <Link href={`/dashboard/r/${restaurantId}/kitchen`} prefetch={false} className="text-sm font-medium text-amber hover:underline">
          {t.kitchenLink} →
        </Link>
        {feed.offline && <span className="text-sm text-red-700">{t.offline}</span>}
        {error && <span className="text-sm text-red-700">{t.error}</span>}
      </div>

      <h2 className="mt-8 font-display text-xl text-ink">
        {t.pending} ({pending.length})
      </h2>
      {pending.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-ink-soft">{t.emptyPending}</p>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">{pending.map(card)}</ul>
      )}

      <h2 className="mt-10 font-display text-xl text-ink">
        {t.inProgress} ({active.length})
      </h2>
      {active.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-ink-soft">{t.empty}</p>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">{active.map(card)}</ul>
      )}
    </div>
  );
}

function StepButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-full border border-border px-4 py-2 text-sm font-medium text-ink hover:border-amber">
      {label}
    </button>
  );
}
