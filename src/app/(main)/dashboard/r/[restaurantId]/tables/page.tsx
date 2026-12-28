import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedRestaurant } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getOpsContent } from "@/lib/dashboard-ops-content";
import { getOps2Content } from "@/lib/dashboard-ops2-content";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { TablesManager } from "@/components/dashboard/TablesManager";

export default async function TablesPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const sourceLanguage = restaurant.menus[0]?.defaultLanguage;
  const dict = getDashboardContent(sourceLanguage);
  const t = getOpsContent(sourceLanguage).tables;
  const plan = await planForUser(session.user.id);

  const header = (
    <>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
    </>
  );
  if (!plan.entitlements.call_staff) {
    return (
      <div>
        {header}
        <div className="mt-8 max-w-2xl">
          <PlanLock title={dict.plan.lockedTitle.replace("{plan}", await minimumPlanName("call_staff"))} cta={dict.plan.upgrade} href={UPGRADE_HREF} />
        </div>
      </div>
    );
  }

  const tables = await prisma.diningTable.findMany({
    where: { restaurantId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, label: true, qrToken: true, active: true, spaceId: true },
  });
  const spaces = plan.entitlements.spaces
    ? await prisma.space.findMany({ where: { restaurantId }, orderBy: { position: "asc" }, select: { id: true, name: true } })
    : null;
  return (
    <div>
      {header}
      <div className="mt-8">
        <TablesManager
          restaurantId={restaurantId}
          siteUrl={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}
          initial={tables}
          hasMenu={restaurant.menus.some((m) => m.isPublished)}
          dict={t}
          initialSpaces={spaces}
          spacesDict={getOps2Content(sourceLanguage).spaces}
        />
      </div>
    </div>
  );
}
