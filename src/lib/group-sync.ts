import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugify, withRandomSuffix } from "@/lib/slug";

/**
 * Central management (Groups plan): a master menu is copied to other
 * locations of the same owner and kept in sync.
 *
 * What the sync replaces on each copy: menu name and language, sections,
 * dishes (texts, photos, tags, allergens, variants) and every translation.
 * What it keeps: the copy's own publication state, slug and QR, the station
 * of each section, sold-out state, dishes hidden at that location
 * (localHidden), prices set at that location (localPrice) and sections or
 * dishes created only on the copy (no master id).
 */

const masterInclude = {
  sections: {
    orderBy: { position: "asc" as const },
    include: {
      translations: true,
      items: {
        orderBy: { position: "asc" as const },
        include: { translations: true, variants: { orderBy: { position: "asc" as const }, include: { translations: true } } },
      },
    },
  },
};

export type SyncResult = { restaurantId: string; menuId: string; created: boolean };

/** Copies/updates `masterMenuId` into one target restaurant. Caller checks ownership and plan. */
export async function syncMenuTo(masterMenuId: string, targetRestaurantId: string): Promise<SyncResult> {
  const master = await prisma.menu.findUniqueOrThrow({ where: { id: masterMenuId }, include: masterInclude });
  if (master.restaurantId === targetRestaurantId) throw new Error("same_restaurant");

  let copy = await prisma.menu.findFirst({ where: { masterMenuId, restaurantId: targetRestaurantId } });
  const created = !copy;
  if (!copy) {
    const target = await prisma.restaurant.findUniqueOrThrow({ where: { id: targetRestaurantId }, select: { name: true } });
    let slug = slugify(`${target.name}-${master.name}`);
    if (!slug || (await prisma.menu.findUnique({ where: { slug } }))) slug = withRandomSuffix(slug || "menu");
    copy = await prisma.menu.create({
      data: { restaurantId: targetRestaurantId, name: master.name, slug, defaultLanguage: master.defaultLanguage, masterMenuId },
    });
  }
  const copyId = copy.id;

  // Batched on purpose: at most one round trip per changed dish, and every
  // translation replaced with one delete + one createMany per kind (a
  // per-row loop could exceed the hosting timeout on a large menu).
  await prisma.$transaction(
    async (tx) => {
      await tx.menu.update({
        where: { id: copyId },
        data: { name: master.name, defaultLanguage: master.defaultLanguage, keepOriginalNames: master.keepOriginalNames, syncedAt: new Date() },
      });

      const existingSections = await tx.menuSection.findMany({
        where: { menuId: copyId },
        include: { items: { include: { variants: true } } },
      });
      const sectionByMaster = new Map(existingSections.filter((s) => s.masterSectionId).map((s) => [s.masterSectionId!, s]));
      const masterSectionIds = new Set(master.sections.map((s) => s.id));
      const masterItemIds = new Set(master.sections.flatMap((s) => s.items.map((i) => i.id)));
      // Dishes are matched across sections (a dish moved to another section
      // in the master keeps its id, price and state on the copy).
      const copyItems = existingSections.flatMap((s) => s.items);
      const itemByMaster = new Map(copyItems.filter((i) => i.masterItemId).map((i) => [i.masterItemId!, i]));

      const sectionTr: Prisma.SectionTranslationCreateManyInput[] = [];
      const itemTr: Prisma.ItemTranslationCreateManyInput[] = [];
      const variantTr: Prisma.MenuItemVariantTranslationCreateManyInput[] = [];
      const newItems: Prisma.MenuItemCreateManyInput[] = [];
      const newVariants: Prisma.MenuItemVariantCreateManyInput[] = [];
      const goneVariants: string[] = [];
      const keptSections: string[] = [];
      const keptItems: string[] = [];
      const keptVariants: string[] = [];

      for (const ms of master.sections) {
        const existing = sectionByMaster.get(ms.id);
        const sectionId = existing?.id ?? randomUUID();
        if (existing) {
          if (existing.name !== ms.name || existing.position !== ms.position) {
            await tx.menuSection.update({ where: { id: sectionId }, data: { name: ms.name, position: ms.position } });
          }
          keptSections.push(sectionId);
        } else {
          await tx.menuSection.create({ data: { id: sectionId, menuId: copyId, name: ms.name, position: ms.position, masterSectionId: ms.id } });
        }
        for (const t of ms.translations) sectionTr.push({ sectionId, language: t.language, name: t.name, source: t.source, outdated: t.outdated });

        for (const mi of ms.items) {
          const prev = itemByMaster.get(mi.id);
          const keepPrice = prev?.localPrice ?? false;
          const content = {
            sectionId,
            name: mi.name,
            description: mi.description,
            photoUrl: mi.photoUrl,
            photoAi: mi.photoAi,
            position: mi.position,
            isVegetarian: mi.isVegetarian,
            isVegan: mi.isVegan,
            isGlutenFree: mi.isGlutenFree,
            hasSeafood: mi.hasSeafood,
            isSpecialty: mi.isSpecialty,
            isNew: mi.isNew,
            allergens: mi.allergens,
            allergensConfirmed: mi.allergensConfirmed,
            hasVariants: mi.hasVariants,
          };
          const itemId = prev?.id ?? randomUUID();
          if (prev) {
            await tx.menuItem.update({ where: { id: itemId }, data: { ...content, ...(keepPrice ? {} : { priceCents: mi.priceCents }) } });
            keptItems.push(itemId);
          } else {
            newItems.push({ ...content, id: itemId, priceCents: mi.priceCents, isAvailable: mi.isAvailable, masterItemId: mi.id });
          }
          for (const t of mi.translations) {
            itemTr.push({ menuItemId: itemId, language: t.language, name: t.name, description: t.description, source: t.source, outdated: t.outdated });
          }

          // Variants: matched by master id; a local price keeps each variant's price.
          const prevVariants = prev?.variants ?? [];
          const variantByMaster = new Map(prevVariants.filter((v) => v.masterVariantId).map((v) => [v.masterVariantId!, v]));
          const masterVariantIds = new Set(mi.variants.map((v) => v.id));
          for (const v of prevVariants) if (!v.masterVariantId || !masterVariantIds.has(v.masterVariantId)) goneVariants.push(v.id);
          for (const mv of mi.variants) {
            const pv = variantByMaster.get(mv.id);
            const variantId = pv?.id ?? randomUUID();
            if (pv) {
              const price = keepPrice ? pv.priceCents : mv.priceCents;
              if (pv.label !== mv.label || pv.position !== mv.position || pv.priceCents !== price) {
                await tx.menuItemVariant.update({ where: { id: variantId }, data: { label: mv.label, position: mv.position, priceCents: price } });
              }
              keptVariants.push(variantId);
            } else {
              newVariants.push({ id: variantId, menuItemId: itemId, label: mv.label, position: mv.position, priceCents: mv.priceCents, masterVariantId: mv.id });
            }
            for (const t of mv.translations) variantTr.push({ variantId, language: t.language, label: t.label, source: t.source, outdated: t.outdated });
          }
        }
      }

      if (newItems.length) await tx.menuItem.createMany({ data: newItems });
      if (goneVariants.length) await tx.menuItemVariant.deleteMany({ where: { id: { in: goneVariants } } });
      if (newVariants.length) await tx.menuItemVariant.createMany({ data: newVariants });

      // The copy's translations become exactly the master's.
      if (keptSections.length) await tx.sectionTranslation.deleteMany({ where: { sectionId: { in: keptSections } } });
      if (keptItems.length) await tx.itemTranslation.deleteMany({ where: { menuItemId: { in: keptItems } } });
      if (keptVariants.length) await tx.menuItemVariantTranslation.deleteMany({ where: { variantId: { in: keptVariants } } });
      if (sectionTr.length) await tx.sectionTranslation.createMany({ data: sectionTr });
      if (itemTr.length) await tx.itemTranslation.createMany({ data: itemTr });
      if (variantTr.length) await tx.menuItemVariantTranslation.createMany({ data: variantTr });

      // Last, so moved dishes are already out of them: dishes and sections
      // removed from the master disappear from the copy (past orders keep
      // their snapshot via SetNull). Local-only ones (no master id) stay.
      const goneItems = copyItems.filter((i) => i.masterItemId && !masterItemIds.has(i.masterItemId)).map((i) => i.id);
      if (goneItems.length) await tx.menuItem.deleteMany({ where: { id: { in: goneItems } } });
      const goneSections = existingSections.filter((s) => s.masterSectionId && !masterSectionIds.has(s.masterSectionId)).map((s) => s.id);
      if (goneSections.length) await tx.menuSection.deleteMany({ where: { id: { in: goneSections } } });
    },
    { timeout: 60_000, maxWait: 10_000 }
  );

  return { restaurantId: targetRestaurantId, menuId: copyId, created };
}

/** Every dish id that mirrors `masterItemId`, plus the master itself. */
export async function groupItemIds(masterItemId: string): Promise<string[]> {
  const copies = await prisma.menuItem.findMany({ where: { masterItemId }, select: { id: true } });
  return [masterItemId, ...copies.map((c) => c.id)];
}

/** Rounds to the nearest 10 cents (prices after a % change). */
export function roundPrice(cents: number): number {
  return Math.max(0, Math.round(cents / 10) * 10);
}
