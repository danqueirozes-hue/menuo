"use client";

import { useEffect, useRef, useState } from "react";
import { beep } from "@/lib/beep";

export type FeedItem = { id: string; qty: number; name: string; variantLabel: string | null; notesOriginal: string | null; notesTranslated: string | null; unitPriceCents: number };
export type FeedOrder = {
  id: string; number: number; status: string; table: string; space: string | null; customerLang: string; kitchenLang: string;
  notesOriginal: string | null; notesTranslated: string | null; totalCents: number; currency: string; createdAt: string; acceptedAt: string | null;
  posPosted: boolean; items: FeedItem[];
};
export type PrinterProblem = { id: string; name: string; reason: "offline" | "stuck" | "error" };

/** Polls the restaurant's orders; beeps when a new order shows up in `alertOn`. */
export function useOrdersFeed(url: string, intervalMs: number, alertOn: string[]) {
  const [orders, setOrders] = useState<FeedOrder[]>([]);
  const [problems, setProblems] = useState<PrinterProblem[]>([]);
  const [offline, setOffline] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [sound, setSoundState] = useState(false);
  const soundRef = useRef(false);
  const known = useRef<Set<string> | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let stopped = false;
    async function poll() {
      const res = await fetch(url, { cache: "no-store" }).catch(() => null);
      if (stopped) return;
      if (!res?.ok) return setOffline(true);
      setOffline(false);
      const data = (await res.json()) as { orders: FeedOrder[]; problems: PrinterProblem[] };
      const alerting = data.orders.filter((o) => alertOn.includes(o.status)).map((o) => o.id);
      if (known.current && soundRef.current && alerting.some((id) => !known.current!.has(id))) beep();
      known.current = new Set(alerting);
      setOrders(data.orders);
      setProblems(data.problems ?? []);
      setNow(Date.now());
    }
    poll();
    const timer = setInterval(poll, intervalMs);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, intervalMs, tick]);

  return {
    orders,
    setOrders,
    problems,
    offline,
    now,
    sound,
    enableSound() {
      soundRef.current = true;
      setSoundState(true);
      beep();
    },
    refresh: () => setTick((t) => t + 1),
  };
}

export async function orderAction(id: string, action: string, items?: { id: string; qty: number }[]) {
  const res = await fetch(`/api/orders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, items }),
  }).catch(() => null);
  return !!res?.ok;
}
