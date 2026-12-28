import Link from "next/link";
import { Lock } from "lucide-react";

/** A feature the account's plan doesn't include: padlock, what it does,
 * and "Fazer upgrade" to the cheapest plan that has it. */
export function PlanLock({
  title,
  body,
  cta,
  href,
  compact = false,
}: {
  /** e.g. "Disponível a partir do plano Essential". */
  title: string;
  body?: string;
  cta: string;
  href: string;
  compact?: boolean;
}) {
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-dashed border-border bg-paper ${compact ? "p-4" : "p-5"}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy/5 text-ink-soft">
        <Lock size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {body && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{body}</p>}
        <Link
          href={href}
          prefetch={false}
          className="mt-3 inline-flex rounded-full bg-amber px-4 py-2 text-sm font-semibold text-navy hover:opacity-90"
        >
          {cta}
        </Link>
      </div>
    </div>
  );
}

/** What a locked feature shows (built on the server from the plan). */
export type PlanLockInfo = { title: string; body?: string; cta: string; href: string };
