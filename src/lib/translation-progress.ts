import { prisma } from "@/lib/prisma";
import { LANGUAGES } from "@/lib/languages";
import { translateText } from "@/lib/translate";
import { mapWithConcurrency } from "@/lib/concurrency";

type MenuWithContent = {
  defaultLanguage: string;
  sections: {
    id: string;
    name: string;
    items: {
      id: string;
      name: string;
      description: string | null;
      variants: { id: string; label: string }[];
    }[];
  }[];
};

// Even 5 concurrent calls turned out to sustain enough request volume to
// trip DeepL free-tier's rate limit under real usage (not just synthetic
// stress tests) — a 429 cascade that stalls progress far worse than the
// concurrency ever saved. Staying low and pacing every call (see
// TRANSLATE_PACING_MS below) trades peak speed for actually finishing.
// Raised from 2 to 3 once target languages were split between Azure and
// DeepL (see PREFERRED_PROVIDER in src/lib/translate.ts): each provider now
// sees only part of the traffic, so DeepL's share stays below what 2 used
// to send it, while texts found in the translation memory skip both the
// provider and the pacing entirely.
const TRANSLATE_CONCURRENCY = 3;
// Minimum gap before every DeepL call, on top of concurrency — this bounds
// the steady-state request rate even if DeepL's real per-second limit is
// lower than concurrency alone would respect.
const TRANSLATE_PACING_MS = 200;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Confirmed in production: under sustained DeepL throttling, a batch of 20
// at this pacing/concurrency can take 23-26s — uncomfortably close to
// Netlify's ~26-30s edge timeout. Smaller batches cost nothing extra now
// that discovery is a bulk query (see findPendingBatch below), so trade a
// few more HTTP round trips for real safety margin.
export const TRANSLATE_BATCH_SIZE = 10;

function targetLanguagesFor(menu: MenuWithContent): string[] {
  return LANGUAGES.map((l) => l.code).filter((code) => code !== menu.defaultLanguage);
}

/** Total (entity x language) pairs a fully-translated menu should have. */
function totalPairCount(menu: MenuWithContent): number {
  const langCount = targetLanguagesFor(menu).length;
  const itemCount = menu.sections.reduce((sum, s) => sum + s.items.length, 0);
  const variantCount = menu.sections.reduce(
    (sum, s) => sum + s.items.reduce((iSum, i) => iSum + i.variants.length, 0),
    0
  );
  return (menu.sections.length + itemCount + variantCount) * langCount;
}

export async function countPendingTranslations(menu: MenuWithContent): Promise<number> {
  const sectionIds = menu.sections.map((s) => s.id);
  const itemIds = menu.sections.flatMap((s) => s.items.map((i) => i.id));
  const variantIds = menu.sections.flatMap((s) => s.items.flatMap((i) => i.variants.map((v) => v.id)));

  const [doneSections, doneItems, doneVariants] = await Promise.all([
    sectionIds.length
      ? prisma.sectionTranslation.count({ where: { sectionId: { in: sectionIds } } })
      : 0,
    itemIds.length
      ? prisma.itemTranslation.count({ where: { menuItemId: { in: itemIds } } })
      : 0,
    variantIds.length
      ? prisma.menuItemVariantTranslation.count({ where: { variantId: { in: variantIds } } })
      : 0,
  ]);

  return Math.max(0, totalPairCount(menu) - doneSections - doneItems - doneVariants);
}

type Task =
  | { kind: "section"; sectionId: string; text: string; lang: string }
  | { kind: "item"; itemId: string; name: string; description: string; lang: string }
  | { kind: "variant"; variantId: string; label: string; lang: string };

/** Finds up to `limit` not-yet-translated (entity, language) pairs, in a
 * stable order, so repeated calls make steady forward progress through the
 * whole menu without ever redoing work.
 *
 * This fetches every existing translation for the menu in two bulk queries
 * up front, instead of one query per section/item. The earlier per-item
 * version re-scanned already-translated dishes from the start on every
 * single batch call — harmless for a small menu, but it meant adding 15
 * dishes to an already-translated 15-dish menu made *every* batch call pay
 * for re-checking all 30, not just the 15 that actually needed work. This
 * version's cost depends only on the menu's total size (two queries), not
 * on how many batches it takes to drain the pending work.
 */
