import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { planForUser } from "@/lib/entitlements";

/** Logged-in owner of the restaurant, with their entitlements; null otherwise. */
export async function ownerContext(restaurantId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const restaurant = await prisma.restaurant.findFirst({ where: { id: restaurantId, ownerId: userId }, select: { id: true, name: true } });
  if (!restaurant) return null;
  const plan = await planForUser(userId);
  return { userId, restaurant, plan, ent: plan.entitlements };
}

/** A printer of one of the logged-in owner's restaurants. */
export async function ownedPrinter(printerId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const printer = await prisma.printer.findUnique({ where: { id: printerId }, include: { restaurant: { select: { ownerId: true, name: true } } } });
  return printer && printer.restaurant.ownerId === userId ? printer : null;
}
