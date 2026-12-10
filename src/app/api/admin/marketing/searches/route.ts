import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { marketingCountry } from "@/lib/marketing-countries";
import { outscraperConfigured, startMapsSearch } from "@/lib/outscraper";

const schema = z.object({
  countryCode: z.string().length(2),
  region: z.string().trim().max(80).optional().default(""),
  cities: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  term: z.string().trim().min(2).max(60),
  limit: z.number().int().min(1).max(500),
});

/** Admin-only: starts an Outscraper Google Maps search (one query per city,
 * or one for the whole region/country). Poll /searches/[id] for the result. */
export async function POST(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!outscraperConfigured()) return NextResponse.json({ error: "OUTSCRAPER_API_KEY is not set" }, { status: 503 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid search" }, { status: 400 });
  const { countryCode, region, cities, term, limit } = parsed.data;
  const country = marketingCountry(countryCode);
  if (!country) return NextResponse.json({ error: "Unknown country" }, { status: 400 });

  const places = cities.length ? cities : [region || ""];
  const queries = places.map((place) => [term, place, place && region && place !== region ? region : "", country.name].filter(Boolean).join(", "));

  const search = await prisma.marketingLeadSearch.create({
    data: { countryCode, region: region || null, cities: cities.join("\n"), term, limit },
  });
  try {
    const requestId = await startMapsSearch({ queries, limit, language: country.language, region: countryCode });
    await prisma.marketingLeadSearch.update({ where: { id: search.id }, data: { requestId } });
    return NextResponse.json({ id: search.id, queries });
  } catch (e) {
    const error = e instanceof Error ? e.message : "Outscraper error";
    await prisma.marketingLeadSearch.update({ where: { id: search.id }, data: { status: "failed", error, finishedAt: new Date() } });
    return NextResponse.json({ error }, { status: 502 });
  }
}
