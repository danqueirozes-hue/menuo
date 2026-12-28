import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { planForUser } from "@/lib/entitlements";
import { MAX_CALLS_PER_TABLE_PER_MINUTE, SAME_CALL_WINDOW_MS } from "@/lib/tables";

const schema = z.object({
  token: z.string().min(8).max(64),
  type: z.enum(["waiter", "bill"]),
  lang: z.string().max(10),
});

/** Guest at a table: "call waiter" / "ask for the bill". Public, so it only
 * accepts an active table of a plan with call_staff, and rate-limits per
 * table: the same request once a minute, a few requests a minute in all. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { token, type, lang } = parsed.data;

  const table = await prisma.diningTable.findUnique({
    where: { qrToken: token },
    select: { id: true, active: true, restaurantId: true, restaurant: { select: { ownerId: true } } },
  });
  if (!table || !table.active) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const plan = await planForUser(table.restaurant.ownerId);
  if (!plan.entitlements.call_staff) return NextResponse.json({ error: "Not available" }, { status: 403 });

  const since = new Date(Date.now() - SAME_CALL_WINDOW_MS);
  const recent = await prisma.staffCall.findMany({
    where: { tableId: table.id, createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    select: { id: true, type: true, status: true },
  });
  const same = recent.find((c) => c.type === type);
  if (same) return NextResponse.json({ error: "too_soon", id: same.id, status: same.status }, { status: 429 });
  if (recent.length >= MAX_CALLS_PER_TABLE_PER_MINUTE) return NextResponse.json({ error: "too_many" }, { status: 429 });

  // A still-open call of the same type (older than a minute) is reused, so
  // the staff screen shows one card per table and request.
  const open = await prisma.staffCall.findFirst({ where: { tableId: table.id, type, status: "open" }, select: { id: true } });
  if (open) return NextResponse.json({ id: open.id, status: "open" });

  const call = await prisma.staffCall.create({
    data: {
      tableId: table.id,
      restaurantId: table.restaurantId,
      type,
      customerLang: isValidLanguage(lang) ? lang : "en",
    },
    select: { id: true, status: true },
  });
  return NextResponse.json(call);
}
