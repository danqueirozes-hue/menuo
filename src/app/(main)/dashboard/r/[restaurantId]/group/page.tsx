import Link from "next/link";
import { opsPage } from "@/lib/ops-page";
import { prisma } from "@/lib/prisma";
import { getGroupContent } from "@/lib/dashboard-group-content";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { builderLocale, uiIntlLocale } from "@/lib/builder-content";
import { GroupSyncForm } from "@/components/dashboard/GroupSyncForm";

const th = "px-3 py-2 text-start text-xs font-semibold uppercase tracking-wide text-ink-soft";
const td = "px-3 py-2 text-sm text-ink";
const DAYS = 7;
const ACTIVE_ORDER = ["pending", "accepted", "preparing", "ready"];

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 86_400_000);
}

export default async function GroupPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const { userId, restaurant, ent, languages, lock } = await opsPage(restaurantId);
  const t = getGroupContent(restaurant.menus[0]?.defaultLanguage);
  const header = (
    <>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
    </>
  );
  if (!ent.central_mgmt) {
    return (
      <div>
        {header}
        <div className="mt-8 max-w-2xl">
          <PlanLock {...await lock("central_mgmt")} body={t.lockBody} />
        </div>
      </div>
    );
  }

  const locations = await prisma.restaurant.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      menus: { orderBy: { createdAt: "asc" }, select: { id: true, name: true, isPublished: true, masterMenuId: true, syncedAt: true } },
    },
  });
  if (locations.length < 2) {
    return (
      <div>
        {header}
        <p className="mt-8 max-w-2xl rounded-2xl border border-dashed border-border p-6 text-ink-soft">{t.oneLocation}</p>
        <Link href="/dashboard/new-establishment" prefetch={false} className="mt-4 inline-block rounded-full bg-amber px-4 py-2 text-sm font-semibold text-navy">
          {t.addLocation}
        </Link>
      </div>
    );
  }

  const ids = locations.map((l) => l.id);
  const since = daysAgo(DAYS);
  const [stats, orders, calls] = await Promise.all([
    prisma.menuStat.groupBy({ by: ["restaurantId", "lang"], where: { restaurantId: { in: ids }, itemId: "", day: { gte: since } }, _sum: { opens: true } }),
    prisma.order.groupBy({ by: ["restaurantId"], where: { restaurantId: { in: ids }, status: { in: ACTIVE_ORDER } }, _count: { _all: true } }),
    prisma.staffCall.groupBy({ by: ["restaurantId"], where: { restaurantId: { in: ids }, status: "open" }, _count: { _all: true } }),
  ]);
  const opensBy = new Map<string, number>();
  const langTotals = new Map<string, number>();
  for (const s of stats) {
    const n = s._sum.opens ?? 0;
    opensBy.set(s.restaurantId, (opensBy.get(s.restaurantId) ?? 0) + n);
    langTotals.set(s.lang, (langTotals.get(s.lang) ?? 0) + n);
  }
  const ordersBy = new Map(orders.map((o) => [o.restaurantId, o._count._all]));
  const callsBy = new Map(calls.map((c) => [c.restaurantId, c._count._all]));
  const topLangs = [...langTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);

  const nameOf = new Map(locations.map((l) => [l.id, l.name]));
  const allMenus = locations.flatMap((l) => l.menus.map((m) => ({ ...m, restaurantId: l.id })));
  const masters = allMenus.filter((m) => !m.masterMenuId);
  const fmt = new Intl.DateTimeFormat(uiIntlLocale(builderLocale(restaurant.menus[0]?.defaultLanguage)), { dateStyle: "short", timeStyle: "short" });

  return (
    <div>
      {header}

      <h2 className="mt-10 font-display text-xl text-ink">
        {t.overview.title} <span className="text-sm font-normal text-ink-soft">· {t.overview.period.replace("{n}", String(DAYS))}</span>
      </h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full">
          <thead className="border-b border-border">
            <tr>
              <th className={th}>{t.overview.location}</th>
              <th className={`${th} text-end`}>{t.overview.menus}</th>
              <th className={`${th} text-end`}>{t.overview.opens}</th>
              <th className={`${th} text-end`}>{t.overview.orders}</th>
              <th className={`${th} text-end`}>{t.overview.calls}</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {locations.map((l) => (
              <tr key={l.id}>
                <td className={`${td} font-medium`}>{l.name}</td>
                <td className={`${td} text-end tabular-nums`}>{l.menus.filter((m) => m.isPublished).length}</td>
                <td className={`${td} text-end tabular-nums`}>{opensBy.get(l.id) ?? 0}</td>
                <td className={`${td} text-end tabular-nums`}>
                  <Link href={`/dashboard/r/${l.id}/orders`} prefetch={false} className="hover:text-amber">{ordersBy.get(l.id) ?? 0}</Link>
                </td>
                <td className={`${td} text-end tabular-nums`}>
                  <Link href={`/dashboard/r/${l.id}/calls`} prefetch={false} className="hover:text-amber">{callsBy.get(l.id) ?? 0}</Link>
                </td>
                <td className={`${td} text-end`}>
                  <Link href={`/dashboard/r/${l.id}`} prefetch={false} className="text-amber hover:underline">{t.overview.open}</Link>
                </td>
              </tr>
            ))}
            <tr className="bg-paper/60 font-semibold">
              <td className={td}>{t.overview.total}</td>
              <td className={`${td} text-end tabular-nums`}>{allMenus.filter((m) => m.isPublished).length}</td>
              <td className={`${td} text-end tabular-nums`}>{sum(opensBy)}</td>
              <td className={`${td} text-end tabular-nums`}>{sum(ordersBy)}</td>
              <td className={`${td} text-end tabular-nums`}>{sum(callsBy)}</td>
              <td className={td} />
            </tr>
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 text-sm font-semibold text-ink">{t.overview.byLanguage}</h3>
      {topLangs.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">{t.overview.noData}</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {topLangs.map(([lang, n]) => (
            <span key={lang} className="rounded-full border border-border bg-white px-3 py-1 text-sm text-ink">
              {languages[lang] ?? lang} <span className="tabular-nums text-ink-soft">· {n}</span>
            </span>
          ))}
        </div>
      )}

      <h2 className="mt-12 font-display text-xl text-ink">{t.master.title}</h2>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t.master.intro}</p>
      <p className="mt-1 max-w-2xl text-xs text-ink-soft">{t.master.keeps}</p>
      {masters.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">{t.master.empty}</p>
      ) : (
        <div className="mt-4 grid gap-4">
          {masters.map((m) => {
            const copies = allMenus.filter((c) => c.masterMenuId === m.id);
            return (
              <div key={m.id} className="rounded-2xl border border-border bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink">{m.name}</p>
                    <p className="text-xs text-ink-soft">{t.master.from.replace("{location}", nameOf.get(m.restaurantId) ?? "")}</p>
                  </div>
                  {copies.length > 0 && (
                    <Link href={`/dashboard/r/${restaurantId}/group/prices?menu=${m.id}`} prefetch={false} className="rounded-full border border-border px-3 py-1 text-sm text-ink hover:border-amber hover:text-amber">
                      {t.master.prices}
                    </Link>
                  )}
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t.master.copies}</p>
                {copies.length === 0 ? (
                  <p className="mt-1 text-sm text-ink-soft">{t.master.noCopies}</p>
                ) : (
                  <ul className="mt-1 space-y-0.5 text-sm text-ink">
                    {copies.map((c) => (
                      <li key={c.id}>
                        <Link href={`/dashboard/r/${c.restaurantId}/menus/${c.id}`} prefetch={false} className="hover:text-amber">
                          {nameOf.get(c.restaurantId)}
                        </Link>
                        {c.syncedAt && <span className="text-xs text-ink-soft"> · {t.master.synced.replace("{time}", fmt.format(c.syncedAt))}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                <GroupSyncForm
                  masterMenuId={m.id}
                  locations={locations.filter((l) => l.id !== m.restaurantId).map((l) => ({ id: l.id, name: l.name, hasCopy: copies.some((c) => c.restaurantId === l.id) }))}
                  dict={t.master}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
