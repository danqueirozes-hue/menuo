import { NextResponse } from "next/server";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { LeadSearchProgress, LeadSearchResult } from "@/lib/lead-search";
import { leadSearchStore } from "@/lib/lead-search-store";

// Background functions stop after 15 minutes; past this, a search without a
// result is considered lost.
const STALE_MS = 17 * 60 * 1000;

/** Admin-only: checks a running search. While it runs, answers with its
 * progress; once the result is in, saves the leads (one per email address,
 * existing addresses skipped) and marks the search done. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  const search = await prisma.marketingLeadSearch.findUnique({ where: { id } });
  if (!search) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (search.status !== "pending") return NextResponse.json({ search });

  const store = await leadSearchStore();
  const result = await store.get<LeadSearchResult>(`${id}/result`);
  const progress = await store.get<LeadSearchProgress>(`${id}/progress`);

  if (!result) {
    const failed = progress?.stage === "failed" || Date.now() - search.createdAt.getTime() > STALE_MS;
    if (!failed) return NextResponse.json({ search, progress });
    const updated = await prisma.marketingLeadSearch.update({
      where: { id },
      data: { status: "failed", error: progress?.error ?? "The search did not finish", finishedAt: new Date() },
    });
    return NextResponse.json({ search: updated, progress });
  }

  // Claim the result once: a concurrent poll finds the search no longer pending.
  const { count: claimed } = await prisma.marketingLeadSearch.updateMany({ where: { id, status: "pending" }, data: { status: "saving" } });
  if (!claimed) return NextResponse.json({ search: await prisma.marketingLeadSearch.findUnique({ where: { id } }) });

  const rows = result.leads.map((l) => ({ ...l, countryCode: search.countryCode, searchId: id }));
  let count = 0;
  try {
    if (rows.length) count = (await prisma.marketingLead.createMany({ data: rows, skipDuplicates: true })).count;
    const checked = (result.checkedOsmIds ?? []).map((osmId) => ({ osmId, countryCode: search.countryCode }));
    if (checked.length) await prisma.marketingCheckedPlace.createMany({ data: checked, skipDuplicates: true });
  } catch (err) {
    // Back to pending so the next poll retries the save.
    await prisma.marketingLeadSearch.update({ where: { id }, data: { status: "pending" } });
    throw err;
  }
  // Warnings shown under the result (the search itself succeeded).
  const notes = [
    result.missingAreas.length ? `Not found: ${result.missingAreas.join(", ")}` : "",
    result.failedAreas?.length ? `OpenStreetMap busy, skipped: ${result.failedAreas.join(", ")}` : "",
    result.stoppedEarly ? "Time limit reached: the unchecked websites go to the next block" : "",
  ].filter(Boolean);
  const done = await prisma.marketingLeadSearch.update({
    where: { id },
    data: {
      status: "done",
      placesFound: result.placesFound,
      sitesChecked: result.sitesChecked,
      alreadyCaptured: result.alreadyCaptured ?? 0,
      remaining: result.remaining ?? 0,
      leadsAdded: count,
      error: notes.length ? notes.join(" · ") : null,
      finishedAt: new Date(),
    },
  });
  return NextResponse.json({ search: done });
}
