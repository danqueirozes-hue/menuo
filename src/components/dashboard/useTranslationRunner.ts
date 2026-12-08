"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Translating into 20 languages runs in small bounded batches (see
 * /api/publish/translate) so a single request never carries a whole menu's
 * worth of translation calls. Used by step 3 (translate) and by the publish
 * panel ("Update translations"). */
export function useTranslationRunner(menuId: string) {
  const router = useRouter();
  const [translating, setTranslating] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [snag, setSnag] = useState(false);

  async function run(initialTotal?: number): Promise<boolean> {
    setTranslating(true);
    setSnag(false);
    setTotal(initialTotal ?? null);
    if (initialTotal != null) setRemaining(initialTotal);
    let consecutiveFailures = 0;
    let finished = false;
    try {
      while (true) {
        const res = await fetch("/api/publish/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ menuId }),
        });
        if (!res.ok) {
          consecutiveFailures++;
          if (consecutiveFailures >= 3) {
            setSnag(true);
            break;
          }
          continue;
        }
        consecutiveFailures = 0;
        const data = await res.json();
        setRemaining(data.remaining);
        // A run started without a known total backs into it from what's
        // left plus what this batch just attempted.
        setTotal((prev) => prev ?? data.remaining + data.translatedInBatch);
        if (data.done) {
          finished = true;
          break;
        }
      }
    } finally {
      setTranslating(false);
      setRemaining(null);
      setTotal(null);
      router.refresh();
    }
    return finished;
  }

  const percent =
    translating && total && remaining !== null ? Math.round(((total - remaining) / total) * 100) : null;

  return { translating, percent, snag, run };
}
