"use client";

import Link from "next/link";
import { CircleCheck, Eye, Languages, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TranslationProgress } from "@/components/dashboard/TranslationProgress";
import { useTranslationRunner } from "@/components/dashboard/useTranslationRunner";
import type { DashboardDict } from "@/lib/dashboard-content";

/** Onboarding step 3: one button translates the whole menu into 20 languages. */
export function TranslateStep({
  menuId,
  pending,
  started,
  dict,
  progressLabel,
  reviewHref,
  previewHref,
}: {
  menuId: string;
  /** Texts still to translate (0 = fully translated). */
  pending: number;
  /** Some translations already exist (a previous run stopped midway). */
  started: boolean;
  dict: DashboardDict["translateStep"];
  progressLabel: string;
  reviewHref: string;
  previewHref: string;
}) {
  const { translating, percent, snag, run } = useTranslationRunner(menuId);

  if (pending === 0 && !translating) {
    return (
      <div className="rounded-2xl border border-green/40 bg-green/5 p-6">
        <p className="flex items-center gap-2 font-display text-xl text-ink">
          <CircleCheck size={22} className="text-green" /> {dict.doneTitle}
        </p>
        <p className="mt-2 text-sm text-ink-soft">{dict.doneBody}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={previewHref}
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
          >
            <Eye size={16} /> {dict.next}
          </Link>
          <Link
            href={reviewHref}
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
          >
            <Pencil size={15} /> {dict.review}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-panel p-6">
      {percent !== null ? (
        <TranslationProgress percent={percent} label={progressLabel} />
      ) : (
        <>
          <p className="text-sm text-ink-soft">{dict.pending.replace("{count}", String(pending))}</p>
          <Button variant="amber" className="mt-4" onClick={() => run(pending)} disabled={translating}>
            <Languages size={16} /> {started ? dict.resume : dict.start}
          </Button>
        </>
      )}
      {snag && <p className="mt-3 text-sm text-red-600">{dict.snag}</p>}
    </div>
  );
}
