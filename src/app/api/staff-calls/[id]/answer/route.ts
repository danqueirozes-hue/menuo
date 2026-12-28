import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

/** Staff marks a call answered; the guest sees the confirmation. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const call = await prisma.staffCall.findUnique({ where: { id }, select: { restaurantId: true } });
  const owned = call ? await prisma.restaurant.findFirst({ where: { id: call.restaurantId, ownerId: userId }, select: { id: true } }) : null;
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.staffCall.updateMany({ where: { id, status: "open" }, data: { status: "answered", answeredAt: new Date() } });
  return NextResponse.json({ ok: true });
}
