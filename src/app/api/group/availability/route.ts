import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { groupContext } from "@/lib/group-context";
import { groupItemIds } from "@/lib/group-sync";

const schema = z.object({ masterItemId: z.string().min(1), available: z.boolean() });

/** Sold out / available again in every location at once. */
export async function POST(req: Request) {
  const ctx = await groupContext();
  if (!ctx.ok) return ctx.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const master = await prisma.menuItem.findUnique({
    where: { id: parsed.data.masterItemId },
    select: { masterItemId: true, section: { select: { menu: { select: { restaurantId: true } } } } },
  });
  if (!master || master.masterItemId || !ctx.restaurantIds.has(master.section.menu.restaurantId)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ids = await groupItemIds(parsed.data.masterItemId);
  const { count } = await prisma.menuItem.updateMany({ where: { id: { in: ids } }, data: { isAvailable: parsed.data.available } });
  return NextResponse.json({ count });
}
