import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, requireOwnedRestaurant } from "@/lib/session";
import { planForUser, planLimitBody } from "@/lib/entitlements";
import { newQrToken } from "@/lib/tables";

const MAX_TABLES = 300;
const schema = z.object({
  count: z.number().int().min(1).max(100).default(1),
  /** Optional explicit label for a single table; otherwise numbered. */
  label: z.string().trim().min(1).max(20).optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await requireOwnedRestaurant(id, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const tables = await prisma.diningTable.findMany({ where: { restaurantId: id }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  return NextResponse.json({ tables });
}

/** Adds tables, numbered after the highest numeric label. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await requireOwnedRestaurant(id, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.call_staff) {
    return NextResponse.json(await planLimitBody("call_staff", "Table QR codes aren't included in your plan.", plan.code), { status: 403 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const existing = await prisma.diningTable.findMany({ where: { restaurantId: id }, select: { label: true, position: true } });
  const count = parsed.data.label ? 1 : parsed.data.count;
  if (existing.length + count > MAX_TABLES) return NextResponse.json({ error: "too_many_tables" }, { status: 400 });

  const highest = existing.reduce((n, t) => Math.max(n, /^\d+$/.test(t.label) ? Number(t.label) : 0), 0);
  const lastPosition = existing.reduce((n, t) => Math.max(n, t.position), 0);
  await prisma.diningTable.createMany({
    data: Array.from({ length: count }, (_, i) => ({
      restaurantId: id,
      label: parsed.data.label ?? String(highest + i + 1),
      qrToken: newQrToken(),
      position: lastPosition + i + 1,
    })),
  });
  const tables = await prisma.diningTable.findMany({ where: { restaurantId: id }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  return NextResponse.json({ tables });
}
