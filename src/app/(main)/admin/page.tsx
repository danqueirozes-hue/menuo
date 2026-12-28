import Link from "next/link";
import { LCPThresholds, CLSThresholds, INPThresholds } from "web-vitals";
import { prisma } from "@/lib/prisma";
import { getPlan, priceCentsFor, ALL_PLAN_KEYS, PLANS, BillingInterval } from "@/lib/plans";
import { formatPrice } from "@/lib/currency";
import { AdminAccountsTable, AdminAccountRow } from "@/components/admin/AdminAccountsTable";
import { SignupsBarChart } from "@/components/admin/SignupsBarChart";
import { HorizontalBarChart } from "@/components/admin/HorizontalBarChart";
import { OnboardingEmailPreviewButton } from "@/components/admin/OnboardingEmailPreviewButton";
import { ImportAnnouncementPanel } from "@/components/admin/ImportAnnouncementPanel";
import { IMPORT_ANNOUNCEMENT_RECIPIENTS } from "@/lib/announcement-email";
import { DEMO_ACCOUNT_EMAIL } from "@/lib/demo";
import { FUNNEL_EVENTS, VisitSource } from "@/lib/funnel";
import { SITE_LOCALES, localeHref } from "@/lib/landing-content";
import { EmailMarketingPanel } from "@/components/admin/EmailMarketingPanel";
import { AdminPartnersPanel, type AdminPartnerRow } from "@/components/admin/AdminPartnersPanel";
import { AdminTranslationMemoryPanel } from "@/components/admin/AdminTranslationMemoryPanel";

// The landing page's sample-menu account is not a customer.
const NOT_DEMO_USER = { email: { not: DEMO_ACCOUNT_EMAIL } };

const SITE_EVENTS_WINDOW_DAYS = 30;
const RECENT_WINDOW_DAYS = 7;

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

type VitalStatus = "good" | "needs-improvement" | "poor";

const VITAL_META: Record<
  string,
  { label: string; thresholds: readonly [number, number]; format: (v: number) => string }
> = {
  LCP: { label: "Largest Contentful Paint", thresholds: LCPThresholds, format: (v) => `${(v / 1000).toFixed(2)}s` },
  CLS: { label: "Cumulative Layout Shift", thresholds: CLSThresholds, format: (v) => v.toFixed(2) },
  INP: { label: "Interaction to Next Paint", thresholds: INPThresholds, format: (v) => `${Math.round(v)}ms` },
};

const STATUS_STYLES: Record<VitalStatus, string> = {
  good: "bg-green/15 text-green",
  "needs-improvement": "bg-amber/15 text-amber",
  poor: "bg-red-50 text-red-600",
};

const STATUS_LABELS: Record<VitalStatus, string> = {
  good: "Good",
  "needs-improvement": "Needs improvement",
  poor: "Poor",
};

function classify(value: number, thresholds: readonly [number, number]): VitalStatus {
  if (value <= thresholds[0]) return "good";
  if (value <= thresholds[1]) return "needs-improvement";
  return "poor";
}

