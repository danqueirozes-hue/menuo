import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireOwnedRestaurant } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getOps2Content } from "@/lib/dashboard-ops2-content";
import { minimumPlanName, planForUser, UPGRADE_HREF, type FeatureKey } from "@/lib/entitlements";
import { LANGUAGES } from "@/lib/languages";

/** Common setup of the E5–E8 dashboard pages. */
export async function opsPage(restaurantId: string) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();
  const sourceLanguage = restaurant.menus[0]?.defaultLanguage;
  const plan = await planForUser(session.user.id);
  return {
    userId: session.user.id,
    restaurant,
    plan,
    ent: plan.entitlements,
    dict: getDashboardContent(sourceLanguage),
    ops: getOps2Content(sourceLanguage),
    languages: Object.fromEntries(LANGUAGES.map((l) => [l.code, `${l.flag} ${l.nativeName}`])) as Record<string, string>,
    lock: async (feature: FeatureKey) => ({
      title: getDashboardContent(sourceLanguage).plan.lockedTitle.replace("{plan}", await minimumPlanName(feature)),
      cta: getDashboardContent(sourceLanguage).plan.upgrade,
      href: UPGRADE_HREF,
    }),
  };
}
