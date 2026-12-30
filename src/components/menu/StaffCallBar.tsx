"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, Receipt, Check } from "lucide-react";
import { staffCallString } from "@/lib/staff-call-strings";

type CallType = "waiter" | "bill";
type State = { kind: "idle" } | { kind: "waiting"; type: CallType; id: string; already: boolean } | { kind: "answered" } | { kind: "error" };

const POLL_MS = 3000;
const MAX_WAIT_MS = 15 * 60 * 1000;

/** E4: "Call waiter" / "Ask for the bill" (inside the table bar). */
export function StaffCallButtons({
  token,
  lang,
  demo = false,
  onSent,
}: {
  token: string;
  lang: string;
  /** Landing demo: simulated, nothing is sent. */
  demo?: boolean;
  onSent?: (type: CallType) => void;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [sending, setSending] = useState<CallType | null>(null);
  const t = (k: Parameters<typeof staffCallString>[0]) => staffCallString(k, lang);
  const startedAt = useRef(0);

  useEffect(() => {
    if (state.kind !== "waiting") return;
    startedAt.current = Date.now();
    const timer = setInterval(async () => {
      if (Date.now() - startedAt.current > MAX_WAIT_MS) return setState({ kind: "idle" });
      if (demo) {
        if (Date.now() - startedAt.current > 6000) setState({ kind: "answered" });
        return;
      }
      const res = await fetch(`/api/staff-calls/${state.id}?token=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return;
      const data = (await res.json().catch(() => ({}))) as { status?: string };
      if (data.status === "answered") setState({ kind: "answered" });
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [state, token, demo]);

  useEffect(() => {
    if (state.kind !== "answered" && state.kind !== "error") return;
    const timer = setTimeout(() => setState({ kind: "idle" }), 8000);
    return () => clearTimeout(timer);
  }, [state]);

  async function send(type: CallType) {
    if (demo) {
      setState({ kind: "waiting", type, id: "demo", already: false });
      onSent?.(type);
      return;
    }
    setSending(type);
    const res = await fetch("/api/staff-calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, type, lang }),
    }).catch(() => null);
    setSending(null);
    const data = res ? ((await res.json().catch(() => ({}))) as { id?: string }) : {};
    if (res && (res.ok || res.status === 429) && data.id) {
      setState({ kind: "waiting", type, id: data.id, already: res.status === 429 });
      onSent?.(type);
    } else {
      setState({ kind: "error" });
    }
  }

  const message =
    state.kind === "waiting" ? (state.already ? t("already") : t("sent")) : state.kind === "answered" ? t("answered") : state.kind === "error" ? t("error") : null;

  return (
    <>
      {message && (
        <p className={`flex items-center gap-1 text-xs font-medium ${state.kind === "error" ? "text-red-700" : "text-green"}`} role="status">
          {state.kind === "answered" && <Check size={14} />}
          {message}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {(["waiter", "bill"] as const).map((type) => {
          const pending = state.kind === "waiting" && state.type === type;
          return (
            <button
              key={type}
              onClick={() => send(type)}
              disabled={sending !== null || pending}
              className="flex items-center justify-center gap-2 rounded-full border border-navy/15 bg-white px-3 py-2.5 text-sm font-semibold text-navy hover:bg-paper disabled:opacity-60"
            >
              {type === "waiter" ? <BellRing size={16} /> : <Receipt size={16} />}
              {t(type)}
            </button>
          );
        })}
      </div>
    </>
  );
}
