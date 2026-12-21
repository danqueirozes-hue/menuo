import { prisma } from "@/lib/prisma";
import { normalizeAllergens } from "@/lib/allergens";
import type { ImportedMenu } from "@/lib/menu-import";

const cents = (price: number) => Math.max(0, Math.min(1_000_000, Math.round(price * 100)));

/** Writes a reviewed import draft into the menu: the kept sections are
 * appended after the existing ones. Imported allergens stay unconfirmed so
 * every dish is checked in the editor before guests rely on it. Clears the
 * menu's pending import. Returns the number of sections written. */
export async function applyImportedSections(menuId: string, result: ImportedMenu, keepIndexes: number[]): Promise<number> {
  const keep = new Set(keepIndexes);
  const sections = result.sections.filter((s, i) => keep.has(i) && s.items.length > 0);
  const start = await prisma.menuSection.count({ where: { menuId } });

  await prisma.$transaction([
    ...sections.map((section, s) =>
      prisma.menuSection.create({
        data: {
          menuId,
          name: section.name.trim().slice(0, 60) || "Menu",
          position: start + s,
          items: {
            create: section.items.map((item, i) => {
              // The editor allows 2–3 price options; a single "variant" is just a price.
              const variants = item.variants.slice(0, 3).filter((v) => v.label.trim());
              const hasVariants = variants.length >= 2;
              return {
                name: item.name.trim().slice(0, 120) || "—",
                description: item.description.trim().slice(0, 500),
                priceCents: hasVariants ? Math.min(...variants.map((v) => cents(v.price))) : cents(item.price),
                position: i,
                hasVariants,
                allergens: normalizeAllergens(item.allergens),
                allergensConfirmed: false,
                variants: hasVariants
                  ? {
                      create: variants.map((v, p) => ({
                        label: v.label.trim().slice(0, 30),
                        priceCents: cents(v.price),
                        position: p,
                      })),
                    }
                  : undefined,
              };
            }),
          },
        },
      })
    ),
    prisma.menu.update({ where: { id: menuId }, data: { pendingImportJobId: null, pendingImportAt: null } }),
  ]);
  return sections.length;
}

/** Forgets the menu's pending import if it is `jobId` (applied elsewhere,
 * discarded or failed). */
export async function clearPendingImport(menuId: string, jobId: string): Promise<void> {
  await prisma.menu.updateMany({ where: { id: menuId, pendingImportJobId: jobId }, data: { pendingImportJobId: null, pendingImportAt: null } });
}
