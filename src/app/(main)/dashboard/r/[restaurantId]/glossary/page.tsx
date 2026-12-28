import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedRestaurant } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getOpsContent } from "@/lib/dashboard-ops-content";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";
import { serializeTerm } from "@/lib/glossary-api";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { GlossaryEditor } from "@/components/dashboard/GlossaryEditor";

export default async function GlossaryPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const restaurant = await requireOwnedRestaurant(restaurantId, userId);
  if (!restaurant) notFound();

  const sourceLanguage = restaurant.menus[0]?.defaultLanguage;
  const dict = getDashboardContent(sourceLanguage);
  const t = getOpsContent(sourceLanguage).glossary;
  const plan = await planForUser(userId);

  const header = (
    <>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
    </>
  );

  if (!plan.entitlements.glossary) {
    return (
      <div>
        {header}
        <div className="mt-8 max-w-2xl">
          <PlanLock
            title={dict.plan.lockedTitle.replace("{plan}", await minimumPlanName("glossary"))}
            cta={dict.plan.upgrade}
            href={UPGRADE_HREF}
          />
        </div>
      </div>
    );
  }

  const terms = await prisma.glossaryTerm.findMany({
    where: { ownerId: userId, OR: [{ restaurantId }, { restaurantId: null }] },
    orderBy: { term: "asc" },
  });
  const languages = dict.newMenu.languageOptions.filter((l) => l.code !== sourceLanguage);

  return (
    <div>
      {header}
      <div className="mt-8 max-w-2xl">
        <GlossaryEditor
          restaurantId={restaurantId}
          initial={terms.map(serializeTerm)}
          languages={languages}
          canShare={plan.entitlements.central_mgmt}
          dict={t}
        />
      </div>
    </div>
  );
}
