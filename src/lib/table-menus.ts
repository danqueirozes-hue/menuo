import { prisma } from "@/lib/prisma";
import { isMenuWithinPlan, planForUser } from "@/lib/entitlements";

/** Menus guests can open from a table QR: published and within the plan. */
export async function publishedMenusForTable(restaurantId: string) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { name: true, logoUrl: true, ownerId: true, menus: { where: { isPublished: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!restaurant) return [];
  const ent = (await planForUser(restaurant.ownerId)).entitlements;
  const visible = [];
  for (const m of restaurant.menus) if (await isMenuWithinPlan(m, restaurant.ownerId, ent)) visible.push(m);
  return visible.map((m) => ({ slug: m.slug, name: m.name, restaurantName: restaurant.name, logoUrl: restaurant.logoUrl }));
}
