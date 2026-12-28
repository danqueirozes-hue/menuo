import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { invalidateForTerms, parseTranslations } from "@/lib/glossary";

export const glossarySchema = z.object({
  term: z.string().trim().min(1).max(120),
  mode: z.enum(["keep", "fixed"]),
  translations: z.record(z.string(), z.string().max(200)).default({}),
  /** Account-wide (all establishments): Grupos plan only. */
  shared: z.boolean().default(false),
});

export function cleanTranslations(mode: "keep" | "fixed", value: Record<string, string>): Record<string, string> {
  if (mode === "keep") return {};
  const out: Record<string, string> = {};
  for (const [lang, text] of Object.entries(parseTranslations(value))) if (isValidLanguage(lang)) out[lang] = text;
  return out;
}

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase();

/** Another term with the same text in the same scope. */
export async function findDuplicate(ownerId: string, restaurantId: string | null, term: string, exceptId?: string) {
  const rows = await prisma.glossaryTerm.findMany({
    where: { ownerId, restaurantId, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { term: true },
  });
  return rows.some((r) => norm(r.term) === norm(term));
}

/** Restaurants a term (restaurantId null = account-wide) applies to. */
export async function scopeRestaurantIds(ownerId: string, restaurantId: string | null): Promise<string[]> {
  if (restaurantId) return [restaurantId];
  const all = await prisma.restaurant.findMany({ where: { ownerId }, select: { id: true } });
  return all.map((r) => r.id);
}

export async function invalidateScopes(ownerId: string, scopes: (string | null)[], terms: string[]): Promise<string[]> {
  const ids = new Set<string>();
  for (const s of scopes) for (const id of await scopeRestaurantIds(ownerId, s)) ids.add(id);
  return invalidateForTerms([...ids], terms);
}

export function serializeTerm(t: { id: string; restaurantId: string | null; term: string; mode: string; translations: unknown }) {
  return {
    id: t.id,
    term: t.term,
    mode: t.mode === "fixed" ? ("fixed" as const) : ("keep" as const),
    translations: parseTranslations(t.translations),
    shared: t.restaurantId === null,
  };
}
export type GlossaryTermDTO = ReturnType<typeof serializeTerm>;