async function findPendingBatch(menu: MenuWithContent, limit: number): Promise<Task[]> {
  const targetLanguages = targetLanguagesFor(menu);
  const sectionIds = menu.sections.map((s) => s.id);
  const itemIds = menu.sections.flatMap((s) => s.items.map((i) => i.id));
  const variantIds = menu.sections.flatMap((s) => s.items.flatMap((i) => i.variants.map((v) => v.id)));

  const [sectionTranslations, itemTranslations, variantTranslations] = await Promise.all([
    sectionIds.length
      ? prisma.sectionTranslation.findMany({
          where: { sectionId: { in: sectionIds } },
          select: { sectionId: true, language: true },
        })
      : [],
    itemIds.length
      ? prisma.itemTranslation.findMany({
          where: { menuItemId: { in: itemIds } },
          select: { menuItemId: true, language: true },
        })
      : [],
    variantIds.length
      ? prisma.menuItemVariantTranslation.findMany({
          where: { variantId: { in: variantIds } },
          select: { variantId: true, language: true },
        })
      : [],
  ]);

  const doneSectionLangs = new Map<string, Set<string>>();
  for (const t of sectionTranslations) {
    if (!doneSectionLangs.has(t.sectionId)) doneSectionLangs.set(t.sectionId, new Set());
    doneSectionLangs.get(t.sectionId)!.add(t.language);
  }
  const doneItemLangs = new Map<string, Set<string>>();
  for (const t of itemTranslations) {
    if (!doneItemLangs.has(t.menuItemId)) doneItemLangs.set(t.menuItemId, new Set());
    doneItemLangs.get(t.menuItemId)!.add(t.language);
  }
  const doneVariantLangs = new Map<string, Set<string>>();
  for (const t of variantTranslations) {
    if (!doneVariantLangs.has(t.variantId)) doneVariantLangs.set(t.variantId, new Set());
    doneVariantLangs.get(t.variantId)!.add(t.language);
  }

  const tasks: Task[] = [];

  outer: for (const section of menu.sections) {
    const done = doneSectionLangs.get(section.id) ?? new Set();
    for (const lang of targetLanguages) {
      if (tasks.length >= limit) break outer;
      if (!done.has(lang)) tasks.push({ kind: "section", sectionId: section.id, text: section.name, lang });
    }

    for (const item of section.items) {
      const doneI = doneItemLangs.get(item.id) ?? new Set();
      for (const lang of targetLanguages) {
        if (tasks.length >= limit) break outer;
        if (!doneI.has(lang)) {
          tasks.push({
            kind: "item",
            itemId: item.id,
            name: item.name,
            description: item.description ?? "",
            lang,
          });
        }
      }

      for (const variant of item.variants) {
        const doneV = doneVariantLangs.get(variant.id) ?? new Set();
        for (const lang of targetLanguages) {
          if (tasks.length >= limit) break outer;
          if (!doneV.has(lang)) {
            tasks.push({ kind: "variant", variantId: variant.id, label: variant.label, lang });
          }
        }
      }
    }
  }

  return tasks;
}

/** Texts eligible for the shared translation memory: short labels (section
 * names, dish names, variant labels) that repeat across restaurants. Long
 * texts and descriptions always go to a provider. */
const MEMORY_MAX_LENGTH = 120;

function memoryKey(text: string): string | null {
  const key = text.trim().replace(/\s+/g, " ");
  return key && key.length <= MEMORY_MAX_LENGTH ? key : null;
}

/** Translates one bounded batch of pending work for a menu. Safe to call
 * repeatedly until `remaining` hits 0 — already-translated pairs are
 * skipped, so re-running a batch (e.g. after a retry) never redoes work.
 *
 * Short texts are looked up first in the shared translation memory (one
 * bulk query per batch); only misses go to the external providers, and
 * their results are saved to the memory for the next menu. */
