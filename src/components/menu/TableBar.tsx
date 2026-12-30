"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Star, X } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { orderString, type OrderStringKey } from "@/lib/order-strings";
import { staffCallString } from "@/lib/staff-call-strings";
import { StaffCallButtons } from "@/components/menu/StaffCallBar";

export type CartLine = {
  key: string;
  itemId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  unitPriceCents: number;
  qty: number;
  notes: string;
};

type TrackedOrder = { id: string; g: string; status: string; /** Demo orders: when it was "sent". */ at?: number };

/** Demo: the order walks through the real statuses on a timer. */
function demoStatus(at: number): string {
  const s = (Date.now() - at) / 1000;
  return s < 4 ? "pending" : s < 10 ? "accepted" : s < 20 ? "preparing" : s < 32 ? "ready" : "delivered";
}
const FINAL = ["delivered", "rejected"];
const POLL_MS = 4000;

function readSession<T>(key: string, fallback: T): T {
  try {
    const v = sessionStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode: tracking just won't survive a reload.
  }
}

/** Bottom bar for a guest at a table: call buttons, the order cart (E5),
 * order status, and the Google review invite (E8). */
export function TableBar({
  token,
  tableLabel,
  lang,
  currency,
  ordering,
  reviewUrl,
  demo = false,
  cart,
  setCart,
}: {
  token: string;
  tableLabel: string;
  lang: string;
  currency: string;
  ordering: boolean;
  reviewUrl: string | null;
  /** Landing demo: orders and calls are simulated, never sent. */
  demo?: boolean;
  cart: CartLine[];
  setCart: (fn: (prev: CartLine[]) => CartLine[]) => void;
}) {
  const t = (k: OrderStringKey) => orderString(k, lang);
  const ordersKey = `menuo_orders_${token}`;
  const reviewKey = `menuo_review_${token}`;
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<TrackedOrder[]>(() => (typeof window === "undefined" ? [] : readSession(ordersKey, [])));
  const [invite, setInvite] = useState(false);

  const count = cart.reduce((n, l) => n + l.qty, 0);
  const total = cart.reduce((n, l) => n + l.qty * l.unitPriceCents, 0);
  const latest = orders[orders.length - 1];

  function maybeInvite() {
    if (!reviewUrl || readSession(reviewKey, false)) return;
    writeSession(reviewKey, true);
    setInvite(true);
  }

  // Follows the orders still in progress.
  useEffect(() => {
    if (!orders.some((o) => !FINAL.includes(o.status))) return;
    const timer = setInterval(async () => {
      const next = await Promise.all(
        orders.map(async (o) => {
          if (FINAL.includes(o.status)) return o;
          if (demo) return { ...o, status: demoStatus(o.at ?? 0) };
          const res = await fetch(`/api/orders/${o.id}?g=${encodeURIComponent(o.g)}`, { cache: "no-store" }).catch(() => null);
          const data = res?.ok ? ((await res.json().catch(() => ({}))) as { status?: string }) : {};
          return data.status ? { ...o, status: data.status } : o;
        })
      );
      if (next.some((o, i) => o.status !== orders[i].status)) {
        setOrders(next);
        writeSession(ordersKey, next);
        if (next.some((o, i) => o.status === "delivered" && orders[i].status !== "delivered")) maybeInvite();
      }
    }, POLL_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  function changeQty(key: string, delta: number) {
    setCart((all) => all.map((l) => (l.key === key ? { ...l, qty: Math.max(0, Math.min(20, l.qty + delta)) } : l)).filter((l) => l.qty > 0));
  }

  async function send() {
    setSending(true);
    setError(null);
    if (demo) {
      // Simulated: nothing reaches the API or the database.
      await new Promise((r) => setTimeout(r, 600));
      const next = [...orders, { id: `demo-${Date.now()}`, g: "", status: "pending", at: Date.now() }].slice(-10);
      setOrders(next);
      writeSession(ordersKey, next);
      setCart(() => []);
      setNotes("");
      setOpen(false);
      setSending(false);
      return;
    }
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        lang,
        notes: notes.trim() || undefined,
        items: cart.map((l) => ({ itemId: l.itemId, variantId: l.variantId, qty: l.qty, notes: l.notes.trim() || undefined })),
      }),
    }).catch(() => null);
    setSending(false);
    if (!res?.ok) {
      setError(res?.status === 429 ? t("tooSoon") : res?.status === 409 ? t("unavailable") : t("error"));
      return;
    }
    const data = (await res.json()) as { id: string; guestToken: string; status: string };
    const next = [...orders, { id: data.id, g: data.guestToken, status: data.status }].slice(-10);
    setOrders(next);
    writeSession(ordersKey, next);
    setCart(() => []);
    setNotes("");
    setOpen(false);
  }

  const statusTone = latest?.status === "rejected" ? "text-red-700" : latest?.status === "pending" ? "text-ink-soft" : "text-green";

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
            <span>{staffCallString("table", lang).replace("{table}", tableLabel)}</span>
            {latest && <span className={`text-end font-medium ${statusTone}`}>{t(latest.status as OrderStringKey)}</span>}
          </div>
          {ordering && count > 0 && (
            <button
              onClick={() => setOpen(true)}
              className="flex items-center justify-between gap-2 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-paper hover:opacity-90"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag size={16} />
                {t("viewOrder")} ({count})
              </span>
              <span>{formatPrice(total, currency, lang)}</span>
            </button>
          )}
          <StaffCallButtons token={token} lang={lang} demo={demo} onSent={(type) => type === "bill" && maybeInvite()} />
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 sm:items-center sm:p-6" role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-ink">{t("yourOrder")}</h2>
              <button onClick={() => setOpen(false)} aria-label={t("close")} className="rounded-full p-1 text-ink-soft hover:bg-paper">
                <X size={20} />
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="mt-6 text-sm text-ink-soft">{t("empty")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {cart.map((l) => (
                  <li key={l.key} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{l.name}</p>
                        {l.variantLabel && <p className="text-xs text-ink-soft">{l.variantLabel}</p>}
                        <p className="text-xs text-ink-soft">{formatPrice(l.unitPriceCents * l.qty, currency, lang)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button onClick={() => changeQty(l.key, -1)} aria-label="-" className="flex h-8 w-8 items-center justify-center rounded-full border border-border">
                          <Minus size={14} />
                        </button>
                        <span className="w-5 text-center text-sm font-semibold">{l.qty}</span>
                        <button onClick={() => changeQty(l.key, 1)} aria-label="+" className="flex h-8 w-8 items-center justify-center rounded-full border border-border">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <input
                      value={l.notes}
                      maxLength={200}
                      placeholder={t("itemNotes")}
                      onChange={(e) => setCart((all) => all.map((x) => (x.key === l.key ? { ...x, notes: e.target.value } : x)))}
                      className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-amber focus:outline-none"
                    />
                  </li>
                ))}
              </ul>
            )}
            {cart.length > 0 && (
              <>
                <textarea
                  value={notes}
                  maxLength={500}
                  rows={2}
                  placeholder={t("orderNotes")}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-3 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-amber focus:outline-none"
                />
                <div className="mt-4 flex items-center justify-between text-sm font-semibold text-ink">
                  <span>{t("total")}</span>
                  <span>{formatPrice(total, currency, lang)}</span>
                </div>
                {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
                <button
                  onClick={send}
                  disabled={sending}
                  className="mt-4 w-full rounded-full bg-amber px-5 py-3 text-sm font-semibold text-navy hover:opacity-90 disabled:opacity-60"
                >
                  {t("send")}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {invite && reviewUrl && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-4 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <Star size={28} className="mx-auto text-amber" />
            <h2 className="mt-3 font-display text-xl text-ink">{t("reviewTitle")}</h2>
            <p className="mt-2 text-sm text-ink-soft">{t("reviewBody")}</p>
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setInvite(false)}
              className="mt-5 block rounded-full bg-amber px-5 py-3 text-sm font-semibold text-navy hover:opacity-90"
            >
              {t("reviewCta")}
            </a>
            <button onClick={() => setInvite(false)} className="mt-3 text-sm text-ink-soft hover:text-ink">
              {t("reviewLater")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
