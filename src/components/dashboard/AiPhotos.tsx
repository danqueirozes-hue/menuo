"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Sparkles } from "lucide-react";
import type { BuilderDict } from "@/lib/builder-content";

type ItemState = { id: string; status: "pending" | "done" | "failed"; url?: string };
type Notice = { kind: "done" | "failed" | "limit" | "error"; count?: number } | null;

const POLL_MS = 3000;

/** Starts AI photo jobs and follows them; `onPhoto` puts each finished
 * photo on its dish in the builder as soon as it's ready. */
export function useAiPhotos(menuId: string, onPhoto: (itemId: string, url: string) => void) {
  const [generating, setGenerating] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const onPhotoRef = useRef(onPhoto);
  const alive = useRef(true);

  useEffect(() => {
    onPhotoRef.current = onPhoto;
  }, [onPhoto]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const finish = useCallback((items: ItemState[]) => {
    const failed = items.filter((i) => i.status === "failed").length;
    setGenerating(new Set());
    setProgress(null);
    setNotice(failed ? { kind: "failed", count: failed } : { kind: "done" });
  }, []);

  const follow = useCallback(
    async (jobId: string, ids: string[]) => {
      const applied = new Set<string>();
      while (alive.current) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        const res = await fetch(`/api/ai-photos/${jobId}`, { cache: "no-store" }).catch(() => null);
        if (!res?.ok) continue; // transient: keep polling
        const data = (await res.json()) as { done: boolean; items: ItemState[] };
        for (const item of data.items) {
          if (item.status === "done" && item.url && !applied.has(item.id)) {
            applied.add(item.id);
            onPhotoRef.current(item.id, item.url);
          }
        }
        const settled = data.items.filter((i) => i.status !== "pending").map((i) => i.id);
        setGenerating(new Set(ids.filter((id) => !settled.includes(id))));
        setProgress({ done: settled.length, total: ids.length });
        if (data.done) return finish(data.items);
      }
    },
    [finish]
  );

  const start = useCallback(
    async (itemIds?: string[]) => {
      setNotice(null);
      if (itemIds) setGenerating((prev) => new Set([...prev, ...itemIds]));
      const res = await fetch("/api/ai-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuId, itemIds }),
      }).catch(() => null);
      if (!res?.ok) {
        setGenerating(new Set());
        setNotice({ kind: res?.status === 429 ? "limit" : "error" });
        return;
      }
      const data = (await res.json()) as
        | { jobId: null; done: true; items: ItemState[] }
        | { jobId: string; itemIds: string[] };
      if (data.jobId === null) {
        // Local development: generated inline.
        for (const item of data.items) if (item.status === "done" && item.url) onPhotoRef.current(item.id, item.url);
        return finish(data.items);
      }
      setGenerating(new Set(data.itemIds));
      setProgress({ done: 0, total: data.itemIds.length });
      await follow(data.jobId, data.itemIds);
    },
    [menuId, follow, finish]
  );

  return { start, generating, progress, notice, busy: generating.size > 0 };
}

/** Card above the dishes: offer AI photos for every dish without one. */
export function AiPhotosPanel({
  missing,
  ai,
  dict,
}: {
  missing: number;
  ai: ReturnType<typeof useAiPhotos>;
  dict: BuilderDict["aiPhotos"];
}) {
  const { progress, notice, busy } = ai;
  if (missing === 0 && !busy && !notice) return null;

  const message =
    notice?.kind === "done"
      ? dict.done
      : notice?.kind === "failed"
        ? dict.failed.replace("{count}", String(notice.count ?? 0))
        : notice?.kind === "limit"
          ? dict.limit
          : notice?.kind === "error"
            ? dict.error
            : null;

  return (
    <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 sm:flex-row sm:items-center">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-soft/40 text-navy">
        <ImagePlus size={22} />
      </span>
      <div className="flex-1">
        <p className="font-display text-lg text-ink">{dict.title}</p>
        <p className="mt-1 text-sm text-ink-soft">{dict.body}</p>
        {busy && progress && (
          <div className="mt-3">
            <p className="text-sm text-ink">
              {dict.generating.replace("{done}", String(progress.done)).replace("{total}", String(progress.total))}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper">
              <div
                className="h-full rounded-full bg-amber transition-all"
                style={{ width: `${progress.total ? Math.max(4, (progress.done / progress.total) * 100) : 4}%` }}
              />
            </div>
          </div>
        )}
        {message && !busy && (
          <p className={`mt-3 text-sm ${notice?.kind === "done" ? "text-green" : "text-red-700"}`}>{message}</p>
        )}
      </div>
      {missing > 0 && (
        <button
          type="button"
          onClick={() => ai.start()}
          disabled={busy}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-medium text-paper hover:bg-navy-soft disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {dict.cta.replace("{count}", String(missing))}
        </button>
      )}
    </div>
  );
}
