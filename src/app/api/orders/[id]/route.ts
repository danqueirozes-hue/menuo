import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { NEXT, ORDER_STATUSES, queuePrintJobs } from "@/lib/orders";

/** Guest follows their order with the token they got when sending it. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = new URL(req.url).searchParams.get("g") ?? "";
  const order = await prisma.order.findUnique({ where: { id }, select: { status: true, guestToken: true } });
  if (!order || !g || order.guestToken !== g) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ status: order.status }, { headers: { "Cache-Control": "no-store" } });
}

const schema = z.object({
  action: z.enum([...ORDER_STATUSES, "posted", "reprint"]),
  /** Staff edits before accepting: new quantities (0 removes the line). */
  items: z.array(z.object({ id: z.string(), qty: z.number().int().min(0).max(99) })).max(80).optional(),
});

/** Staff moves an order along. Works on any plan, so orders open at a
 * downgrade can still be finished. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, restaurant: { select: { ownerId: true } } } });
  if (!order || order.restaurant.ownerId !== userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { action, items } = parsed.data;
  const now = new Date();

  if (action === "posted") {
    if (order.status === "pending" || order.status === "rejected") return NextResponse.json({ error: "invalid_transition" }, { status: 409 });
    await prisma.order.update({ where: { id }, data: { posPostedAt: order.posPostedAt ? null : now } });
    return NextResponse.json({ ok: true });
  }
  if (action === "reprint") {
    if (order.status === "pending" || order.status === "rejected") return NextResponse.json({ error: "invalid_transition" }, { status: 409 });
    const queued = await queuePrintJobs(id, { reprint: true });
    return NextResponse.json({ ok: true, queued });
  }
  if (!NEXT[order.status]?.includes(action)) return NextResponse.json({ error: "invalid_transition" }, { status: 409 });

  if (action === "accepted" && items?.length) {
    const qty = new Map(items.map((i) => [i.id, i.qty]));
    const kept = order.items.filter((i) => (qty.get(i.id) ?? i.qty) > 0);
    if (!kept.length) return NextResponse.json({ error: "empty_order" }, { status: 400 });
    await prisma.$transaction([
      prisma.orderItem.deleteMany({ where: { orderId: id, id: { notIn: kept.map((i) => i.id) } } }),
      ...kept
        .filter((i) => qty.has(i.id) && qty.get(i.id) !== i.qty)
        .map((i) => prisma.orderItem.update({ where: { id: i.id }, data: { qty: qty.get(i.id)! } })),
      prisma.order.update({
        where: { id },
        data: { totalCents: kept.reduce((n, i) => n + (qty.get(i.id) ?? i.qty) * i.unitPriceCents, 0) },
      }),
    ]);
  }

  const user = action === "accepted" ? await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } }) : null;
  await prisma.order.update({
    where: { id },
    data: {
      status: action,
      ...(action === "accepted" ? { acceptedAt: now, acceptedBy: user?.name || user?.email || null } : {}),
      ...(action === "ready" ? { readyAt: now } : {}),
      ...(action === "delivered" ? { deliveredAt: now } : {}),
      ...(action === "rejected" ? { rejectedAt: now } : {}),
    },
  });
  if (action === "accepted") await queuePrintJobs(id);
  return NextResponse.json({ ok: true });
}
