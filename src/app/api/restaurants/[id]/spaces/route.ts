import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { planLimitBody } from "@/lib/entitlements";
import { ownerContext } from "@/lib/owner";

const schema = z.object({ name: z.string().trim().min(1).max(40) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await ownerContext(id);
  if (!ctx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!ctx.ent.spaces) return NextResponse.json(await planLimitBody("spaces", "Spaces aren't included in your plan.", ctx.plan.code), { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  if ((await prisma.space.count({ where: { restaurantId: id } })) >= 20) return NextResponse.json({ error: "too_many" }, { status: 400 });
  return NextResponse.json({ space: await prisma.space.create({ data: { ...parsed.data, restaurantId: id } }) });
}
