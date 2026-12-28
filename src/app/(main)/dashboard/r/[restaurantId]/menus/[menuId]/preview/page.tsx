import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedMenu } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getMenuSteps } from "@/lib/menu-steps";
import { createPreviewToken } from "@/lib/preview-token";
import { MenuStepsBar } from "@/components/dashboard/MenuSteps";
import { PreviewStep } from "@/components/dashboard/PreviewStep";
import { FreeTranslationNotice } from "@/components/dashboard/FreeTranslationNotice";
import { planForUser, UPGRADE_HREF } from "@/lib/entitlements";

/** Onboarding step 4: a fresh 1-hour preview link on every visit. */
export default async function PreviewStepPage({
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
  const t = dict.previewStep;
  const hasDishes = menu.sections.some((s) => s.items.length > 0);

  let preview: { path: string; expiresAt: string } | null = null;
  if (hasDishes) {
    const { token, expiresAt } = createPreviewToken(menu.id);
    preview = { path: `/preview/${token}?lang=${menu.defaultLanguage}`, expiresAt: expiresAt.toISOString() };
    if (!menu.previewedAt) {
      await prisma.menu.update({ where: { id: menu.id }, data: { previewedAt: new Date() } });
      menu.previewedAt = new Date();
    }
  }
  const [steps, plan] = await Promise.all([getMenuSteps(menu), planForUser(session.user.id)]);

  return (
    <div>
      {!menu.isPublished && <MenuStepsBar dict={dict.onboarding} done={steps.done} hrefs={steps.hrefs} active="preview" />}
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro.replace("{name}", menu.name)}</p>
      {!plan.entitlements.publish_translations && (
        <FreeTranslationNotice
          text={dict.plan.freeNotTranslated.replace("{language}", dict.newMenu.languageOptions.find((l) => l.code === menu.defaultLanguage)?.label ?? menu.defaultLanguage)}
          cta={dict.plan.upgrade}
          href={UPGRADE_HREF}
        />
      )}
      <div className="mt-8">
        {preview ? (
          <PreviewStep previewPath={preview.path} expiresAt={preview.expiresAt} dict={t} publishHref={steps.hrefs.publish} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-6">
            <p className="text-sm text-ink-soft">{t.empty}</p>
            <Link
              href={steps.hrefs.import}
              prefetch={false}
              className="mt-4 inline-flex rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
            >
              {dict.translateStep.emptyCta}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
