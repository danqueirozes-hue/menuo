import { prisma } from "@/lib/prisma";

export const REPORT_PERIODS = [7, 30, 90] as const;

function startDay(days: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - (days - 1));
  return d;
}

/** Monday of the ISO week, as YYYY-MM-DD. */
export function weekOf(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** E7: what the language report shows, from the daily counters. */
export async function languageReport(restaurantId: string, days: number) {
  const rows = await prisma.menuStat.findMany({
    where: { restaurantId, day: { gte: startDay(days) } },
    select: { day: true, lang: true, itemId: true, opens: true, views: true, orders: true, menuId: true },
  });
  const itemIds = [...new Set(rows.map((r) => r.itemId).filter(Boolean))];
  const items = itemIds.length ? await prisma.menuItem.findMany({ where: { id: { in: itemIds } }, select: { id: true, name: true } }) : [];
  const names = new Map(items.map((i) => [i.id, i.name]));

  const opensByDay = new Map<string, Map<string, number>>();
  const totals = new Map<string, { opens: number; views: number; orders: number }>();
  const dishes = new Map<string, Map<string, { views: number; orders: number }>>();
  for (const r of rows) {
    const day = r.day.toISOString().slice(0, 10);
    const t = totals.get(r.lang) ?? { opens: 0, views: 0, orders: 0 };
    t.opens += r.opens;
    t.views += r.views;
    t.orders += r.orders;
    totals.set(r.lang, t);
    if (!r.itemId) {
      const m = opensByDay.get(day) ?? new Map();
      m.set(r.lang, (m.get(r.lang) ?? 0) + r.opens);
      opensByDay.set(day, m);
    } else if (names.has(r.itemId)) {
      const m = dishes.get(r.lang) ?? new Map();
      const d = m.get(r.itemId) ?? { views: 0, orders: 0 };
      d.views += r.views;
      d.orders += r.orders;
      m.set(r.itemId, d);
      dishes.set(r.lang, m);
    }
  }

  const languages = [...totals.entries()].sort((a, b) => b[1].opens - a[1].opens || b[1].views - a[1].views).map(([lang, t]) => ({ lang, ...t }));
  const days_ = [...opensByDay.keys()].sort();
  const daily = days_.map((day) => ({ day, byLang: Object.fromEntries(opensByDay.get(day)!) as Record<string, number> }));
  const weeklyMap = new Map<string, Record<string, number>>();
  for (const d of daily) {
    const w = weekOf(d.day);
    const acc = weeklyMap.get(w) ?? {};
    for (const [l, n] of Object.entries(d.byLang)) acc[l] = (acc[l] ?? 0) + n;
    weeklyMap.set(w, acc);
  }
  const weekly = [...weeklyMap.entries()].sort().map(([week, byLang]) => ({ week, byLang }));
  const topDishes = Object.fromEntries(
    [...dishes.entries()].map(([lang, m]) => [
      lang,
      [...m.entries()]
        .map(([id, v]) => ({ id, name: names.get(id)!, ...v }))
        .sort((a, b) => b.views + b.orders * 3 - (a.views + a.orders * 3))
        .slice(0, 10),
    ])
  ) as Record<string, { id: string; name: string; views: number; orders: number }[]>;

  return { languages, daily, weekly, topDishes, rows, names };
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function languageReportCsv(restaurantId: string, days: number): Promise<string> {
  const { rows, names } = await languageReport(restaurantId, days);
  const lines = [["date", "language", "dish", "menu_opens", "dish_views", "dish_orders"].join(",")];
  for (const r of [...rows].sort((a, b) => +a.day - +b.day || a.lang.localeCompare(b.lang))) {
    lines.push(
      [r.day.toISOString().slice(0, 10), r.lang, r.itemId ? names.get(r.itemId) ?? "" : "", r.opens, r.views, r.orders].map(csvCell).join(",")
    );
  }
  return lines.join("\n") + "\n";
}
