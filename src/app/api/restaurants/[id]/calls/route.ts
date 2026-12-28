import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

/** Open calls for the staff screen (polled every couple of seconds, so it
 * stays to two small queries). Calls older than 2 h are left out. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const owned = await prisma.restaurant.findFirst({ where: { id, ownerId: userId }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const calls = await prisma.staffCall.findMany({
    where: { restaurantId: id, status: "open", createdAt: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) } },
    orderBy: { createdAt: "asc" },
    take: 100,
    select: { id: true, type: true, customerLang: true, createdAt: true, table: { select: { label: true, space: { select: { name: true } } } } },
  });
  return NextResponse.json(
    { now: new Date().toISOString(), calls: calls.map((c) => ({ id: c.id, type: c.type, lang: c.customerLang, createdAt: c.createdAt, table: c.table.space ? `${c.table.label} · ${c.table.space.name}` : c.table.label })) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