export async function runTranslationBatch(
  menu: MenuWithContent
): Promise<{ remaining: number; translatedInBatch: number }> {
  const tasks = await findPendingBatch(menu, TRANSLATE_BATCH_SIZE);
  const sourceLang = menu.defaultLanguage;

  const lookups = tasks.flatMap((t) => {
    const text = t.kind === "section" ? t.text : t.kind === "variant" ? t.label : t.name;
    const key = memoryKey(text);
    return key ? [{ key, lang: t.lang }] : [];
  });
  const memoryRows = lookups.length
    ? await prisma.translationMemory.findMany({
        where: {
          sourceLang,
          sourceText: { in: [...new Set(lookups.map((l) => l.key))] },
          targetLang: { in: [...new Set(lookups.map((l) => l.lang))] },
        },
        select: { id: true, sourceText: true, targetLang: true, text: true },
      })
    : [];
  const memory = new Map(memoryRows.map((r) => [`${r.targetLang}\u0000${r.sourceText}`, r]));
  const hitIds = new Set<string>();
  const learned = new Map<string, { sourceLang: string; targetLang: string; sourceText: string; text: string; provider: string | null }>();

  async function translate(text: string, lang: string, useMemory: boolean) {
    const key = useMemory ? memoryKey(text) : null;
    if (key) {
      const hit = memory.get(`${lang}\u0000${key}`);
      if (hit) {
        hitIds.add(hit.id);
        return { text: hit.text, translated: true };
      }
    }
    await sleep(TRANSLATE_PACING_MS);
    const result = await translateText(text, lang, sourceLang);
    if (key && result.translated) {
      learned.set(`${lang}\u0000${key}`, { sourceLang, targetLang: lang, sourceText: key, text: result.text, provider: result.provider ?? null });
    }
    return result;
  }

  await mapWithConcurrency(tasks, TRANSLATE_CONCURRENCY, async (task) => {
    if (task.kind === "section") {
      const result = await translate(task.text, task.lang, true);
      if (!result.translated) return;
      await prisma.sectionTranslation.upsert({
        where: { sectionId_language: { sectionId: task.sectionId, language: task.lang } },
        create: { sectionId: task.sectionId, language: task.lang, name: result.text },
        update: { name: result.text },
      });
    } else if (task.kind === "variant") {
      const result = await translate(task.label, task.lang, true);
      if (!result.translated) return;
      await prisma.menuItemVariantTranslation.upsert({
        where: { variantId_language: { variantId: task.variantId, language: task.lang } },
        create: { variantId: task.variantId, language: task.lang, label: result.text },
        update: { label: result.text },
      });
    } else {
      // Sequential, not Promise.all — keeps actual simultaneous provider
      // requests equal to TRANSLATE_CONCURRENCY instead of silently
      // doubling it for every item task.
      const name = await translate(task.name, task.lang, true);
      const description = await translate(task.description, task.lang, false);
      if (!name.translated) return;
      await prisma.itemTranslation.upsert({
        where: { menuItemId_language: { menuItemId: task.itemId, language: task.lang } },
        create: {
          menuItemId: task.itemId,
          language: task.lang,
          name: name.text,
          description: description.text,
        },
        update: { name: name.text, description: description.text },
      });
    }
  });

  // Memory bookkeeping never blocks or fails the translation itself.
  await Promise.all([
    learned.size
      ? prisma.translationMemory.createMany({ data: [...learned.values()], skipDuplicates: true }).catch((err) => {
          console.error("[translate] memory save failed:", err);
        })
      : null,
    hitIds.size
      ? prisma.translationMemory
          .updateMany({ where: { id: { in: [...hitIds] } }, data: { hits: { increment: 1 } } })
          .catch(() => {})
      : null,
  ]);

  const remaining = await countPendingTranslations(menu);
  return { remaining, translatedInBatch: tasks.length };
}
