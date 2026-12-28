import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { KITCHEN_STATUSES, orderInclude, printerProblems } from "@/lib/orders";

/** Staff screens (orders, kitchen), polled every few seconds.
 * scope=staff: everything still open, incl. delivered but not yet posted
 * in the POS (last 24 h). scope=kitchen: accepted/preparing/ready, optional
 * ?station=<id>. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const owned = await prisma.restaurant.findFirst({ where: { id, ownerId: userId }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") === "kitchen" ? "kitchen" : "staff";
  const station = url.searchParams.get("station");
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const orders = await prisma.order.findMany({
    where:
      scope === "kitchen"
        ? { restaurantId: id, status: { in: KITCHEN_STATUSES }, createdAt: { gte: since }, ...(station ? { items: { some: { stationId: station } } } : {}) }
        : {
            restaurantId: id,
            createdAt: { gte: since },
            OR: [{ status: { in: ["pending", ...KITCHEN_STATUSES] } }, { status: "delivered", posPostedAt: null }],
          },
    orderBy: { createdAt: "asc" },
    take: 150,
    include: orderInclude,
  });
  const problems = scope === "kitchen" ? await printerProblems(id) : [];

  return NextResponse.json(
    {
      orders: orders.map((o) => ({
        id: o.id,
        number: o.number,
        status: o.status,
        table: o.table.label,
        space: o.table.space?.name ?? null,
        customerLang: o.customerLang,
        kitchenLang: o.kitchenLang,
        notesOriginal: o.notesOriginal,
        notesTranslated: o.notesTranslated,
        totalCents: o.totalCents,
        currency: o.currency,
        createdAt: o.createdAt,
        acceptedAt: o.acceptedAt,
        posPosted: !!o.posPostedAt,
        items: o.items
          .filter((i) => !station || i.stationId === station)
          .map((i) => ({ id: i.id, qty: i.qty, name: i.name, variantLabel: i.variantLabel, notesOriginal: i.notesOriginal, notesTranslated: i.notesTranslated, unitPriceCents: i.unitPriceCents })),
      })),
      problems,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
