import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

async function owned(spaceId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  return prisma.space.findFirst({ where: { id: spaceId, restaurant: { ownerId: userId } } });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ spaceId: string }> }) {
  const { spaceId } = await params;
  if (!(await owned(spaceId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = z.object({ name: z.string().trim().min(1).max(40) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  return NextResponse.json({ space: await prisma.space.update({ where: { id: spaceId }, data: parsed.data }) });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ spaceId: string }> }) {
  const { spaceId } = await params;
  if (!(await owned(spaceId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.space.delete({ where: { id: spaceId } });
  return NextResponse.json({ ok: true });
}
