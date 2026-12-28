import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { planForUser } from "@/lib/entitlements";
import { translateMany } from "@/lib/translate";
import { bumpStats } from "@/lib/menu-stats";
import { MAX_ORDER_LINES, MAX_ORDERS_PER_TABLE_PER_MINUTE, MAX_QTY, newGuestToken } from "@/lib/orders";

const schema = z.object({
  token: z.string().min(8).max(64),
  lang: z.string().max(10),
  notes: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        itemId: z.string().max(40),
        variantId: z.string().max(40).nullable().optional(),
        qty: z.number().int().min(1).max(MAX_QTY),
        notes: z.string().max(200).optional(),
      })
    )
    .min(1)
    .max(MAX_ORDER_LINES),
});

/** Guest at a table sends an order (E5). It arrives as "pending" and staff
 * confirm it before it reaches the kitchen. Prices and names come from the
 * database, never from the browser. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { token, items: lines } = parsed.data;
  const lang = isValidLanguage(parsed.data.lang) ? parsed.data.lang : "en";

  const table = await prisma.diningTable.findUnique({
    where: { qrToken: token },
    select: { id: true, active: true, restaurantId: true, restaurant: { select: { ownerId: true, currency: true } } },
  });
  if (!table || !table.active) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ent = (await planForUser(table.restaurant.ownerId)).entitlements;
  if (!ent.ordering) return NextResponse.json({ error: "Not available" }, { status: 403 });

  const recent = await prisma.order.count({ where: { tableId: table.id, createdAt: { gte: new Date(Date.now() - 60_000) } } });
  if (recent >= MAX_ORDERS_PER_TABLE_PER_MINUTE) return NextResponse.json({ error: "too_soon" }, { status: 429 });

  const dishes = await prisma.menuItem.findMany({
    where: {
      id: { in: [...new Set(lines.map((l) => l.itemId))] },
      isAvailable: true,
      localHidden: false,
      section: { menu: { restaurantId: table.restaurantId, isPublished: true } },
    },
    include: { variants: true, section: { select: { stationId: true, menu: { select: { id: true, defaultLanguage: true } } } } },
  });
  const byId = new Map(dishes.map((d) => [d.id, d]));
  const valid = lines.filter((l) => {
    const d = byId.get(l.itemId);
    if (!d) return false;
    if (d.hasVariants && d.variants.length) return !!l.variantId && d.variants.some((v) => v.id === l.variantId);
    return true;
  });
  if (valid.length !== lines.length) return NextResponse.json({ error: "unavailable" }, { status: 409 });

  // Notes go to the kitchen in the menu's language, with the original kept.
  const kitchenLang = dishes[0].section.menu.defaultLanguage;
  const noteTexts = [parsed.data.notes?.trim() ?? "", ...valid.map((l) => l.notes?.trim() ?? "")];
  let translated = noteTexts;
  if (lang !== kitchenLang && noteTexts.some(Boolean)) {
    const toSend = noteTexts.filter(Boolean);
    const result = await translateMany(toSend, kitchenLang, lang).catch(() => null);
    if (result?.translated) {
      let k = 0;
      translated = noteTexts.map((t) => (t ? result.texts[k++] ?? t : ""));
    }
  }

  const orderItems = valid.map((l, i) => {
    const d = byId.get(l.itemId)!;
    const variant = l.variantId ? d.variants.find((v) => v.id === l.variantId) : undefined;
    return {
      menuItemId: d.id,
      variantId: variant?.id ?? null,
      name: d.name,
      variantLabel: variant?.label ?? null,
      qty: l.qty,
      unitPriceCents: variant?.priceCents ?? d.priceCents,
      notesOriginal: noteTexts[i + 1] || null,
      notesTranslated: translated[i + 1] || null,
      stationId: ent.stations ? d.section.stationId : null,
      position: i,
    };
  });

  const last = await prisma.order.findFirst({ where: { restaurantId: table.restaurantId }, orderBy: { number: "desc" }, select: { number: true } });
  const order = await prisma.order.create({
    data: {
      restaurantId: table.restaurantId,
      tableId: table.id,
      number: (last?.number ?? 0) + 1,
      customerLang: lang,
      kitchenLang,
      notesOriginal: noteTexts[0] || null,
      notesTranslated: translated[0] || null,
      guestToken: newGuestToken(),
      totalCents: orderItems.reduce((n, i) => n + i.qty * i.unitPriceCents, 0),
      currency: table.restaurant.currency,
      items: { create: orderItems },
    },
    select: { id: true, guestToken: true, status: true },
  });

  if (ent.language_report) {
    await bumpStats(
      valid.map((l) => ({
        restaurantId: table.restaurantId,
        menuId: byId.get(l.itemId)!.section.menu.id,
        lang,
        itemId: l.itemId,
        orders: l.qty,
      }))
    );
  }
  return NextResponse.json(order);
}
