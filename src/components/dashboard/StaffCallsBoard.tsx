"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, Receipt } from "lucide-react";
import type { OpsDict } from "@/lib/dashboard-ops-content";

type Call = { id: string; type: string; lang: string; createdAt: string; table: string };

const POLL_MS = 2000;

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // No audio: the card still appears.
  }
}

function elapsed(fromIso: string, nowMs: number): string {
  const s = Math.max(0, Math.round((nowMs - new Date(fromIso).getTime()) / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)} min`;
}

/** E4 staff screen: open calls, newest last, refreshed every 2 s. */
export function StaffCallsBoard({
  restaurantId,
  languages,
  dict,
}: {
  restaurantId: string;
  /** code → "🇫🇷 Français" */
  languages: Record<string, string>;
  dict: OpsDict["calls"];
}) {
  const [calls, setCalls] = useState<Call[]>([]);
  const [offline, setOffline] = useState(false);
  const [sound, setSound] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const known = useRef<Set<string> | null>(null);
  const soundRef = useRef(false);

  useEffect(() => {
    let stopped = false;
    async function poll() {
      const res = await fetch(`/api/restaurants/${restaurantId}/calls`, { cache: "no-store" }).catch(() => null);
      if (stopped) return;
      if (!res?.ok) return setOffline(true);
      setOffline(false);
      const data = (await res.json()) as { calls: Call[] };
      const ids = new Set(data.calls.map((c) => c.id));
      if (known.current && soundRef.current && data.calls.some((c) => !known.current!.has(c.id))) beep();
      known.current = ids;
      setCalls(data.calls);
      setNow(Date.now());
    }
    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [restaurantId]);

  async function answer(id: string) {
    setCalls((all) => all.filter((c) => c.id !== id));
    await fetch(`/api/staff-calls/${id}/answer`, { method: "POST" }).catch(() => null);
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            soundRef.current = true;
            setSound(true);
            beep();
          }}
          disabled={sound}
          className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink hover:border-amber disabled:opacity-60"
        >
          {sound ? dict.soundOn : dict.sound}
        </button>
        {offline && <span className="text-sm text-red-700">{dict.offline}</span>}
      </div>

      {calls.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-ink-soft">{dict.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {calls.map((c) => (
            <li key={c.id} className="flex flex-col gap-3 rounded-2xl border-2 border-amber bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-ink">{dict.table.replace("{table}", c.table)}</span>
                <span className="text-sm text-ink-soft">{elapsed(c.createdAt, now)}</span>
              </div>
              <p className="flex items-center gap-2 font-semibold text-ink">
                {c.type === "bill" ? <Receipt size={18} /> : <BellRing size={18} />}
                {c.type === "bill" ? dict.bill : dict.waiter}
              </p>
              <p className="text-sm text-ink-soft">{dict.language.replace("{language}", languages[c.lang] ?? c.lang)}</p>
              <button
                onClick={() => answer(c.id)}
                className="rounded-full bg-green px-4 py-3 text-sm font-semibold text-white hover:opacity-90"
              >
                {dict.answer}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
