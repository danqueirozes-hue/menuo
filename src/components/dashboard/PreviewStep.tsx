"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, QrCode, RefreshCw } from "lucide-react";
import type { DashboardDict } from "@/lib/dashboard-content";

/** Onboarding step 4: the menu inside a phone frame, from a temporary link
 * that expires (see src/lib/preview-token.ts). */
export function PreviewStep({
  previewPath,
  expiresAt,
  dict,
  publishHref,
}: {
  previewPath: string;
  expiresAt: string;
  dict: DashboardDict["previewStep"];
  publishHref: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  // Formatted in the owner's own time zone (the server runs in UTC).
  const time = new Date(expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  async function copy() {
    await navigator.clipboard.writeText(`${window.location.origin}${previewPath}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
      <div className="mx-auto w-[340px] rounded-[2.5rem] border-[10px] border-navy bg-navy shadow-2xl">
        <iframe
          key={previewPath}
          src={previewPath}
          title={dict.title}
          className="h-[640px] w-full rounded-[1.8rem] bg-paper"
        />
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap gap-3">
          <a
            href={previewPath}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
          >
            <ExternalLink size={16} /> {dict.open}
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? dict.copied : dict.copy}
          </button>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
          >
            <RefreshCw size={15} /> {dict.refresh}
          </button>
        </div>

        <div className="rounded-xl border border-amber/40 bg-amber-soft/15 p-4 text-sm text-ink">
          <p className="font-medium">{dict.expires.replace("{time}", time)}</p>
          <p className="mt-1 text-ink-soft">{dict.note}</p>
        </div>

        <Link
          href={publishHref}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-medium text-paper hover:bg-navy-soft"
        >
          <QrCode size={16} /> {dict.next}
        </Link>
      </div>
    </div>
  );
}
