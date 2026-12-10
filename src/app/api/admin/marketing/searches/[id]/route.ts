import { NextResponse } from "next/server";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getRequestResult, placeEmails, placeFields } from "@/lib/outscraper";

/** Admin-only: checks a search. While Outscraper is still running it answers
 * "pending"; once done, it imports the places that have an email as leads
 * (one per address, existing addresses skipped) and marks the search done. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  const search = await prisma.marketingLeadSearch.findUnique({ where: { id } });
  if (!search) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (search.status !== "pending" || !search.requestId) return NextResponse.json(search);

  const result = await getRequestResult(search.requestId);
  if (result.status === "pending") return NextResponse.json(search);
  if (result.status === "failed") {
    const failed = await prisma.marketingLeadSearch.update({
      where: { id },
      data: { status: "failed", error: result.error, finishedAt: new Date() },
    });
    return NextResponse.json(failed);
  }

  const rows = [];
  const seen = new Set<string>();
  for (const place of result.places) {
    const f = placeFields(place);
    // A query can spill over a border; keep only the country searched.
    if (f.countryCode && f.countryCode !== search.countryCode) continue;
    const emails = placeEmails(place).filter((e) => !seen.has(e));
    if (!emails.length) continue;
    emails.forEach((e) => seen.add(e));
    rows.push({
      email: emails[0],
      otherEmails: emails.length > 1 ? emails.slice(1).join(", ") : null,
      name: f.name,
      countryCode: search.countryCode,
      region: f.region ?? search.region,
      city: f.city,
      address: f.address,
      website: f.website,
      phone: f.phone,
      category: f.category,
      rating: f.rating,
      reviews: f.reviews,
      placeId: f.placeId,
      searchId: search.id,
    });
  }
  const { count } = rows.length ? await prisma.marketingLead.createMany({ data: rows, skipDuplicates: true }) : { count: 0 };
  const done = await prisma.marketingLeadSearch.update({
    where: { id },
    data: { status: "done", placesFound: result.places.length, leadsAdded: count, finishedAt: new Date() },
  });
  return NextResponse.json(done);
}
