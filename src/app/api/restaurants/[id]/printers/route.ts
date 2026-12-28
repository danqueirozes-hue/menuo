import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { planLimitBody } from "@/lib/entitlements";
import { ownerContext } from "@/lib/owner";

const schema = z.object({
  name: z.string().trim().min(1).max(40),
  brand: z.enum(["star", "epson"]),
  paperWidth: z.union([z.literal(58), z.literal(80)]),
  stationId: z.string().nullable().optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await ownerContext(id);
  if (!ctx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const count = await prisma.printer.count({ where: { restaurantId: id } });
  if (ctx.ent.printers !== null && count >= ctx.ent.printers) {
    return NextResponse.json(await planLimitBody("kds", "Printer limit reached for your plan.", ctx.plan.code), { status: 403 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { stationId, ...data } = parsed.data;
  const station = stationId && ctx.ent.stations ? await prisma.station.findFirst({ where: { id: stationId, restaurantId: id }, select: { id: true } }) : null;
  const printer = await prisma.printer.create({
    data: { ...data, restaurantId: id, stationId: station?.id ?? null, token: randomBytes(18).toString("base64url") },
  });
  return NextResponse.json({ printer });
}
