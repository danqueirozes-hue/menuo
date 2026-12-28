import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { planLimitBody } from "@/lib/entitlements";
import { ownerContext } from "@/lib/owner";

const schema = z.object({ name: z.string().trim().min(1).max(40), type: z.enum(["kitchen", "bar", "other"]).default("kitchen") });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await ownerContext(id);
  if (!ctx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!ctx.ent.stations) return NextResponse.json(await planLimitBody("stations", "Stations aren't included in your plan.", ctx.plan.code), { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  if ((await prisma.station.count({ where: { restaurantId: id } })) >= 20) return NextResponse.json({ error: "too_many" }, { status: 400 });
  const station = await prisma.station.create({ data: { ...parsed.data, restaurantId: id } });
  return NextResponse.json({ station });
}
