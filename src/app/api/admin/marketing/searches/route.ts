import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { cronKey } from "@/lib/cron-auth";
import { isNetlifyRuntime } from "@/lib/runtime";
import { marketingCountry } from "@/lib/marketing-countries";
import { LEAD_SEARCH_MAX_PER_AREA, LeadSearchJob, PLACE_TYPES, runLeadSearch } from "@/lib/lead-search";
import { leadSearchStore } from "@/lib/lead-search-store";

const schema = z.object({
  countryCode: z.string().length(2),
  region: z.string().trim().max(80).optional().default(""),
  cities: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  placeTypes: z.array(z.enum(PLACE_TYPES.map((t) => t.key) as [string, ...string[]])).min(1),
  limit: z.number().int().min(1).max(LEAD_SEARCH_MAX_PER_AREA),
});

/** Admin-only: starts a lead search (OpenStreetMap places + emails from
 * their websites). It runs in the background; poll /searches/[id]. */
export async function POST(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid search" }, { status: 400 });
  const { countryCode, region, cities, placeTypes, limit } = parsed.data;
  const country = marketingCountry(countryCode);
  if (!country) return NextResponse.json({ error: "Unknown country" }, { status: 400 });

  const search = await prisma.marketingLeadSearch.create({
    data: { countryCode, region: region || null, cities: cities.join("\n"), placeTypes: placeTypes.join(","), limit },
  });
  // Places checked by earlier searches in this country are skipped, so the
  // search takes the next block of places.
  const [checked, leads] = await Promise.all([
    prisma.marketingCheckedPlace.findMany({ where: { countryCode }, select: { osmId: true } }),
    prisma.marketingLead.findMany({ where: { countryCode, osmId: { not: null } }, select: { osmId: true } }),
  ]);
  const job: LeadSearchJob = {
    searchId: search.id, countryCode, countryName: country.name, region, cities, placeTypes, limit,
    knownOsmIds: [...new Set([...checked.map((c) => c.osmId), ...leads.map((l) => l.osmId!)])],
  };
  const store = await leadSearchStore();
  await store.set(`${search.id}/job`, job);

  if (!isNetlifyRuntime()) {
    // Local development: run inside the dev server, without awaiting.
    void runLeadSearch(job, (p) => store.set(`${search.id}/progress`, { ...p }))
      .then((result) => store.set(`${search.id}/result`, result))
      .catch((err) => store.set(`${search.id}/progress`, { stage: "failed", placesFound: 0, sitesTotal: 0, sitesChecked: 0, error: String(err?.message ?? err) }));
    return NextResponse.json({ id: search.id });
  }

  const base = process.env.URL || process.env.NEXT_PUBLIC_SITE_URL || "";
  const res = await fetch(`${base}/.netlify/functions/lead-search-background`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-cron-secret": cronKey() ?? "" },
    body: JSON.stringify({ searchId: search.id }),
  });
  if (!res.ok) {
    await prisma.marketingLeadSearch.update({
      where: { id: search.id },
      data: { status: "failed", error: `Could not start the search (HTTP ${res.status})`, finishedAt: new Date() },
    });
    return NextResponse.json({ error: "Could not start the search" }, { status: 502 });
  }
  return NextResponse.json({ id: search.id });
}
