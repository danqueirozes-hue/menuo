import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedMenu } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getMenuSteps } from "@/lib/menu-steps";
import { MenuStepsBar } from "@/components/dashboard/MenuSteps";
import { TranslateStep } from "@/components/dashboard/TranslateStep";

/** Onboarding step 3: translate the menu into 20 languages (before payment). */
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
  const steps = await getMenuSteps(menu);
  const started =
    steps.pendingTranslations > 0 &&
    (await prisma.itemTranslation.count({ where: { menuItem: { section: { menuId } } } })) > 0;

  return (
    <div className="max-w-2xl">
      {!menu.isPublished && <MenuStepsBar dict={dict.onboarding} done={steps.done} hrefs={steps.hrefs} active="translate" />}
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 text-ink-soft">{t.intro.replace("{name}", menu.name)}</p>
      <div className="mt-8">
        {steps.itemCount === 0 ? (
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
