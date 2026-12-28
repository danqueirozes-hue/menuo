"use client";

import { useEffect } from "react";

const SEEN_MS = 1000;

function beacon(body: unknown) {
  const data = JSON.stringify(body);
  if (navigator.sendBeacon?.("/api/menu-stats", new Blob([data], { type: "application/json" }))) return;
  fetch("/api/menu-stats", { method: "POST", body: data, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

/** E7: anonymous counts for the language report. One "open" per menu and
 * language per browser session, and the dishes that stayed on screen for a
 * second (each counted once per session). Elements carry data-dish-id. */
export function useMenuStats(enabled: boolean, slug: string, lang: string, deps: unknown) {
  useEffect(() => {
    if (!enabled) return;
    const key = `menuo_stats_${slug}_${lang}`;
    let sent: string[] = [];
    try {
      sent = JSON.parse(sessionStorage.getItem(key) ?? "null") ?? [];
      if (!sessionStorage.getItem(key)) beacon({ slug, lang, open: true });
    } catch {
      // No storage: still counted, possibly more than once.
    }
    const done = new Set<string>(sent);
    const pending = new Set<string>();
    const timers = new Map<string, number>();

    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify([...done]));
      } catch {}
    }
    save();
    function flush() {
      if (!pending.size) return;
      beacon({ slug, lang, items: [...pending] });
      pending.clear();
      save();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.dishId;
          if (!id || done.has(id)) continue;
          if (e.isIntersecting) {
            timers.set(
              id,
              window.setTimeout(() => {
                done.add(id);
                pending.add(id);
                observer.unobserve(e.target);
              }, SEEN_MS)
            );
          } else {
            clearTimeout(timers.get(id));
            timers.delete(id);
          }
        }
      },
      { threshold: 0.6 }
    );
    document.querySelectorAll<HTMLElement>("[data-dish-id]").forEach((el) => {
      if (!done.has(el.dataset.dishId!)) observer.observe(el);
    });
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    const interval = window.setInterval(flush, 30_000);
    return () => {
      observer.disconnect();
      timers.forEach((t) => clearTimeout(t));
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      clearInterval(interval);
      flush();
    };
  }, [enabled, slug, lang, deps]);
}
