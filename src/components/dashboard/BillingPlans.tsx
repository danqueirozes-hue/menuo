"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PLAN_ORDER, PLANS, SellablePlanKey, BillingInterval, formatPlanPrice, getPlan, isSellablePlan, priceCentsFor } from "@/lib/plans";
import type { BillingPlansDict } from "@/lib/billing-content";

export function BillingPlans({
  dict,
  currentPlan,
  status,
  cancelAtPeriodEnd,
  currentPeriodEnd,
  eligibleForTrial,
  quantity: currentQuantity,
  scheduled,
}: {
  dict: BillingPlansDict;
  currentPlan: string | null;
  status: string | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
  eligibleForTrial: boolean;
  /** Locations paid for (Grupos). */
  quantity: number;
  /** Downgrade waiting for the end of the period. */
  scheduled: { plan: string; date: string } | null;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [loadingPlan, setLoadingPlan] = useState<SellablePlanKey | null>(null);
  const groupsMin = PLANS.groups.minQuantity ?? 3;
  const [locations, setLocations] = useState(Math.max(groupsMin, currentQuantity));
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingCancelUntil, setPendingCancelUntil] = useState<string | null>(
    cancelAtPeriodEnd ? currentPeriodEnd : null
  );

  const isActive = status === "active" || status === "trialing";
  const periodEndLabel = pendingCancelUntil
    ? new Date(pendingCancelUntil).toLocaleDateString(dict.dateLocale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  useEffect(() => {
    if (searchParams.get("activated") === "1") setNotice(dict.noticeActivated);
    // Legacy return URL from checkouts started before the move to
    // /dashboard/billing/confirmado (which now reports the conversion).
    if (searchParams.get("success") === "1") {
      setNotice(dict.noticePaid);
      const params = new URLSearchParams(searchParams);
      params.delete("success");
      router.replace(params.size ? `${pathname}?${params}` : pathname);
    }
    if (searchParams.get("canceled") === "1") setNotice(dict.noticeCanceled);

    const requestedPlan = searchParams.get("plan");
    const requestedInterval: BillingInterval = searchParams.get("interval") === "annual" ? "annual" : "monthly";
    if (requestedPlan && isSellablePlan(requestedPlan) && requestedPlan !== currentPlan) {
      setInterval(requestedInterval);
      subscribe(requestedPlan, requestedInterval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function subscribe(plan: SellablePlanKey, intervalOverride?: BillingInterval) {
    setLoadingPlan(plan);
    setError(null);
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // "next": where to land after checkout (the publish page, to go live).
      body: JSON.stringify({
        plan,
        interval: intervalOverride ?? interval,
        quantity: plan === "groups" ? locations : 1,
        next: searchParams.get("next") ?? undefined,
      }),
    });
    const data = await res.json();
    setLoadingPlan(null);
    if (!res.ok) {
      setError(data.error || dict.checkoutError);
      return;
    }
    // A plan change on an existing subscription is applied on the spot.
    if (data.changed) return window.location.reload();
    window.location.href = data.url;
  }

  async function cancel() {
    if (!confirm(dict.cancelConfirm)) return;
    setCancelling(true);
    const res = await fetch("/api/billing/cancel", { method: "POST" });
    const data = await res.json();
    setCancelling(false);
    if (data.currentPeriodEnd) {
      setPendingCancelUntil(data.currentPeriodEnd);
    } else {
      window.location.reload();
    }
  }

  async function resume() {
    setResuming(true);
    await fetch("/api/billing/resume", { method: "POST" });
    setResuming(false);
    setPendingCancelUntil(null);
  }

  function currentControls() {
    return (
      <div className="mt-3">
        <div className="flex items-center justify-end">
          {pendingCancelUntil ? (
            <button onClick={resume} disabled={resuming} className="text-xs text-amber hover:underline">
              {resuming ? dict.resuming : dict.resume}
            </button>
          ) : (
            <button onClick={cancel} disabled={cancelling} className="text-xs text-ink-soft hover:text-red-600">
              {cancelling ? dict.cancelling : dict.cancel}
            </button>
          )}
        </div>
        {pendingCancelUntil && (
          <p className="mt-2 text-xs text-ink-soft">
            {dict.activeThroughPrefix} <strong>{periodEndLabel}</strong>
            {dict.activeThroughSuffix}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      {notice && (
        <div className="mb-6 rounded-lg bg-green/10 px-4 py-3 text-sm text-green">{notice}</div>
      )}
      {error && <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex rounded-full border border-border bg-panel p-1">
          <button
            onClick={() => setInterval("monthly")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              interval === "monthly" ? "bg-navy text-paper" : "text-ink-soft hover:text-ink"
            }`}
          >
            {dict.monthly}
          </button>
          <button
            onClick={() => setInterval("annual")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              interval === "annual" ? "bg-navy text-paper" : "text-ink-soft hover:text-ink"
            }`}
          >
            {dict.annual}
          </button>
        </div>
        {interval === "annual" && (
          <span className="rounded-full bg-green/15 px-3 py-1 text-xs font-medium text-green">
            {dict.annualNote}
          </span>
        )}
      </div>

      {isActive && currentPlan && !isSellablePlan(currentPlan) && getPlan(currentPlan) && (
        <div className="mb-6 rounded-xl border border-amber bg-amber/5 p-5">
          <p className="text-sm text-ink">{dict.legacyCurrent.replace("{name}", getPlan(currentPlan)!.name)}</p>
          {currentControls()}
        </div>
      )}
      {scheduled && (
        <div className="mb-6 rounded-lg bg-navy/5 px-4 py-3 text-sm text-ink">
          {dict.scheduledChange
            .replace("{plan}", isSellablePlan(scheduled.plan) ? dict.plans[scheduled.plan].name : scheduled.plan)
            .replace("{date}", new Date(scheduled.date).toLocaleDateString(dict.dateLocale, { year: "numeric", month: "long", day: "numeric" }))}
        </div>
      )}
      {isActive && <p className="mb-4 text-xs text-ink-soft">{dict.upgradeNow} {dict.downgradeLater}</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className={`relative rounded-xl border p-6 ${!isActive ? "border-amber bg-amber/5" : "border-border bg-panel"}`}>
          <p className="font-display text-xl text-ink">{dict.free.name}</p>
          <p className="font-display mt-1 text-2xl text-amber">{dict.free.price}</p>
          <p className="mt-2 text-xs text-ink-soft">{dict.free.tagline}</p>
          <FeatureList features={dict.free.features} soon={[]} soonBadge={dict.soonBadge} />
          {!isActive && (
            <span className="mt-5 inline-block rounded-full bg-green/15 px-3 py-1 text-xs text-green">{dict.currentPlan}</span>
          )}
        </div>
        {PLAN_ORDER.map((key) => {
          const plan = PLANS[key];
          const text = dict.plans[key];
          const isCurrent = currentPlan === key && isActive;
          const isMostPopular = key === "essential" && !isActive;
          return (
            <div
              key={key}
              className={`relative rounded-xl border p-6 ${
                isCurrent ? "border-amber bg-amber/5" : isMostPopular ? "border-amber bg-white shadow-md" : "border-border bg-panel"
              }`}
            >
              {isMostPopular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber px-3 py-1 text-[11px] font-medium text-navy">
                  {dict.mostPopular}
                </span>
              )}
              <p className="font-display text-xl text-ink">{text.name}</p>
              <p className="font-display mt-1 text-2xl text-amber">{formatPlanPrice(plan, interval, dict.price)}</p>
              {plan.perLocation && (
                <div className="mt-2 flex items-center gap-2 text-sm text-ink">
                  <label htmlFor="groups-locations">{dict.locations}</label>
                  <input
                    id="groups-locations"
                    type="number"
                    min={groupsMin}
                    max={99}
                    value={locations}
                    onChange={(e) => setLocations(Math.max(groupsMin, Math.min(99, Number(e.target.value) || groupsMin)))}
                    className="w-16 rounded-md border border-border bg-paper px-2 py-1 text-sm"
                  />
                  <span className="text-xs text-ink-soft">
                    = {formatCents(priceCentsFor(plan, interval, locations, dict.price.currency), dict.price.locale, dict.price.currency)}
                    {interval === "annual" ? dict.price.perYear : dict.price.perMonth}
                  </span>
                </div>
              )}
              <p className="mt-2 text-xs text-ink-soft">{text.tagline}</p>
              <FeatureList features={text.features} soon={text.soon} soonBadge={dict.soonBadge} />
              {isCurrent && !(plan.perLocation && locations !== currentQuantity) ? (
                <div className="mt-5">
                  <span className="rounded-full bg-green/15 px-3 py-1 text-xs text-green">
                    {pendingCancelUntil ? dict.endingSoon : dict.currentPlan}
                  </span>
                  {currentControls()}
                </div>
              ) : (
                <>
                  <Button variant="amber" className="mt-5 w-full" onClick={() => subscribe(key)} disabled={loadingPlan !== null}>
                    {loadingPlan === key ? dict.redirecting : isActive ? dict.switchPlan : dict.subscribe}
                  </Button>
                  {!isActive && eligibleForTrial && <p className="mt-2 text-center text-xs text-ink-soft">{dict.trialNote}</p>}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatCents(cents: number, locale?: string, currency: string = "EUR"): string {
  return new Intl.NumberFormat(locale ?? "en-IE", { style: "currency", currency }).format(cents / 100);
}

function FeatureList({ features, soon, soonBadge }: { features: string[]; soon: string[]; soonBadge: string }) {
  return (
    <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
      {features.map((f) => (
        <li key={f} className="flex items-start gap-2">
          <Check size={14} className="mt-0.5 shrink-0 text-green" /> {f}
        </li>
      ))}
      {soon.map((f) => (
        <li key={f} className="flex items-start gap-2 text-ink-soft/80">
          <Clock size={14} className="mt-0.5 shrink-0 text-ink-soft/60" />
          <span>
            {f} <span className="ml-1 whitespace-nowrap rounded-full bg-navy/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">{soonBadge}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
