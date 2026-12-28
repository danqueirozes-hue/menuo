import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnedRestaurant } from "@/lib/session";
import { getDashboardContent } from "@/lib/dashboard-content";
import { LANGUAGES, isValidLanguage } from "@/lib/languages";
import { TranslationsEditor } from "@/components/dashboard/TranslationsEditor";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { FreeTranslationNotice } from "@/components/dashboard/FreeTranslationNotice";
import { minimumPlanName, planForUser, UPGRADE_HREF } from "@/lib/entitlements";

export default async function TranslationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string; menuId: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { restaurantId, menuId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!(await requireOwnedRestaurant(restaurantId, session.user.id))) notFound();

  const menu = await prisma.menu.findUnique({ where: { id: menuId }, select: { restaurantId: true, defaultLanguage: true } });
  if (!menu || menu.restaurantId !== restaurantId) notFound();

  const { lang: requested } = await searchParams;
  const targets = LANGUAGES.filter((l) => l.code !== menu.defaultLanguage).map((l) => l.code);
  const lang = requested && isValidLanguage(requested) && targets.includes(requested) ? requested : targets[0];

  const full = await prisma.menu.findUniqueOrThrow({
    where: { id: menuId },
    select: {
      id: true,
      keepOriginalNames: true,
      sections: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          name: true,
          translations: { where: { language: lang }, select: { name: true, source: true, outdated: true } },
          items: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              name: true,
              description: true,
              translations: { where: { language: lang }, select: { name: true, description: true, source: true, outdated: true } },
            },
          },
        },
      },
    },
  });

  const dashboard = getDashboardContent(menu.defaultLanguage);
  const dict = dashboard.translations;
  const plan = await planForUser(session.user.id);
  const lockedPlan = plan.entitlements.translation_edit ? null : await minimumPlanName("translation_edit");
  const languages = dashboard.newMenu.languageOptions.filter((o) => targets.includes(o.code));

  return (
    <div className="max-w-4xl">
      <Link
        href={`/dashboard/r/${restaurantId}/menus/${menuId}`}
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-amber"
      >
        <ArrowLeft size={15} /> {dict.back}
      </Link>
      <h1 className="font-display mt-4 text-3xl text-ink">{dict.title}</h1>
      <p className="mt-2 text-ink-soft">{dict.intro}</p>
      {plan.entitlements.glossary && (
        <Link
          href={`/dashboard/r/${restaurantId}/glossary`}
          prefetch={false}
          className="mt-2 inline-block text-sm font-medium text-amber hover:underline"
        >
          {dict.glossaryLink} →
        </Link>
      )}
      {!lockedPlan && !plan.entitlements.publish_translations && (
        <FreeTranslationNotice
          text={dashboard.plan.freeNotTranslated.replace(
            "{language}",
            dashboard.newMenu.languageOptions.find((l) => l.code === menu.defaultLanguage)?.label ?? menu.defaultLanguage
          )}
          cta={dashboard.plan.upgrade}
          href={UPGRADE_HREF}
        />
      )}
      {lockedPlan ? (
        <div className="mt-8 max-w-xl">
          <PlanLock
            title={dashboard.plan.lockedTitle.replace("{plan}", lockedPlan)}
            body={dashboard.plan.translationLocked}
            cta={dashboard.plan.upgrade}
            href={UPGRADE_HREF}
          />
        </div>
      ) : (
      <TranslationsEditor
        key={lang}
        menuId={full.id}
        lang={lang}
        languages={languages}
        keepOriginalNames={full.keepOriginalNames}
        sections={full.sections.map((s) => ({
          id: s.id,
          name: s.name,
          translated: s.translations[0]?.name ?? "",
          manual: s.translations[0]?.source === "manual",
          outdated: s.translations[0]?.outdated ?? false,
          items: s.items.map((i) => ({
            id: i.id,
            name: i.name,
            description: i.description ?? "",
            tName: i.translations[0]?.name ?? "",
            tDescription: i.translations[0]?.description ?? "",
            manual: i.translations[0]?.source === "manual",
            outdated: i.translations[0]?.outdated ?? false,
          })),
        }))}
        dict={dict}
      />
      )}
    </div>
  );
}
