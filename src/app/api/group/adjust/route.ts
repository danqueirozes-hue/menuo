import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { groupContext } from "@/lib/group-context";
import { roundPrice } from "@/lib/group-sync";

const schema = z.object({
  masterMenuId: z.string().min(1),
  restaurantIds: z.array(z.string().min(1)).min(1).max(100),
  percent: z.number().min(-90).max(500),
});

/** Raises or lowers by a percentage the prices of a group menu in the chosen
 * locations (rounded to 10 cents). Copies that follow the master keep
 * following it; a copy changed on its own gets a local price. */
export async function POST(req: Request) {
  const ctx = await groupContext();
  if (!ctx.ok) return ctx.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { masterMenuId, percent } = parsed.data;
  const selected = new Set(parsed.data.restaurantIds);
  if ([...selected].some((id) => !ctx.restaurantIds.has(id))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const variantInclude = { variants: { select: { id: true, priceCents: true, masterVariantId: true } } };
  const master = await prisma.menu.findUnique({
    where: { id: masterMenuId },
    include: { sections: { include: { items: { include: variantInclude } } } },
  });
  if (!master || master.masterMenuId || !ctx.restaurantIds.has(master.restaurantId)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const factor = 1 + percent / 100;
  const masterSelected = selected.has(master.restaurantId);

  // New master prices (unchanged if the master's location isn't selected).
  const masterItems = master.sections.flatMap((s) => s.items);
  const newItemPrice = new Map(masterItems.map((i) => [i.id, masterSelected ? roundPrice(i.priceCents * factor) : i.priceCents]));
  const newVariantPrice = new Map(
    masterItems.flatMap((i) => i.variants.map((v) => [v.id, masterSelected ? roundPrice(v.priceCents * factor) : v.priceCents] as const))
  );

  const copies = await prisma.menuItem.findMany({
    where: { masterItemId: { in: masterItems.map((i) => i.id) } },
    include: { ...variantInclude, section: { select: { menu: { select: { restaurantId: true } } } } },
  });

  let changed = 0;
  await prisma.$transaction(
    async (tx) => {
      if (masterSelected) {
        for (const i of masterItems) {
          await tx.menuItem.update({ where: { id: i.id }, data: { priceCents: newItemPrice.get(i.id)! } });
          for (const v of i.variants) await tx.menuItemVariant.update({ where: { id: v.id }, data: { priceCents: newVariantPrice.get(v.id)! } });
          changed++;
        }
      }
      for (const c of copies) {
        const inSelection = selected.has(c.section.menu.restaurantId);
        if (!inSelection && (c.localPrice || !masterSelected)) continue;
        // Not selected but following the master: follows the new master prices.
        const itemPrice = inSelection ? roundPrice(c.priceCents * factor) : newItemPrice.get(c.masterItemId!)!;
        const variantPrices = c.variants.map((v) => ({
          id: v.id,
          price: inSelection ? roundPrice(v.priceCents * factor) : v.masterVariantId ? newVariantPrice.get(v.masterVariantId) ?? v.priceCents : v.priceCents,
          master: v.masterVariantId ? newVariantPrice.get(v.masterVariantId) : undefined,
        }));
        const local =
          c.localPrice ||
          itemPrice !== newItemPrice.get(c.masterItemId!) ||
          variantPrices.some((v) => v.master === undefined || v.master !== v.price);
        await tx.menuItem.update({ where: { id: c.id }, data: { priceCents: itemPrice, localPrice: local } });
        for (const v of variantPrices) await tx.menuItemVariant.update({ where: { id: v.id }, data: { priceCents: v.price } });
        changed++;
      }
    },
    { timeout: 60_000, maxWait: 10_000 }
  );
  return NextResponse.json({ changed });
}
