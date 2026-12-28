import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ownedPrinter } from "@/lib/owner";

const schema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  paperWidth: z.union([z.literal(58), z.literal(80)]).optional(),
  stationId: z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ printerId: string }> }) {
  const { printerId } = await params;
  const printer = await ownedPrinter(printerId);
  if (!printer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { stationId, ...data } = parsed.data;
  if (stationId && !(await prisma.station.findFirst({ where: { id: stationId, restaurantId: printer.restaurantId } }))) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const updated = await prisma.printer.update({ where: { id: printerId }, data: { ...data, ...(stationId !== undefined ? { stationId } : {}) } });
  return NextResponse.json({ printer: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ printerId: string }> }) {
  const { printerId } = await params;
  if (!(await ownedPrinter(printerId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.printer.delete({ where: { id: printerId } });
  return NextResponse.json({ ok: true });
}
