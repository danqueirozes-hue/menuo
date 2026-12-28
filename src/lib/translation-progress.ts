import { prisma } from "@/lib/prisma";
import { LANGUAGES } from "@/lib/languages";
import { translateMany } from "@/lib/translate";
import { mapWithConcurrency } from "@/lib/concurrency";
import { glossaryForRestaurant, restoreHtml, routeText } from "@/lib/glossary";

type MenuWithContent = {
  /** Needed for the glossary; without it the batch runs without one. */
  restaurantId?: string;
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

// Texts go to the providers as lists (see translateMany): one batch covers
// whole languages, and each language costs one or a few requests instead of
// one request per text. The old one-text-per-request design needed low
// concurrency plus pacing to stay under DeepL's free-tier rate limit (a 429
// cascade stalled publishing); with ~50x fewer requests that pressure is
// gone, so a batch can be much larger and still finish well inside
// Netlify's ~26s edge timeout.
// Languages translated at the same time. 3 was measured on a real menu
// (966 pairs in 47s) but tripped Azure's free-tier (F0) rate limit four
// times; DeepL took over each time, though at the cost of its quota. 2
// keeps Azure under its limit for a few extra seconds per menu.
const TRANSLATE_CONCURRENCY = 2;
// Minimum gap before every provider request, on top of concurrency.
const TRANSLATE_PACING_MS = 200;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** (entity, language) pairs per call: about three languages of an average
 * menu, i.e. a handful of provider requests. */
export const TRANSLATE_BATCH_SIZE = 120;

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

  // Language by language (not entity by entity), so a batch holds whole
  // languages and each one goes to its provider as a few list requests.
  outer: for (const lang of targetLanguages) {
    for (const section of menu.sections) {
      if (tasks.length >= limit) break outer;
      if (!doneSectionLangs.get(section.id)?.has(lang)) {
        tasks.push({ kind: "section", sectionId: section.id, text: section.name, lang });
      }

      for (const item of section.items) {
        if (tasks.length >= limit) break outer;
        if (!doneItemLangs.get(item.id)?.has(lang)) {
          tasks.push({ kind: "item", itemId: item.id, name: item.name, description: item.description ?? "", lang });
        }

        for (const variant of item.variants) {
          if (tasks.length >= limit) break outer;
          if (!doneVariantLangs.get(variant.id)?.has(lang)) {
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
 * bulk query per batch); the rest goes to the providers as one list per
 * language, and new short translations are saved to the memory. */
export async function runTranslationBatch(
  menu: MenuWithContent
): Promise<{ remaining: number; translatedInBatch: number }> {
  const tasks = await findPendingBatch(menu, TRANSLATE_BATCH_SIZE);
  const sourceLang = menu.defaultLanguage;
  const primaryText = (t: Task) => (t.kind === "section" ? t.text : t.kind === "variant" ? t.label : t.name);
  const glossary = tasks.length && menu.restaurantId ? await glossaryForRestaurant(menu.restaurantId) : [];
  // Texts with a glossary term never use (nor feed) the shared memory: their
  // translation depends on this restaurant's glossary.
  const keyFor = (text: string) => (routeText(text, sourceLang, glossary).kind === "plain" ? memoryKey(text) : null);

  const lookups = tasks.flatMap((t) => {
    const key = keyFor(primaryText(t));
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

  const byLang = new Map<string, Task[]>();
  for (const t of tasks) byLang.set(t.lang, [...(byLang.get(t.lang) ?? []), t]);

  const sections: { sectionId: string; language: string; name: string }[] = [];
  const items: { menuItemId: string; language: string; name: string; description: string }[] = [];
  const variants: { variantId: string; language: string; label: string }[] = [];

  await mapWithConcurrency([...byLang.entries()], TRANSLATE_CONCURRENCY, async ([lang, group]) => {
    // Primary text (name/label) from the memory when possible; everything
    // else goes into one list for the provider.
    // Plain texts and glossary texts (HTML with no-translate spans) go in
    // separate lists; a text that is exactly a glossary term is resolved here.
    const toSend: string[] = [];
    const toSendHtml: string[] = [];
    type Slot = { done: string } | { plain: number } | { html: number };
    const slot = (text: string): Slot => {
      const r = routeText(text, lang, glossary);
      if (r.kind === "done") return { done: r.text };
      if (r.kind === "html") return (toSendHtml.push(r.html), { html: toSendHtml.length - 1 });
      return (toSend.push(text), { plain: toSend.length - 1 });
    };
    const plan = group.map((task) => {
      const key = keyFor(primaryText(task));
      const hit = key ? memory.get(`${lang}\u0000${key}`) : undefined;
      if (hit) hitIds.add(hit.id);
      return {
        task,
        key,
        memoText: hit ? hit.text : null,
        primary: hit ? null : slot(primaryText(task)),
        description: task.kind === "item" && task.description.trim() ? slot(task.description) : null,
      };
    });

    let out: string[] = [];
    let outHtml: string[] = [];
    let provider: string | null = null;
    if (toSend.length) {
      await sleep(TRANSLATE_PACING_MS);
      const result = await translateMany(toSend, lang, sourceLang);
      // Nothing saved for this language: it stays pending and the next
      // batch retries it.
      if (!result.translated) return;
      out = result.texts;
      provider = result.provider ?? null;
    }
    if (toSendHtml.length) {
      await sleep(TRANSLATE_PACING_MS);
      const result = await translateMany(toSendHtml, lang, sourceLang, { html: true });
      if (!result.translated) return;
      outHtml = result.texts.map(restoreHtml);
    }
    const read = (s: Slot | null, fallback: string): string => {
      if (!s) return fallback;
      if ("done" in s) return s.done;
      if ("html" in s) return outHtml[s.html] || fallback;
      return out[s.plain] ?? fallback;
    };

    for (const p of plan) {
      const text = p.memoText ?? read(p.primary, primaryText(p.task));
      if (p.key && p.memoText === null) {
        learned.set(`${lang}\u0000${p.key}`, { sourceLang, targetLang: lang, sourceText: p.key, text, provider });
      }
      if (p.task.kind === "section") sections.push({ sectionId: p.task.sectionId, language: lang, name: text });
      else if (p.task.kind === "variant") variants.push({ variantId: p.task.variantId, language: lang, label: text });
      else items.push({
        menuItemId: p.task.itemId,
        language: lang,
        name: text,
        description: read(p.description, p.task.description),
      });
    }
  });

  // Pending pairs have no row yet, so bulk inserts (one query per table)
  // replace the old one-upsert-per-pair; skipDuplicates covers a concurrent
  // batch that saved the same pair first.
  await Promise.all([
    sections.length ? prisma.sectionTranslation.createMany({ data: sections, skipDuplicates: true }) : null,
    items.length ? prisma.itemTranslation.createMany({ data: items, skipDuplicates: true }) : null,
    variants.length ? prisma.menuItemVariantTranslation.createMany({ data: variants, skipDuplicates: true }) : null,
  ]);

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
