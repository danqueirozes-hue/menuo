import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireOwnedRestaurant, requireOwnedMenu, getSubscription, getEffectiveLimits } from "@/lib/session";
import { getMenuSteps } from "@/lib/menu-steps";
import { MenuStepsCard } from "@/components/dashboard/MenuSteps";
import { NewMenuForm } from "@/components/dashboard/NewMenuForm";
import { DuplicateMenuButton } from "@/components/dashboard/DuplicateMenuButton";
import { DeleteMenuButton } from "@/components/dashboard/DeleteMenuButton";
import { MenuNameCell } from "@/components/dashboard/MenuNameCell";
import { getDashboardContent } from "@/lib/dashboard-content";
import { Lock } from "lucide-react";
import { getPlan } from "@/lib/plans";
import { getUsage, isMenuWithinPlan, isPaidActive, planForSubscription, UPGRADE_HREF } from "@/lib/entitlements";
import { MENU_IMPORT_USAGE_KEY } from "@/lib/menu-import";

export default async function MenusListPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const subscription = await getSubscription(session.user.id);
  const limits = await getEffectiveLimits(subscription);
  const canAddMenu = restaurant.menus.length < limits.maxMenusPerEstablishment;
  const dict = getDashboardContent(restaurant.menus[0]?.defaultLanguage);
  const t = dict.menus;
  const max = limits.maxMenusPerEstablishment;
  const [plan, importsUsed] = await Promise.all([
    planForSubscription(subscription),
    getUsage(session.user.id, MENU_IMPORT_USAGE_KEY),
  ]);
  const visible = await Promise.all(
    restaurant.menus.map((m) => isMenuWithinPlan({ id: m.id, restaurantId }, session.user.id, plan.entitlements))
  );
  const hiddenIds = new Set(restaurant.menus.filter((_, i) => !visible[i]).map((m) => m.id));
  const importsMax = plan.entitlements.imports_per_month;

  // The 5 steps: only until this establishment has a live menu.
  const firstMenu = restaurant.menus[0];
  const showGuide = firstMenu && !restaurant.menus.some((m) => m.isPublished);
  const guideMenu = showGuide ? await requireOwnedMenu(firstMenu.id, session.user.id) : null;
  const steps = guideMenu ? await getMenuSteps(guideMenu) : null;

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">{t.title.replace("{name}", restaurant.name)}</h1>
      <p className="mt-2 text-ink-soft">
        {(max === 1 ? t.usedOne : t.usedOther)
          .replace("{used}", String(restaurant.menus.length))
          .replace("{max}", Number.isFinite(max) ? String(max) : "∞")}
      </p>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
        <span>{dict.plan.current.replace("{plan}", subscription && isPaidActive(subscription) ? (getPlan(subscription.plan)?.name ?? plan.name) : dict.nav.noPlan)}</span>
        {importsMax !== null && (
          <span>
            · {dict.plan.usageImports.replace("{used}", String(Math.min(importsUsed, importsMax))).replace("{max}", String(importsMax))}
          </span>
        )}
        {plan.code === "free" && (
          <Link href={UPGRADE_HREF} prefetch={false} className="font-semibold text-amber hover:underline">
            {dict.plan.upgrade}
          </Link>
        )}
      </p>

      {steps && (
        <div className="mt-8">
          <MenuStepsCard dict={dict.onboarding} done={steps.done} hrefs={steps.hrefs} />
        </div>
      )}

      <div className="mt-8 grid gap-4">
        {restaurant.menus.map((menu) => (
          <div
            key={menu.id}
            className="flex items-center justify-between rounded-xl border border-border bg-panel p-5 hover:border-amber"
          >
            <div className="min-w-0">
              <MenuNameCell restaurantId={restaurantId} menuId={menu.id} name={menu.name} slug={menu.slug} dict={t} />
              {hiddenIds.has(menu.id) && (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-soft">
                  <Lock size={12} /> {dict.plan.hiddenByPlan}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <DuplicateMenuButton menuId={menu.id} restaurantId={restaurantId} disabled={!canAddMenu} dict={t} />
              <DeleteMenuButton menuId={menu.id} menuName={menu.name} dict={t} />
              <Link
                href={`/dashboard/r/${restaurantId}/menus/${menu.id}/publish`}
                className={`rounded-full px-3 py-1 text-xs hover:underline ${
                  menu.isPublished ? "bg-green/15 text-green" : "bg-amber-soft/40 text-ink-soft"
                }`}
              >
                {menu.isPublished ? t.live : t.draft} · {t.publish}
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        {canAddMenu ? (
          <NewMenuForm restaurantId={restaurantId} dict={dict.newMenu} />
        ) : steps ? null : (
          // Hidden during the 5 steps: an upsell there only distracts.
          <div className="rounded-xl border border-dashed border-border p-6 text-sm text-ink-soft">
            {t.limitReached}{" "}
            <Link href="/dashboard/billing" className="text-amber hover:underline">
              {t.upgradeMenus}
            </Link>
            .
          </div>
        )}
      </div>
    </div>
  );
}
