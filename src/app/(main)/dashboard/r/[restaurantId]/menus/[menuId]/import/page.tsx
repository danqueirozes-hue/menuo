import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedRestaurant, requireOwnedMenu } from "@/lib/session";
import { getUsage, planForUser } from "@/lib/entitlements";
import { MenuStepsHeader } from "@/components/dashboard/MenuSteps";
import { isNetlifyRuntime } from "@/lib/runtime";
import { allergenLabels } from "@/lib/allergens";
import { getDashboardContent } from "@/lib/dashboard-content";
import { MENU_IMPORT_MAX_FILES, MENU_IMPORT_MAX_PDF_BYTES, MENU_IMPORT_USAGE_KEY } from "@/lib/menu-import";
import { MenuImporter } from "@/components/dashboard/MenuImporter";

export default async function MenuImportPage({
  params,
}: {
  params: Promise<{ restaurantId: string; menuId: string }>;
}) {
  const { restaurantId, menuId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [restaurant, user, plan, used] = await Promise.all([
    requireOwnedRestaurant(restaurantId, session.user.id),
    prisma.user.findUnique({ where: { id: session.user.id }, select: { isAdmin: true } }),
    planForUser(session.user.id),
    getUsage(session.user.id, MENU_IMPORT_USAGE_KEY),
  ]);
  const menu = restaurant?.menus.find((m) => m.id === menuId);
  if (!restaurant || !menu || !user) notFound();

  const dashboardText = getDashboardContent(menu.defaultLanguage);
  const t = dashboardText.menuImport;
  const stepsMenu = await requireOwnedMenu(menuId, session.user.id);
  const builderHref = `/dashboard/r/${restaurantId}/menus/${menuId}`;
  const ent = plan.entitlements;
  const monthly = ent.imports_per_month;

  return (
    <div>
      {stepsMenu && <MenuStepsHeader menu={stepsMenu} dict={dashboardText.onboarding} active="import" />}
      <Link href={builderHref} prefetch={false} className="text-sm text-ink-soft hover:text-amber">
        {t.back}
      </Link>
      <h1 className="font-display mt-4 text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
      <div className="mt-8">
        <MenuImporter
          dict={t}
          menuId={menuId}
          builderHref={builderHref}
          available={Boolean(process.env.ANTHROPIC_API_KEY) && isNetlifyRuntime()}
          remaining={user.isAdmin || monthly === null ? null : Math.max(0, monthly - used)}
          maxPhotos={user.isAdmin ? MENU_IMPORT_MAX_FILES : Math.min(MENU_IMPORT_MAX_FILES, ent.import_max_photos ?? MENU_IMPORT_MAX_FILES)}
          maxPdfBytes={user.isAdmin ? MENU_IMPORT_MAX_PDF_BYTES : Math.min(MENU_IMPORT_MAX_PDF_BYTES, (ent.import_max_pdf_mb ?? 20) * 1024 * 1024)}
          upgradeHref={plan.code === "free" ? "/dashboard/billing" : null}
          currency={restaurant.currency}
          allergenNames={allergenLabels(menu.defaultLanguage)}
          resumeJobId={menu.pendingImportJobId}
          hideAllergens={plan.market === "br"}
        />
      </div>
    </div>
  );
}
