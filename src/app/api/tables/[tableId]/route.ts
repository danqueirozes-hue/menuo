import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { newQrToken } from "@/lib/tables";

const schema = z.object({
  label: z.string().trim().min(1).max(20).optional(),
  active: z.boolean().optional(),
  /** Replace the QR token: the printed code stops working. */
  regenerate: z.boolean().optional(),
  /** E6 (Hospitality): the space the table belongs to. */
  spaceId: z.string().nullable().optional(),
});

async function ownedTable(tableId: string, userId: string) {
  const table = await prisma.diningTable.findUnique({ where: { id: tableId }, include: { restaurant: { select: { ownerId: true } } } });
  return table && table.restaurant.ownerId === userId ? table : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await ownedTable(tableId, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { label, active, regenerate, spaceId } = parsed.data;
  const owned = await ownedTable(tableId, userId);
  if (spaceId && !(await prisma.space.findFirst({ where: { id: spaceId, restaurantId: owned!.restaurantId }, select: { id: true } }))) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const table = await prisma.diningTable.update({
    where: { id: tableId },
    data: { label, active, ...(spaceId !== undefined ? { spaceId } : {}), ...(regenerate ? { qrToken: newQrToken() } : {}) },
  });
  return NextResponse.json({ table });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await ownedTable(tableId, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.diningTable.delete({ where: { id: tableId } });
  return NextResponse.json({ ok: true });
}
