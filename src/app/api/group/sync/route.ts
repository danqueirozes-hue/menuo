import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { groupContext } from "@/lib/group-context";
import { syncMenuTo, type SyncResult } from "@/lib/group-sync";
import { planForUser } from "@/lib/entitlements";

const schema = z.object({ masterMenuId: z.string().min(1), restaurantIds: z.array(z.string().min(1)).min(1).max(100) });

/** Copies a master menu to the chosen locations, or updates their copies. */
export async function POST(req: Request) {
  const ctx = await groupContext();
  if (!ctx.ok) return ctx.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { masterMenuId, restaurantIds } = parsed.data;

  const master = await prisma.menu.findUnique({ where: { id: masterMenuId }, select: { restaurantId: true, masterMenuId: true } });
  if (!master || !ctx.restaurantIds.has(master.restaurantId)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // A copy can't be the master of other copies: one source of truth per group menu.
  if (master.masterMenuId) return NextResponse.json({ error: "is_copy" }, { status: 400 });

  const targets = [...new Set(restaurantIds)].filter((id) => id !== master.restaurantId);
  if (targets.some((id) => !ctx.restaurantIds.has(id))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const maxMenus = (await planForUser(ctx.userId)).entitlements.max_menus;
  const results: SyncResult[] = [];
  const skipped: string[] = [];
  for (const restaurantId of targets) {
    const hasCopy = await prisma.menu.count({ where: { masterMenuId, restaurantId } });
    if (!hasCopy && maxMenus !== null && (await prisma.menu.count({ where: { restaurantId } })) >= maxMenus) {
      skipped.push(restaurantId);
      continue;
    }
    results.push(await syncMenuTo(masterMenuId, restaurantId));
  }
  return NextResponse.json({ results, skipped });
}
