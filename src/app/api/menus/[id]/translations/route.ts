import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, requireMenuIdOwnership } from "@/lib/session";
import { isValidLanguage } from "@/lib/languages";
import { planForUser, planLimitBody } from "@/lib/entitlements";

const text = z.string().max(2000);
const schema = z.object({
  language: z.string(),
  sections: z.array(z.object({ id: z.string(), name: text })).max(200),
  items: z.array(z.object({ id: z.string(), name: text, description: text })).max(2000),
});

/** Saves the owner's corrections for one language. An emptied field removes
 * that translation, so the next publish translates it again automatically. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await requireMenuIdOwnership(id, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.translation_edit) {
    return NextResponse.json(await planLimitBody("translation_edit", "Editing translations isn't included in your plan.", plan.code), { status: 403 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { language, sections, items } = parsed.data;

  const menu = await prisma.menu.findUnique({
    where: { id },
    select: { defaultLanguage: true, sections: { select: { id: true, items: { select: { id: true } } } } },
  });
  if (!menu || !isValidLanguage(language) || language === menu.defaultLanguage) {
    return NextResponse.json({ error: "Invalid language" }, { status: 400 });
  }
  // Only rows that really belong to this menu.
  const sectionIds = new Set(menu.sections.map((s) => s.id));
  const itemIds = new Set(menu.sections.flatMap((s) => s.items.map((i) => i.id)));

  // Only what the owner actually changed becomes "manual" (protected from
  // machine translation); untouched rows keep their source. Saving a row
  // unchanged also counts as reviewing it, so its "outdated" flag clears.
  const [currentSections, currentItems] = await Promise.all([
    prisma.sectionTranslation.findMany({ where: { sectionId: { in: [...sectionIds] }, language } }),
    prisma.itemTranslation.findMany({ where: { menuItemId: { in: [...itemIds] }, language } }),
  ]);
  const sectionNow = new Map(currentSections.map((t) => [t.sectionId, t]));
  const itemNow = new Map(currentItems.map((t) => [t.menuItemId, t]));

  await prisma.$transaction([
    ...sections
      .filter((s) => sectionIds.has(s.id))
      .flatMap((s): Prisma.PrismaPromise<unknown>[] => {
        const name = s.name.trim();
        const cur = sectionNow.get(s.id);
        if (!name) return [prisma.sectionTranslation.deleteMany({ where: { sectionId: s.id, language } })];
        if (cur && cur.name === name) {
          return cur.outdated ? [prisma.sectionTranslation.update({ where: { id: cur.id }, data: { outdated: false } })] : [];
        }
        return [
          prisma.sectionTranslation.upsert({
            where: { sectionId_language: { sectionId: s.id, language } },
            create: { sectionId: s.id, language, name, source: "manual" },
            update: { name, source: "manual", outdated: false },
          }),
        ];
      }),
    ...items
      .filter((i) => itemIds.has(i.id))
      .flatMap((i): Prisma.PrismaPromise<unknown>[] => {
        const name = i.name.trim();
        const description = i.description.trim() || null;
        const cur = itemNow.get(i.id);
        if (!name) return [prisma.itemTranslation.deleteMany({ where: { menuItemId: i.id, language } })];
        if (cur && cur.name === name && (cur.description ?? null) === description) {
          return cur.outdated ? [prisma.itemTranslation.update({ where: { id: cur.id }, data: { outdated: false } })] : [];
        }
        return [
          prisma.itemTranslation.upsert({
            where: { menuItemId_language: { menuItemId: i.id, language } },
            create: { menuItemId: i.id, language, name, description, source: "manual" },
            update: { name, description, source: "manual", outdated: false },
          }),
        ];
      }),
  ]);

  return NextResponse.json({ ok: true });
}
