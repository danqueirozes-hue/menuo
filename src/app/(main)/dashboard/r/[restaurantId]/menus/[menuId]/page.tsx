import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FileUp, Languages, QrCode, Sparkles } from "lucide-react";
import { getDashboardContent } from "@/lib/dashboard-content";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedRestaurant } from "@/lib/session";
import { MenuBuilder } from "@/components/dashboard/MenuBuilder";
import { MenuSettingsBar } from "@/components/dashboard/MenuSettingsBar";
import { getBuilderContent } from "@/lib/builder-content";
import { MenuStepsHeader } from "@/components/dashboard/MenuSteps";
import { aiPhotosConfigured } from "@/lib/ai-photos";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";
import { getGroupContent } from "@/lib/dashboard-group-content";

export default async function MenuBuilderPage({
  params,
}: {
  params: Promise<{ restaurantId: string; menuId: string }>;
}) {
  const { restaurantId, menuId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const menu = await prisma.menu.findUnique({
    where: { id: menuId },
    include: {
      masterMenu: { select: { name: true, restaurant: { select: { name: true } } } },
      sections: {
        orderBy: { position: "asc" },
        include: {
          items: {
            orderBy: { position: "asc" },
            include: { variants: { orderBy: { position: "asc" } } },
          },
        },
      },
    },
  });
  if (!menu || menu.restaurantId !== restaurantId) notFound();

  const dict = getBuilderContent(menu.defaultLanguage);

  const sections = menu.sections.map((s) => ({
    id: s.id,
    name: s.name,
    position: s.position,
    items: s.items.map((i) => ({
      id: i.id,
      name: i.name,
      description: i.description ?? "",
      priceCents: i.priceCents,
      hasVariants: i.hasVariants,
      variants: i.variants.map((v) => ({
        id: v.id,
        label: v.label,
        priceCents: v.priceCents,
        position: v.position,
      })),
      photoUrl: i.photoUrl,
      photoAi: i.photoAi,
      position: i.position,
      isAvailable: i.isAvailable,
      isVegetarian: i.isVegetarian,
      isVegan: i.isVegan,
      isGlutenFree: i.isGlutenFree,
      hasSeafood: i.hasSeafood,
      isSpecialty: i.isSpecialty,
      isNew: i.isNew,
      allergens: i.allergens,
      allergensConfirmed: i.allergensConfirmed,
    })),
  }));

  const dashboardText = getDashboardContent(menu.defaultLanguage);
  const plan = await planForUser(session.user.id);
  const hideAllergens = plan.market === "br";
  const lockFor = async (feature: "ai_images" | "allergens", body: string) =>
    plan.entitlements[feature] || (feature === "allergens" && hideAllergens)
      ? undefined
      : {
          title: dashboardText.plan.lockedTitle.replace("{plan}", await minimumPlanName(feature)),
          body,
          cta: dashboardText.plan.upgrade,
          href: UPGRADE_HREF,
        };
  const locks = {
    aiPhotos: await lockFor("ai_images", dashboardText.plan.aiPhotosLocked),
    allergens: await lockFor("allergens", dashboardText.plan.allergensLocked),
  };
  const importText = dashboardText.menuImport;
  const importHref = `/dashboard/r/${restaurantId}/menus/${menu.id}/import`;
  const menuIsEmpty = sections.every((s) => s.items.length === 0);

  return (
    <div>
      <MenuStepsHeader menu={menu} dict={dashboardText.onboarding} active="review" />
      {menu.masterMenu && (
        <div className="mb-6 rounded-2xl border border-amber/40 bg-amber/10 p-4 text-sm text-ink">
          {getGroupContent(menu.defaultLanguage)
            .copyBanner.text.replace("{menu}", menu.masterMenu.name)
            .replace("{location}", menu.masterMenu.restaurant.name)}{" "}
          <Link href={`/dashboard/r/${restaurantId}/group`} prefetch={false} className="font-semibold text-amber hover:underline">
            {getGroupContent(menu.defaultLanguage).copyBanner.link}
          </Link>
        </div>
      )}
      <MenuSettingsBar
        menuId={menu.id}
        name={menu.name}
        defaultLanguage={menu.defaultLanguage}
        label={dict.sourceLanguage}
        languageOptions={dict.languageOptions}
      />
      <div className="-mt-4 mb-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft">{dict.intro}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={importHref}
            prefetch={false}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-amber px-6 py-3 text-base font-medium text-navy shadow-sm transition-colors hover:bg-amber-soft"
          >
            <Sparkles size={18} />
            {importText.entry}
            <span className="rounded-full bg-navy px-2 py-0.5 text-[11px] font-semibold tracking-wide text-paper">
              {importText.badge}
            </span>
          </Link>
          {menu.isPublished && (
            <Link
              href={`/dashboard/r/${restaurantId}/menus/${menu.id}/translations`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
            >
              <Languages size={16} />
              {dashboardText.translations.link}
            </Link>
          )}
          {menu.isPublished ? (
            <Link
              href={`/dashboard/r/${restaurantId}/menus/${menu.id}/publish`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
            >
              <QrCode size={16} />
              {dict.republishCta}
            </Link>
          ) : (
            // Still onboarding: the next step after reviewing is translating.
            <Link
              href={`/dashboard/r/${restaurantId}/menus/${menu.id}/translate`}
              prefetch={false}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
            >
              <Languages size={16} />
              {dashboardText.onboarding.steps.translate.cta}
            </Link>
          )}
        </div>
      </div>

      {/* An AI import the owner started and left before applying. */}
      {menu.pendingImportJobId && (
        <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-amber bg-amber-soft/20 p-6 sm:flex-row sm:items-center">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
            <Sparkles size={26} />
          </span>
          <div className="flex-1">
            <p className="font-display text-xl text-ink">{importText.pendingTitle}</p>
            <p className="mt-1 text-sm text-ink-soft">{importText.pendingBody}</p>
          </div>
          <Link
            href={importHref}
            prefetch={false}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-base font-medium text-paper hover:bg-navy-soft"
          >
            {importText.pendingCta}
          </Link>
        </div>
      )}

      {/* While the menu is still empty, the import is the fastest way in. */}
      {menuIsEmpty && !menu.pendingImportJobId && (
        <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-amber bg-amber-soft/20 p-6 sm:flex-row sm:items-center">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
            <FileUp size={26} />
          </span>
          <div className="flex-1">
            <p className="font-display text-xl text-ink">{importText.heroTitle}</p>
            <p className="mt-1 text-sm text-ink-soft">{importText.heroBody}</p>
          </div>
          <Link
            href={importHref}
            prefetch={false}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-base font-medium text-paper hover:bg-navy-soft"
          >
            <Sparkles size={18} /> {importText.entry}
          </Link>
        </div>
      )}

      {menuIsEmpty && <h2 className="font-display mb-4 text-xl text-ink">{importText.manualTitle}</h2>}

      <MenuBuilder
        menuId={menu.id}
        initialSections={sections}
        currency={restaurant.currency}
        dict={dict}
        aiPhotosEnabled={aiPhotosConfigured()}
        locks={locks}
        hideAllergens={hideAllergens}
      />
    </div>
  );
}
