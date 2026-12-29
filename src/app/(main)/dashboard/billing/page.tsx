import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { getSubscription, getEffectiveLimits, getUserRestaurants, isSubscriptionActive } from "@/lib/session";
import { Logo } from "@/components/ui/Logo";
import { BillingPlans } from "@/components/dashboard/BillingPlans";
import { getBillingContent } from "@/lib/billing-content";
import { getAccountLocale } from "@/lib/request-locale";
import { prisma } from "@/lib/prisma";

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [subscription, restaurants, account] = await Promise.all([
    getSubscription(session.user.id),
    getUserRestaurants(session.user.id),
    prisma.user.findUnique({ where: { id: session.user.id }, select: { market: true } }),
  ]);
  // Brazilian accounts see BRL prices in pt-BR; EU accounts never do.
  const locale = await getAccountLocale(account?.market);
  // Sent here by "Publish": remind them of the free trial before the plans.
  const fromPublish = from === "publish" && !isSubscriptionActive(subscription);
  const eligibleForTrial = !subscription?.stripeCustomerId;
  // Only first-time customers: returning ones are charged at checkout.
  const showTrialHighlight = eligibleForTrial && !isSubscriptionActive(subscription);
  const limits = await getEffectiveLimits(subscription);
  const menuCount = restaurants.reduce((n, r) => n + r.menus.length, 0);
  const text = getBillingContent(locale);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between">
        <Link href="/dashboard">
          <Logo className="h-7" />
        </Link>
        {restaurants[0] && (
          <Link href={`/dashboard/r/${restaurants[0].id}`} className="text-sm text-ink-soft hover:text-amber">
            {text.page.back}
          </Link>
        )}
      </div>

      {fromPublish && (
        <div className="mt-8 rounded-2xl border border-amber/40 bg-amber-soft/15 p-6">
          <h2 className="font-display text-xl text-ink">{text.page.welcomeTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {eligibleForTrial ? text.page.welcomeBody : text.page.welcomeNoTrial}
          </p>
        </div>
      )}

      <h1 className="font-display mt-8 text-3xl text-ink">{text.page.title}</h1>
      <p className="mt-2 text-ink-soft">
        {text.page.usage(
          restaurants.length,
          limits.maxEstablishments,
          menuCount,
          Number.isFinite(limits.maxMenusPerEstablishment) ? limits.maxEstablishments * limits.maxMenusPerEstablishment : "∞"
        )}
      </p>

      {showTrialHighlight && (
        <div className="mt-8 flex items-start gap-4 rounded-2xl bg-navy p-5 text-paper">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
            <CalendarCheck size={20} />
          </span>
          <div>
            <p className="font-display text-xl leading-snug">{text.page.trialHighlight}</p>
            <p className="mt-1 text-sm text-paper/70">{text.page.trialCancelNote}</p>
          </div>
        </div>
      )}

      <div className="mt-10">
        <Suspense>
          <BillingPlans
            dict={text.plans}
            currentPlan={subscription?.plan ?? null}
            status={subscription?.status ?? null}
            cancelAtPeriodEnd={subscription?.cancelAtPeriodEnd ?? false}
            currentPeriodEnd={subscription?.currentPeriodEnd?.toISOString() ?? null}
            eligibleForTrial={eligibleForTrial}
            quantity={subscription?.quantity ?? 1}
            scheduled={
              subscription?.scheduledPlan && subscription.scheduledAt
                ? { plan: subscription.scheduledPlan, date: subscription.scheduledAt.toISOString() }
                : null
            }
          />
        </Suspense>
      </div>
    </div>
  );
}
