"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Check, Clock, Lock, RotateCcw } from "lucide-react";
import { PLAN_ORDER, PLANS, formatPlanPrice, BillingInterval } from "@/lib/plans";
import { LandingDict, SiteLocale, signupHref } from "@/lib/landing-content";

const MOST_POPULAR = "essential";

function PlanCard({
  name,
  price,
  anchor,
  desc,
  features,
  soon,
  soonBadge,
  highlight,
  href,
  cta,
}: {
  name: string;
  price: string;
  anchor?: string;
  desc: string;
  features: string[];
  soon: string[];
  soonBadge: string;
  highlight?: string;
  href: string;
  cta: string;
}) {
  return (
    <div
      className={`relative flex flex-col rounded-xl border p-6 ${highlight ? "border-amber bg-white shadow-md" : "border-border bg-panel"}`}
    >
      {highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber px-3 py-1 text-[11px] font-medium text-navy">
          {highlight}
        </span>
      )}
      <p className="font-display text-lg text-ink">{name}</p>
      <p className="font-display mt-1 text-2xl text-amber">{price}</p>
      {anchor && <p className="mt-1 text-xs font-medium text-green">{anchor}</p>}
      <p className="mt-3 text-xs italic leading-relaxed text-ink-soft">{desc}</p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {features.map((f, i) => (
          <li key={f} className={`flex items-start gap-2 ${i === 0 ? "font-medium text-ink" : "text-ink-soft"}`}>
            <Check size={15} className={`mt-0.5 shrink-0 ${i === 0 ? "text-amber" : "text-green"}`} /> {f}
          </li>
        ))}
        {soon.map((f) => (
          <li key={f} className="flex items-start gap-2 text-ink-soft/80">
            <Clock size={15} className="mt-0.5 shrink-0 text-ink-soft/60" />
            <span>
              {f} <span className="ml-1 whitespace-nowrap rounded-full bg-navy/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">{soonBadge}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className={`mt-6 block rounded-full px-4 py-2.5 text-center text-sm font-medium transition-colors ${
          highlight ? "bg-amber text-navy hover:bg-amber-soft" : "border border-ink/20 text-ink hover:border-amber hover:text-amber"
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}

export function Pricing({ dict, cta, locale }: { dict: LandingDict["pricing"]; cta: string; locale: SiteLocale }) {
  const [interval, setInterval] = useState<BillingInterval>("monthly");

  return (
    <section id="pricing" className="defer-render scroll-mt-20 bg-paper py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl text-ink sm:text-4xl">{dict.title}</h2>
          <p className="mt-4 text-ink-soft">{dict.subtitle}</p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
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
              {dict.annual} <span className="text-green">({dict.annualNote})</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <PlanCard
            name={dict.free.name}
            price={dict.free.price}
            desc={dict.free.tagline}
            features={dict.free.features}
            soon={[]}
            soonBadge={dict.soonBadge}
            href={signupHref(locale)}
            cta={dict.free.cta}
          />
          {PLAN_ORDER.map((key) => (
            <PlanCard
              key={key}
              name={dict.plans[key].name}
              price={formatPlanPrice(PLANS[key], interval, dict.price)}
              anchor={key === "essential" ? dict.anchor : undefined}
              desc={dict.planDesc[key]}
              features={dict.plans[key].features}
              soon={dict.plans[key].soon}
              soonBadge={dict.soonBadge}
              highlight={key === MOST_POPULAR ? dict.mostPopular : undefined}
              href={signupHref(locale, `plan=${key}&interval=${interval}`)}
              cta={cta}
            />
          ))}
        </div>

        {/* Trust strip: only claims that are true for every new account. */}
        <ul className="mx-auto mt-10 flex w-fit flex-col items-start gap-3 text-sm text-ink sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-8">
          {[
            { icon: Lock, text: dict.securePayment },
            { icon: CalendarCheck, text: dict.noChargeTrial },
            { icon: RotateCcw, text: dict.noCommitment },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green/10 text-green">
                <Icon size={16} />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-xs text-ink-soft">{dict.fiscal}</p>
      </div>
    </section>
  );
}
