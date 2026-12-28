import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedMenu } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getMenuSteps } from "@/lib/menu-steps";
import { MenuStepsBar } from "@/components/dashboard/MenuSteps";
import { TranslateStep } from "@/components/dashboard/TranslateStep";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { FreeTranslationNotice } from "@/components/dashboard/FreeTranslationNotice";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";

/** Onboarding step 3: translate the menu into 22 languages (before payment). */
export default async function TranslateStepPage({
  params,
}: {
  params: Promise<{ restaurantId: string; menuId: string }>;
}) {
  const { restaurantId, menuId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const menu = await requireOwnedMenu(menuId, session.user.id);
  if (!menu || menu.restaurantId !== restaurantId) notFound();

  const dict = getDashboardContent(menu.defaultLanguage);
  const t = dict.translateStep;
  const [steps, plan] = await Promise.all([getMenuSteps(menu), planForUser(session.user.id)]);
  const lockedPlan = plan.entitlements.translation ? null : await minimumPlanName("translation");
  const notLivePlan = plan.entitlements.publish_translations ? null : await minimumPlanName("publish_translations");
  const started =
    !lockedPlan &&
    steps.pendingTranslations > 0 &&
    (await prisma.itemTranslation.count({ where: { menuItem: { section: { menuId } } } })) > 0;

  return (
    <div className="max-w-2xl">
      {!menu.isPublished && <MenuStepsBar dict={dict.onboarding} done={steps.done} hrefs={steps.hrefs} active="translate" />}
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 text-ink-soft">{t.intro.replace("{name}", menu.name)}</p>
      {notLivePlan && !lockedPlan && (
        <FreeTranslationNotice
          text={dict.plan.freeNotTranslated.replace("{language}", dict.newMenu.languageOptions.find((l) => l.code === menu.defaultLanguage)?.label ?? menu.defaultLanguage)}
          cta={dict.plan.upgrade}
          href={UPGRADE_HREF}
        />
      )}
      <div className="mt-8">
        {lockedPlan ? (
          <PlanLock
            title={dict.plan.lockedTitle.replace("{plan}", lockedPlan)}
            body={dict.plan.translationLocked}
            cta={dict.plan.upgrade}
            href={UPGRADE_HREF}
          />
        ) : steps.itemCount === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-6">
            <p className="text-sm text-ink-soft">{t.empty}</p>
            <Link
              href={steps.hrefs.import}
              prefetch={false}
              className="mt-4 inline-flex rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
            >
              {t.emptyCta}
            </Link>
          </div>
        ) : (
          <TranslateStep
            menuId={menu.id}
            pending={steps.pendingTranslations}
            started={started}
            dict={t}
            progressLabel={dict.publish.progress}
            reviewHref={`/dashboard/r/${restaurantId}/menus/${menuId}/translations`}
            previewHref={steps.hrefs.preview}
          />
        )}
      </div>
    </div>
  );
}
