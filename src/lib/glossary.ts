import { prisma } from "@/lib/prisma";
import { planForUser } from "@/lib/entitlements";

/** E3 glossary: terms that are never translated ("keep", e.g. "bacalhau à
 * Brás") or always translated the same way ("fixed", one text per
 * language). Applied by the machine translation in translation-progress.ts:
 * a text that is exactly a term skips the provider; a text that contains
 * terms goes to the provider as HTML with those terms wrapped in a
 * no-translate span, which Azure, DeepL and Google all leave untouched. */

export type GlossaryMode = "keep" | "fixed";
export type GlossaryEntry = { term: string; mode: GlossaryMode; translations: Record<string, string> };

export function parseTranslations(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(value)) if (typeof v === "string" && v.trim()) out[k] = v.trim();
  return out;
}

/** Terms that apply to a restaurant's menus: its own plus the account-wide
 * ones (Grupos). Empty when the owner's plan has no glossary. */
export async function glossaryForRestaurant(restaurantId: string): Promise<GlossaryEntry[]> {
  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId }, select: { ownerId: true } });
  if (!restaurant) return [];
  const plan = await planForUser(restaurant.ownerId);
  if (!plan.entitlements.glossary) return [];
  const rows = await prisma.glossaryTerm.findMany({
    where: { ownerId: restaurant.ownerId, OR: [{ restaurantId }, { restaurantId: null }] },
    select: { term: true, mode: true, translations: true },
  });
  return rows
    .filter((r) => r.term.trim())
    .map((r) => ({ term: r.term.trim(), mode: r.mode === "fixed" ? "fixed" : "keep", translations: parseTranslations(r.translations) }));
}

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase();

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replacement(entry: GlossaryEntry, matched: string, lang: string): string {
  return entry.mode === "fixed" ? (entry.translations[lang] ?? matched) : matched;
}

export type GlossaryRoute =
  | { kind: "done"; text: string }
  | { kind: "html"; html: string }
  | { kind: "plain" };

/** How one source text should be translated into `lang`. */
export function routeText(text: string, lang: string, glossary: GlossaryEntry[]): GlossaryRoute {
  if (!glossary.length || !text.trim()) return { kind: "plain" };
  const whole = glossary.find((g) => norm(g.term) === norm(text));
  if (whole) return { kind: "done", text: replacement(whole, text.trim(), lang) };

  // Longest terms first, so "bacalhau à Brás" wins over "bacalhau".
  const sorted = [...glossary].sort((a, b) => b.term.length - a.term.length);
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(${sorted.map((g) => escapeRegExp(g.term).replace(/\s+/g, "\\s+")).join("|")})(?![\\p{L}\\p{N}])`,
    "giu"
  );
  let used = false;
  let html = "";
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const entry = sorted.find((g) => norm(g.term) === norm(m[0]));
    if (!entry || m.index === undefined) continue;
    used = true;
    html += escapeHtml(text.slice(last, m.index));
    html += `<span translate="no" class="notranslate">${escapeHtml(replacement(entry, m[0], lang))}</span>`;
    last = m.index + m[0].length;
  }
  if (!used) return { kind: "plain" };
  html += escapeHtml(text.slice(last));
  return { kind: "html", html };
}

/** Back from the provider: drop the spans and decode the HTML entities. */
export function restoreHtml(html: string): string {
  return html
    .replace(/<span[^>]*notranslate[^>]*>([\s\S]*?)<\/span>/gi, "$1")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** After a glossary change: drops the machine translations of every text
 * that contains one of `terms` (old and new spelling) in the given
 * restaurants, so the next translation run redoes them with the glossary.
 * Manual translations stay. Returns the ids of the menus to re-translate. */
export async function invalidateForTerms(restaurantIds: string[], terms: string[]): Promise<string[]> {
  const words = [...new Set(terms.map((t) => t.trim()).filter(Boolean))];
  if (!restaurantIds.length || !words.length) return [];
  const has = (field: string) => words.map((w) => ({ [field]: { contains: w, mode: "insensitive" as const } }));
  const inMenus = { menu: { restaurantId: { in: restaurantIds } } };

  const [sections, items, variants] = await Promise.all([
    prisma.menuSection.findMany({ where: { ...inMenus, OR: has("name") }, select: { id: true, menuId: true } }),
    prisma.menuItem.findMany({
      where: { section: inMenus, OR: [...has("name"), ...has("description")] },
      select: { id: true, section: { select: { menuId: true } } },
    }),
    prisma.menuItemVariant.findMany({
      where: { menuItem: { section: inMenus }, OR: has("label") },
      select: { id: true, menuItem: { select: { section: { select: { menuId: true } } } } },
    }),
  ]);

  const notManual = { source: { not: "manual" } };
  await prisma.$transaction([
    prisma.sectionTranslation.deleteMany({ where: { sectionId: { in: sections.map((s) => s.id) }, ...notManual } }),
    prisma.itemTranslation.deleteMany({ where: { menuItemId: { in: items.map((i) => i.id) }, ...notManual } }),
    prisma.menuItemVariantTranslation.deleteMany({ where: { variantId: { in: variants.map((v) => v.id) }, ...notManual } }),
  ]);

  return [
    ...new Set([
      ...sections.map((s) => s.menuId),
      ...items.map((i) => i.section.menuId),
      ...variants.map((v) => v.menuItem.section.menuId),
    ]),
  ];
}
