import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireOwnedRestaurant } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getOpsContent } from "@/lib/dashboard-ops-content";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";
import { LANGUAGES } from "@/lib/languages";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { StaffCallsBoard } from "@/components/dashboard/StaffCallsBoard";

export default async function StaffCallsPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const sourceLanguage = restaurant.menus[0]?.defaultLanguage;
  const dict = getDashboardContent(sourceLanguage);
  const t = getOpsContent(sourceLanguage).calls;
  const plan = await planForUser(session.user.id);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
      <div className="mt-8">
        {plan.entitlements.call_staff ? (
          <StaffCallsBoard
            restaurantId={restaurantId}
            languages={Object.fromEntries(LANGUAGES.map((l) => [l.code, `${l.flag} ${l.nativeName}`]))}
            dict={t}
          />
        ) : (
          <div className="max-w-2xl">
            <PlanLock title={dict.plan.lockedTitle.replace("{plan}", await minimumPlanName("call_staff"))} cta={dict.plan.upgrade} href={UPGRADE_HREF} />
          </div>
        )}
      </div>
    </div>
  );
}