function startOfWeek(d: Date): Date {
  const date = new Date(d);
  const day = date.getUTCDay();
  const diff = (day + 6) % 7; // days since Monday, Monday itself = 0
  date.setUTCDate(date.getUTCDate() - diff);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

/** Buckets signups into the last `weeksCount` Monday-aligned weeks, oldest first. */
function buildWeeklySignups(users: { createdAt: Date }[], weeksCount = 12) {
  const currentWeekStart = startOfWeek(new Date());
  const buckets = Array.from({ length: weeksCount }, (_, i) => {
    const start = new Date(currentWeekStart);
    start.setUTCDate(start.getUTCDate() - (weeksCount - 1 - i) * 7);
    return {
      startTime: start.getTime(),
      label: start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count: 0,
    };
  });
  for (const user of users) {
    const weekStart = startOfWeek(user.createdAt).getTime();
    const bucket = buckets.find((b) => b.startTime === weekStart);
    if (bucket) bucket.count++;
  }
  return buckets.map(({ label, count }) => ({ label, count }));
}

// Period filter for the "Top referrers" card (?ref=1d|7d|30d).
const REFERRER_RANGES = [
  { key: "1d", label: "Last day", days: 1 },
  { key: "7d", label: "Last week", days: 7 },
  { key: "30d", label: "Last month", days: 30 },
] as const;

// Visit-origin filter for the "Landing funnel" card (?src=facebook|instagram|google|other).
const FUNNEL_SOURCE_FILTERS: { key: "all" | VisitSource; label: string }[] = [
  { key: "all", label: "All" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "google", label: "Google" },
  { key: "other", label: "Others" },
];
// First day the origin was recorded; older events have none.
const SOURCE_TRACKED_SINCE = "Dec 7, 2026";

function adminHref(params: { ref: string; src: string }) {
  const q = new URLSearchParams();
  if (params.ref !== "30d") q.set("ref", params.ref);
  if (params.src !== "all") q.set("src", params.src);
  const s = q.toString();
  return s ? `/admin?${s}` : "/admin";
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ ref?: string; src?: string }> }) {
  const since = new Date(Date.now() - SITE_EVENTS_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const { ref, src } = await searchParams;
  const referrerRange = REFERRER_RANGES.find((r) => r.key === ref) ?? REFERRER_RANGES[2];
  const funnelSource = FUNNEL_SOURCE_FILTERS.find((f) => f.key === src) ?? FUNNEL_SOURCE_FILTERS[0];
  const sourceWhere = funnelSource.key === "all" ? {} : { source: funnelSource.key };
  const referrerSince = new Date(since.getTime() + (SITE_EVENTS_WINDOW_DAYS - referrerRange.days) * 24 * 60 * 60 * 1000);

  const [
    users,
    totalRestaurants,
    totalMenus,
    publishedMenus,
    topPages,
    topClicks,
    topCountries,
    topReferrers,
    vitalsRaw,
  ] = await Promise.all([
    prisma.user.findMany({
      where: NOT_DEMO_USER,
      orderBy: { createdAt: "desc" },
      include: {
        subscription: true,
        restaurants: { select: { id: true, name: true } },
      },
    }),
    prisma.restaurant.count({ where: { owner: NOT_DEMO_USER } }),
    prisma.menu.count({ where: { restaurant: { owner: NOT_DEMO_USER } } }),
    prisma.menu.count({ where: { isPublished: true, restaurant: { owner: NOT_DEMO_USER } } }),
    prisma.siteEvent.groupBy({
      by: ["path"],
      where: { type: "pageview", createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 8,
    }),
    prisma.siteEvent.groupBy({
      by: ["href", "linkLabel"],
      where: { type: "click", createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { href: "desc" } },
      take: 8,
    }),
    prisma.siteEvent.groupBy({
      by: ["countryCode", "countryName"],
      where: { type: "pageview", createdAt: { gte: since }, countryCode: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { countryCode: "desc" } },
      take: 8,
    }),
    prisma.siteEvent.groupBy({
      by: ["referrerHost"],
      where: { type: "pageview", createdAt: { gte: referrerSince }, referrerHost: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { referrerHost: "desc" } },
      take: 8,
    }),
    prisma.siteEvent.findMany({
      where: { type: "vitals", createdAt: { gte: since } },
      select: { metricName: true, metricValue: true, createdAt: true },
    }),
  ]);

  // A 30-day p75 reacts slowly to a fix, so the last 7 days are shown too.
  // Landing funnel (last 30 days): landing visits, then each funnel event.
  const [landingVisits, funnelCounts] = await Promise.all([
    prisma.siteEvent.count({
      where: { type: "pageview", createdAt: { gte: since }, path: { in: SITE_LOCALES.map(localeHref) }, ...sourceWhere },
    }),
    prisma.siteEvent.groupBy({
      by: ["metricName"],
      where: { type: "event", createdAt: { gte: since }, ...sourceWhere },
      _count: { _all: true },
    }),
  ]);
  const funnel = [
    { label: "landing visits", count: landingVisits },
    ...FUNNEL_EVENTS.map((name) => ({
      label: name,
      count: funnelCounts.find((f) => f.metricName === name)?._count._all ?? 0,
    })),
  ];

  const recentSince = since.getTime() + (SITE_EVENTS_WINDOW_DAYS - RECENT_WINDOW_DAYS) * 24 * 60 * 60 * 1000;
  const vitalsByMetric: Record<string, number[]> = {};
  const recentByMetric: Record<string, number[]> = {};
  for (const v of vitalsRaw) {
    if (!v.metricName || v.metricValue == null) continue;
    (vitalsByMetric[v.metricName] ??= []).push(v.metricValue);
    if (v.createdAt.getTime() >= recentSince) (recentByMetric[v.metricName] ??= []).push(v.metricValue);
  }
  const vitalsSummary = Object.entries(VITAL_META).map(([name, meta]) => {
    const values = vitalsByMetric[name] ?? [];
    const recent = recentByMetric[name] ?? [];
    const p75 = percentile(values, 75);
    const recentP75 = percentile(recent, 75);
    return {
      name,
      label: meta.label,
      sampleSize: values.length,
      p75Formatted: p75 !== null ? meta.format(p75) : null,
      status: p75 !== null ? classify(p75, meta.thresholds) : null,
      recentFormatted: recentP75 !== null ? meta.format(recentP75) : null,
      recentSize: recent.length,
    };
  });

  const weeklySignups = buildWeeklySignups(users.map((u) => ({ createdAt: u.createdAt })));
  const publishRate = totalMenus > 0 ? Math.round((publishedMenus / totalMenus) * 100) : 0;

  const totalAccounts = users.length;
  let activeCount = 0;
  let mrrCents = 0;
  const byPlan: Record<string, number> = {};

  for (const user of users) {
    const sub = user.subscription;
    const isActive = sub?.status === "active" || sub?.status === "trialing";
    if (!isActive || !sub) continue;
    activeCount++;
    byPlan[sub.plan] = (byPlan[sub.plan] ?? 0) + 1;

    const plan = getPlan(sub.plan);
    if (!plan) continue;
    const interval = (sub.interval as BillingInterval) ?? "monthly";
    const cents = priceCentsFor(plan, interval, sub.quantity);
    mrrCents += interval === "annual" ? Math.round(cents / 12) : cents;
  }

  const leadSearches = await prisma.marketingLeadSearch.findMany({ orderBy: { createdAt: "desc" }, take: 8 });

  const partnerRecords = await prisma.partner.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      deals: {
        select: {
          id: true,
          name: true,
          stage: true,
          customerUser: { select: { email: true, subscription: { select: { plan: true, status: true } } } },
        },
      },
      commissions: { include: { deal: { select: { name: true } } }, orderBy: { paidAt: "asc" } },
    },
  });
  const partners: AdminPartnerRow[] = partnerRecords.map((p) => {
    const pending = p.commissions.filter((c) => c.status === "pending");
    return {
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      countries: p.countries,
      role: p.role,
      active: p.active,
      lastLoginAt: p.lastLoginAt?.toISOString() ?? null,
      deals: p.deals.length,
      won: p.deals.filter((d) => d.stage === "won").length,
      pendingCents: pending.reduce((s, c) => s + c.totalCents, 0),
      paidCents: p.commissions.filter((c) => c.status === "paid").reduce((s, c) => s + c.totalCents, 0),
      customers: p.deals
        .filter((d) => d.customerUser)
        .map((d) => ({
          dealId: d.id,
          name: d.name,
          stage: d.stage,
          customerEmail: d.customerUser!.email,
          plan: d.customerUser!.subscription?.plan ?? null,
          status: d.customerUser!.subscription?.status ?? null,
        })),
      pending: pending.map((c) => ({
        id: c.id,
        paidAt: c.paidAt.toISOString(),
        deal: c.deal.name,
        plan: c.plan,
        interval: c.interval,
        installment: c.installment,
        totalCents: c.totalCents,
      })),
    };
  });

  const rows: AdminAccountRow[] = users.map((user) => {
    const sub = user.subscription;
    const plan = sub ? getPlan(sub.plan) : null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      restaurants: user.restaurants.map((r) => r.name),
      planKey: sub?.plan ?? null,
      planName: plan?.name ?? null,
      interval: (sub?.interval as BillingInterval) ?? null,
      status: sub?.status ?? null,
    };
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Admin</h1>
      <p className="mt-2 text-ink-soft">
        Accounts created and estimated recurring revenue.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <OnboardingEmailPreviewButton />
        <a href="#email-marketing" className="text-sm text-amber hover:underline">
          Email Marketing ↓
        </a>
        <a href="#partners" className="text-sm text-amber hover:underline">
          Partners ↓
        </a>
      </div>
      <div className="mt-4 max-w-2xl">
        <ImportAnnouncementPanel recipients={IMPORT_ANNOUNCEMENT_RECIPIENTS.map((r) => r.email)} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-panel p-5">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Total accounts</p>
          <p className="font-display mt-1 text-3xl text-ink">{totalAccounts}</p>
        </div>
        <div className="rounded-xl border border-border bg-panel p-5">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Active subscriptions</p>
          <p className="font-display mt-1 text-3xl text-ink">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-amber bg-amber/5 p-5">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Estimated MRR</p>
          <p className="font-display mt-1 text-3xl text-amber">{formatPrice(mrrCents, "EUR")}</p>
          <p className="mt-1 text-xs text-ink-soft">
            ≈ {formatPrice(mrrCents * 12, "EUR")}/yr · based on subscription records, not actual Stripe payments
          </p>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl text-ink">Growth</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">New accounts per week</p>
            <p className="text-xs text-ink-soft">Last 12 weeks, by signup date.</p>
            <div className="mt-4">
              <SignupsBarChart data={weeklySignups} />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">Active subscriptions by plan</p>
            <p className="text-xs text-ink-soft">Accounts currently active or trialing.</p>
            <div className="mt-4">
              <HorizontalBarChart
                ariaLabel="Active subscriptions by plan"
                data={ALL_PLAN_KEYS.filter((key) => !PLANS[key].legacy || byPlan[key]).map((key) => ({ label: `${PLANS[key].name}${PLANS[key].legacy ? " (legacy)" : ""}`, count: byPlan[key] ?? 0 }))}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Establishments</p>
            <p className="font-display mt-1 text-3xl text-ink">{totalRestaurants}</p>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Menus created</p>
            <p className="font-display mt-1 text-3xl text-ink">{totalMenus}</p>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Menus published</p>
            <p className="font-display mt-1 text-3xl text-ink">
              {publishedMenus} <span className="text-base text-ink-soft">/ {totalMenus}</span>
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-amber/15">
              <div className="h-full rounded-full bg-amber" style={{ width: `${publishRate}%` }} />
            </div>
            <p className="mt-1 text-xs text-ink-soft">{publishRate}% of menus are live</p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl text-ink">Site performance</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Anonymous traffic on the public site — no cookies, no visitor ID, no IP stored. Last{" "}
          {SITE_EVENTS_WINDOW_DAYS} days.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {vitalsSummary.map((v) => (
            <div key={v.name} className="rounded-xl border border-border bg-panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wide text-ink-soft">{v.name}</p>
                {v.status && (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[v.status]}`}>
                    {STATUS_LABELS[v.status]}
                  </span>
                )}
              </div>
              <p className="font-display mt-1 text-3xl text-ink">{v.p75Formatted ?? "—"}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {v.label} · p75{v.sampleSize > 0 ? ` of ${v.sampleSize} loads` : ""}
              </p>
              {v.recentFormatted && (
                <p className="mt-2 text-xs text-ink">
                  Last {RECENT_WINDOW_DAYS} days: <span className="font-medium">{v.recentFormatted}</span>{" "}
                  <span className="text-ink-soft">({v.recentSize} loads)</span>
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">Most visited pages</p>
            <div className="mt-4">
              <HorizontalBarChart
                ariaLabel="Most visited pages"
                data={topPages.map((p) => ({ label: p.path, count: p._count._all }))}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">Most clicked links</p>
            <div className="mt-4">
              <HorizontalBarChart
                ariaLabel="Most clicked links"
                data={topClicks.map((c) => ({
                  label: c.linkLabel || c.href || "(unknown)",
                  count: c._count._all,
                }))}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">Visitors by country</p>
            <div className="mt-4">
              <HorizontalBarChart
                ariaLabel="Visitors by country"
                data={topCountries.map((c) => ({
                  label: c.countryName || c.countryCode || "Unknown",
                  count: c._count._all,
                }))}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-ink">Top referrers</p>
                <p className="text-xs text-ink-soft">Sites that linked here — excludes direct visits.</p>
              </div>
              <div className="flex gap-1">
                {REFERRER_RANGES.map((r) => (
                  <Link
                    key={r.key}
                    href={adminHref({ ref: r.key, src: funnelSource.key })}
                    scroll={false}
                    prefetch={false}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      r.key === referrerRange.key ? "bg-navy text-paper" : "bg-paper text-ink-soft hover:text-amber"
                    }`}
                  >
                    {r.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <HorizontalBarChart
                ariaLabel="Top referrers"
                data={topReferrers.map((r) => ({ label: r.referrerHost || "Unknown", count: r._count._all }))}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="text-sm font-medium text-ink">Landing funnel</p>
            <p className="text-xs text-ink-soft">
              Last {SITE_EVENTS_WINDOW_DAYS} days, all languages. Anonymous, counts every visitor (also without cookie consent).
            </p>
            <div className="mt-3 flex flex-wrap gap-1">
              {FUNNEL_SOURCE_FILTERS.map((f) => (
                <Link
                  key={f.key}
                  href={adminHref({ ref: referrerRange.key, src: f.key })}
                  scroll={false}
                  prefetch={false}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    f.key === funnelSource.key ? "bg-navy text-paper" : "bg-paper text-ink-soft hover:text-amber"
                  }`}
                >
                  {f.label}
                </Link>
              ))}
            </div>
            {funnelSource.key !== "all" && (
              <p className="mt-2 text-[11px] text-ink-soft">
                Origin recorded since {SOURCE_TRACKED_SINCE}; earlier visits only appear under All.
                {funnelSource.key === "other" && " Others includes direct visits."}
              </p>
            )}
            <div className="mt-4">
              <HorizontalBarChart ariaLabel="Landing funnel" data={funnel} />
            </div>
          </div>
        </div>
      </div>

      <div id="email-marketing" className="mt-10 scroll-mt-6">
        <h2 className="font-display text-xl text-ink">Email Marketing</h2>
        <p className="mt-1 text-sm text-ink-soft">Restaurant leads with email (OpenStreetMap + their websites), by country, region and city.</p>
        <div className="mt-4">
          <EmailMarketingPanel
            initialSearches={leadSearches.map((s) => ({
              id: s.id,
              countryCode: s.countryCode,
              region: s.region,
              cities: s.cities,
              placeTypes: s.placeTypes,
              limit: s.limit,
              status: s.status,
              placesFound: s.placesFound,
              sitesChecked: s.sitesChecked,
              alreadyCaptured: s.alreadyCaptured,
              remaining: s.remaining,
              leadsAdded: s.leadsAdded,
              error: s.error,
              createdAt: s.createdAt.toISOString(),
            }))}
          />
        </div>
      </div>

      <div id="partners" className="mt-10 scroll-mt-6">
        <h2 className="font-display text-xl text-ink">Partners</h2>
        <p className="mt-1 text-sm text-ink-soft">Sales representatives: portal access, customers and commissions to pay.</p>
        <div className="mt-4">
          <AdminPartnersPanel partners={partners} />
        </div>
      </div>

      <div id="translation-memory" className="mt-10 scroll-mt-6">
        <h2 className="font-display text-xl text-ink">Translation memory</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Short texts already translated (section, dish and variant names), reused across all menus instead of calling
          Azure, DeepL or Google again. Delete an entry if a translation is wrong: the next menu gets a fresh one.
        </p>
        <div className="mt-4">
          <AdminTranslationMemoryPanel />
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl text-ink">All accounts</h2>
        <div className="mt-4">
          <AdminAccountsTable rows={rows} />
        </div>
      </div>
    </div>
  );
}
