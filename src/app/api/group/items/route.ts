import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { groupContext } from "@/lib/group-context";

const schema = z.object({
  changes: z
    .array(
      z.object({
        itemId: z.string().min(1),
        priceCents: z.number().int().min(0).max(10_000_000).optional(),
        /** Copy only: go back to the master's price. */
        resetPrice: z.boolean().optional(),
        /** Copy only: not offered at this location. */
        localHidden: z.boolean().optional(),
      })
    )
    .min(1)
    .max(500),
});

/** Group price grid: edits prices and per-location visibility.
 * Master dish price: copies without a local price follow it.
 * Copy dish price: becomes a local price, kept by later syncs.
 * Dishes with options (variants) are priced in the menu editor. */
export async function PATCH(req: Request) {
  const ctx = await groupContext();
  if (!ctx.ok) return ctx.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const ids = [...new Set(parsed.data.changes.map((c) => c.itemId))];
  const items = await prisma.menuItem.findMany({
    where: { id: { in: ids } },
    select: { id: true, masterItemId: true, hasVariants: true, section: { select: { menu: { select: { restaurantId: true } } } } },
  });
  if (items.length !== ids.length || items.some((i) => !ctx.restaurantIds.has(i.section.menu.restaurantId))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const byId = new Map(items.map((i) => [i.id, i]));

  await prisma.$transaction(async (tx) => {
    for (const c of parsed.data.changes) {
      const item = byId.get(c.itemId)!;
      const isCopy = !!item.masterItemId;
      if (c.localHidden !== undefined && isCopy) {
        await tx.menuItem.update({ where: { id: item.id }, data: { localHidden: c.localHidden } });
      }
      if (item.hasVariants) continue;
      if (isCopy && c.resetPrice) {
        const master = await tx.menuItem.findUnique({ where: { id: item.masterItemId! }, select: { priceCents: true } });
        await tx.menuItem.update({ where: { id: item.id }, data: { localPrice: false, ...(master ? { priceCents: master.priceCents } : {}) } });
      } else if (c.priceCents !== undefined) {
        if (isCopy) {
          await tx.menuItem.update({ where: { id: item.id }, data: { priceCents: c.priceCents, localPrice: true } });
        } else {
          await tx.menuItem.update({ where: { id: item.id }, data: { priceCents: c.priceCents } });
          await tx.menuItem.updateMany({ where: { masterItemId: item.id, localPrice: false }, data: { priceCents: c.priceCents } });
        }
      }
    }
  });
  return NextResponse.json({ ok: true });
}
