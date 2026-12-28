import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** E7: one counter row per (menu, day, language, dish); itemId "" = menu opens. */
export type StatBump = { restaurantId: string; menuId: string; lang: string; itemId?: string; opens?: number; views?: number; orders?: number };

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Adds to the daily counters in one statement. Never throws: stats must
 * not break the menu or an order. */
export async function bumpStats(rows: StatBump[]): Promise<void> {
  if (!rows.length) return;
  const day = today();
  const values = rows.map(
    (r) =>
      Prisma.sql`(${randomUUID()}, ${r.restaurantId}, ${r.menuId}, ${day}::date, ${r.lang}, ${r.itemId ?? ""}, ${r.opens ?? 0}, ${r.views ?? 0}, ${r.orders ?? 0})`
  );
  await prisma
    .$executeRaw`INSERT INTO "MenuStat" ("id","restaurantId","menuId","day","lang","itemId","opens","views","orders")
      VALUES ${Prisma.join(values)}
      ON CONFLICT ("menuId","day","lang","itemId") DO UPDATE SET
        "opens" = "MenuStat"."opens" + EXCLUDED."opens",
        "views" = "MenuStat"."views" + EXCLUDED."views",
        "orders" = "MenuStat"."orders" + EXCLUDED."orders"`
    .catch((err) => console.error("[stats] bump failed:", err));
}
