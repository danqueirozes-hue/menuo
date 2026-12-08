import Link from "next/link";
import { Check } from "lucide-react";
import type { DashboardDict, OnboardingStep } from "@/lib/dashboard-content";
import { STEP_ORDER, getMenuSteps } from "@/lib/menu-steps";

type Props = {
  dict: DashboardDict["onboarding"];
  done: Record<OnboardingStep, boolean>;
  hrefs: Record<OnboardingStep, string>;
};

function nextStep(done: Record<OnboardingStep, boolean>): OnboardingStep | undefined {
  return STEP_ORDER.find((s) => !done[s]);
}

/** Full checklist on the establishment page: every step with its hint, and
 * a button on the next one. Shown until the menu is published. */
export function MenuStepsCard({ dict, done, hrefs }: Props) {
  const next = nextStep(done);
  if (!next) return null;
  const count = STEP_ORDER.filter((s) => done[s]).length;

  return (
    <section className="rounded-2xl border border-amber/40 bg-panel p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-ink">{dict.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{dict.subtitle}</p>
        </div>
        <span className="shrink-0 rounded-full bg-amber-soft/40 px-3 py-1 text-xs font-medium text-ink">
          {dict.progress.replace("{done}", String(count))}
        </span>
      </div>

      <ol className="mt-6 grid gap-3">
        {STEP_ORDER.map((step, i) => {
          const isDone = done[step];
          const isNext = step === next;
          const text = dict.steps[step];
          return (
            <li
              key={step}
              className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                isNext ? "border-amber bg-amber-soft/15" : "border-border"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                  isDone ? "bg-green text-paper" : isNext ? "bg-amber text-navy" : "bg-paper text-ink-soft"
                }`}
                aria-label={isDone ? dict.done : undefined}
              >
                {isDone ? <Check size={16} /> : i + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-ink">
                  <span className="text-ink-soft">
                    {dict.stepLabel} {i + 1} ·{" "}
                  </span>
                  {text.title}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">{text.hint}</p>
              </div>
              <Link
                href={hrefs[step]}
                prefetch={false}
                className={`inline-flex shrink-0 items-center justify-center rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  isNext
                    ? "bg-navy text-paper hover:bg-navy-soft"
                    : "border border-border text-ink-soft hover:border-amber hover:text-amber"
                }`}
              >
                {text.cta}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Compact progress bar at the top of every step screen. The current screen
 * is highlighted; every step stays clickable. */
export function MenuStepsBar({ dict, done, hrefs, active }: Props & { active: OnboardingStep }) {
  return (
    <nav aria-label={dict.title} className="mb-8">
      <ol className="flex flex-wrap gap-2">
        {STEP_ORDER.map((step, i) => {
          const isActive = step === active;
          const isDone = done[step];
          return (
            <li key={step}>
              <Link
                href={hrefs[step]}
                prefetch={false}
                aria-current={isActive ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-amber bg-amber text-navy"
                    : isDone
                      ? "border-green/40 bg-green/10 text-green hover:border-green"
                      : "border-border bg-panel text-ink-soft hover:border-amber hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                    isActive ? "bg-navy text-paper" : isDone ? "bg-green text-paper" : "bg-paper text-ink-soft"
                  }`}
                >
                  {isDone && !isActive ? <Check size={12} /> : i + 1}
                </span>
                {dict.steps[step].title}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The bar for one menu, or nothing once it is published. */
export async function MenuStepsHeader({
  menu,
  dict,
  active,
}: {
  menu: Parameters<typeof getMenuSteps>[0];
  dict: DashboardDict["onboarding"];
  active: OnboardingStep;
}) {
  if (menu.isPublished) return null;
  const { done, hrefs } = await getMenuSteps(menu);
  return <MenuStepsBar dict={dict} done={done} hrefs={hrefs} active={active} />;
}
