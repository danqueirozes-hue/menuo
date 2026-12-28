import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { planForUser, planLimitBody } from "@/lib/entitlements";

/** Logged-in owner with central management (Groups); otherwise an error response. */
export async function groupContext(): Promise<
  { ok: true; userId: string; restaurantIds: Set<string> } | { ok: false; response: NextResponse }
> {
  const userId = await getCurrentUserId();
  if (!userId) return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const plan = await planForUser(userId);
  if (!plan.entitlements.central_mgmt) {
    return { ok: false, response: NextResponse.json(await planLimitBody("central_mgmt", "Central management is part of the Groups plan.", plan.code), { status: 403 }) };
  }
  const rows = await prisma.restaurant.findMany({ where: { ownerId: userId }, select: { id: true } });
  return { ok: true, userId, restaurantIds: new Set(rows.map((r) => r.id)) };
}
