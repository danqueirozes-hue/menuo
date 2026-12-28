import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

async function owned(stationId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  return prisma.station.findFirst({ where: { id: stationId, restaurant: { ownerId: userId } } });
}

const schema = z.object({ name: z.string().trim().min(1).max(40).optional(), type: z.enum(["kitchen", "bar", "other"]).optional() });

export async function PATCH(req: Request, { params }: { params: Promise<{ stationId: string }> }) {
  const { stationId } = await params;
  if (!(await owned(stationId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  return NextResponse.json({ station: await prisma.station.update({ where: { id: stationId }, data: parsed.data }) });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ stationId: string }> }) {
  const { stationId } = await params;
  if (!(await owned(stationId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.station.delete({ where: { id: stationId } });
  return NextResponse.json({ ok: true });
}
