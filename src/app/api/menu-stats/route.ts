import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { planForUser } from "@/lib/entitlements";
import { bumpStats } from "@/lib/menu-stats";

const schema = z.object({
  slug: z.string().max(120),
  lang: z.string().max(10),
  open: z.boolean().optional(),
  items: z.array(z.string().max(40)).max(400).optional(),
});

/** E7: anonymous beacon from the public menu (an open, and the dishes seen).
 * Nothing about the guest is stored, only daily counts. */
export async function POST(req: Request) {
  const text = await req.text();
  const parsed = schema.safeParse((() => { try { return JSON.parse(text); } catch { return null; } })());
  if (!parsed.success || !isValidLanguage(parsed.data.lang)) return new NextResponse(null, { status: 204 });
  const { slug, lang, open } = parsed.data;

  const menu = await prisma.menu.findUnique({ where: { slug }, select: { id: true, isPublished: true, restaurantId: true, restaurant: { select: { ownerId: true } } } });
  if (!menu?.isPublished) return new NextResponse(null, { status: 204 });
  if (!(await planForUser(menu.restaurant.ownerId)).entitlements.language_report) return new NextResponse(null, { status: 204 });

  const ids = [...new Set(parsed.data.items ?? [])];
  const valid = ids.length
    ? await prisma.menuItem.findMany({ where: { id: { in: ids }, section: { menuId: menu.id } }, select: { id: true } })
    : [];
  await bumpStats([
    ...(open ? [{ restaurantId: menu.restaurantId, menuId: menu.id, lang, opens: 1 }] : []),
    ...valid.map((v) => ({ restaurantId: menu.restaurantId, menuId: menu.id, lang, itemId: v.id, views: 1 })),
  ]);
  return new NextResponse(null, { status: 204 });
}
