import Link from "next/link";
import { opsPage } from "@/lib/ops-page";
import { languageReport, REPORT_PERIODS } from "@/lib/report";
import { PlanLock } from "@/components/dashboard/PlanLock";

const th = "px-3 py-2 text-start text-xs font-semibold uppercase tracking-wide text-ink-soft";
const td = "px-3 py-2 text-sm text-ink";

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<{ days?: string; view?: string }>;
}) {
  const { restaurantId } = await params;
  const sp = await searchParams;
  const { ent, ops, languages, lock } = await opsPage(restaurantId);
  const t = ops.report;
  const header = (
    <>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
      <p className="mt-1 text-xs text-ink-soft">{t.privacy}</p>
    </>
  );
  if (!ent.language_report) {
    return (
      <div>
        {header}
        <div className="mt-8 max-w-2xl">
          <PlanLock {...await lock("language_report")} />
        </div>
      </div>
    );
  }

  const days = (REPORT_PERIODS as readonly number[]).includes(Number(sp.days)) ? Number(sp.days) : 30;
  const weekly = sp.view === "week";
  const report = await languageReport(restaurantId, days);
  const cols = report.languages.slice(0, 8).map((l) => l.lang);
  const series = weekly ? report.weekly.map((w) => ({ label: w.week, byLang: w.byLang })) : report.daily.map((d) => ({ label: d.day, byLang: d.byLang }));
  const href = (d: number, v: string) => `/dashboard/r/${restaurantId}/report?days=${d}${v === "week" ? "&view=week" : ""}`;
  const pill = (active: boolean) => `rounded-full px-3 py-1 text-sm ${active ? "bg-navy text-paper" : "border border-border text-ink hover:border-amber"}`;

  return (
    <div>
      {header}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {REPORT_PERIODS.map((d) => (
          <Link key={d} href={href(d, weekly ? "week" : "day")} prefetch={false} className={pill(d === days)}>
            {t.period.replace("{n}", String(d))}
          </Link>
        ))}
        <a href={`/api/restaurants/${restaurantId}/report?days=${days}`} className="ms-auto rounded-full bg-amber px-4 py-1.5 text-sm font-semibold text-navy hover:opacity-90">
          {t.export}
        </a>
      </div>

      {report.languages.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-ink-soft">{t.empty}</p>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-white">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr>
                  <th className={th}>{t.language}</th>
                  <th className={`${th} text-end`}>{t.opens}</th>
                  <th className={`${th} text-end`}>{t.views}</th>
                  <th className={`${th} text-end`}>{t.orders}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.languages.map((l) => (
                  <tr key={l.lang}>
                    <td className={td}>{languages[l.lang] ?? l.lang}</td>
                    <td className={`${td} text-end tabular-nums`}>{l.opens}</td>
                    <td className={`${td} text-end tabular-nums`}>{l.views}</td>
                    <td className={`${td} text-end tabular-nums`}>{l.orders}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex items-center gap-2">
            <h2 className="font-display text-xl text-ink">{t.opens}</h2>
            <Link href={href(days, "day")} prefetch={false} className={`ms-4 ${pill(!weekly)}`}>
              {t.byDay}
            </Link>
            <Link href={href(days, "week")} prefetch={false} className={pill(weekly)}>
              {t.byWeek}
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-border bg-white">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr>
                  <th className={th}>{weekly ? t.week : t.day}</th>
                  {cols.map((c) => (
                    <th key={c} className={`${th} text-end`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {series.map((r) => (
                  <tr key={r.label}>
                    <td className={`${td} whitespace-nowrap`}>{r.label}</td>
                    {cols.map((c) => (
                      <td key={c} className={`${td} text-end tabular-nums`}>
                        {r.byLang[c] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-10 font-display text-xl text-ink">{t.topDishes}</h2>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {report.languages
              .filter((l) => report.topDishes[l.lang]?.length)
              .slice(0, 6)
              .map((l) => (
                <div key={l.lang} className="rounded-2xl border border-border bg-white">
                  <p className="border-b border-border px-3 py-2 font-semibold text-ink">{languages[l.lang] ?? l.lang}</p>
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className={th}>{t.dish}</th>
                        <th className={`${th} text-end`}>{t.views}</th>
                        <th className={`${th} text-end`}>{t.orders}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {report.topDishes[l.lang].map((d) => (
                        <tr key={d.id}>
                          <td className={td}>{d.name}</td>
                          <td className={`${td} text-end tabular-nums`}>{d.views}</td>
                          <td className={`${td} text-end tabular-nums`}>{d.orders}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
