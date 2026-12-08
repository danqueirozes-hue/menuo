import { prisma } from "@/lib/prisma";
import { countPendingTranslations } from "@/lib/translation-progress";
import type { OnboardingStep } from "@/lib/dashboard-content";

/** The 5 onboarding steps, in order, until the menu is published:
 * 1 upload (PDF/photo import) · 2 review + dish photos · 3 translate into 20
 * languages · 4 temporary preview · 5 publish (payment happens here).
 * Steps never block each other; "done" only drives the checklist. */
export const STEP_ORDER: OnboardingStep[] = ["import", "review", "translate", "preview", "publish"];

/** What the steps need from a menu (the builder's and requireOwnedMenu's shapes both fit). */
export type StepsMenu = {
  id: string;
  restaurantId: string;
  isPublished: boolean;
  previewedAt: Date | null;
  defaultLanguage: string;
  sections: {
    id: string;
    name: string;
    items: { id: string; name: string; description: string | null; variants: { id: string; label: string }[] }[];
  }[];
};

export type MenuStepsState = {
  done: Record<OnboardingStep, boolean>;
  hrefs: Record<OnboardingStep, string>;
  itemCount: number;
  pendingTranslations: number;
};

export function stepHrefs(restaurantId: string, menuId: string): Record<OnboardingStep, string> {
  const base = `/dashboard/r/${restaurantId}/menus/${menuId}`;
  return {
    import: `${base}/import`,
    review: base,
    translate: `${base}/translate`,
    preview: `${base}/preview`,
    publish: `${base}/publish`,
  };
}

export async function getMenuSteps(menu: StepsMenu): Promise<MenuStepsState> {
  const itemCount = menu.sections.reduce((n, s) => n + s.items.length, 0);
  const [photoCount, pendingTranslations] = await Promise.all([
    prisma.menuItem.count({ where: { section: { menuId: menu.id }, photoUrl: { not: null } } }),
    itemCount > 0 ? countPendingTranslations(menu) : Promise.resolve(0),
  ]);
  return {
    done: {
      import: itemCount > 0,
      review: photoCount > 0,
      translate: itemCount > 0 && pendingTranslations === 0,
      preview: menu.previewedAt != null,
      publish: menu.isPublished,
    },
    hrefs: stepHrefs(menu.restaurantId, menu.id),
    itemCount,
    pendingTranslations,
  };
}
