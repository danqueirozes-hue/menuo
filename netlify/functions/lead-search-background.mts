import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { LEAD_SEARCH_STORE, LeadSearchJob, LeadSearchProgress, runLeadSearch } from "../../src/lib/lead-search";

// Netlify Background Function (up to 15 minutes): runs an admin lead search
// (OpenStreetMap places + emails from their websites) and writes progress and
// the result to Netlify Blobs. Started by POST /api/admin/marketing/searches;
// the admin page polls GET /api/admin/marketing/searches/[id], which saves
// the leads in the database. Nothing touches the database here.

// Same rule as src/lib/cron-auth.ts.
function internalKey(): string {
  if (process.env.CRON_SECRET) return process.env.CRON_SECRET;
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update("menuo-cron").digest("hex");
}

function authorized(req: Request): boolean {
  const given = Buffer.from(req.headers.get("x-cron-secret") ?? "");
  const key = Buffer.from(internalKey());
  return given.length === key.length && timingSafeEqual(given, key);
}

export default async (req: Request) => {
  if (req.method !== "POST" || !authorized(req)) return new Response(null, { status: 401 });
  const { searchId } = (await req.json()) as { searchId: string };
  const store = getStore({ name: LEAD_SEARCH_STORE, consistency: "strong" });
  const job = (await store.get(`${searchId}/job`, { type: "json" })) as LeadSearchJob | null;
  if (!job) return new Response(null, { status: 404 });

  let last: LeadSearchProgress | null = null;
  try {
    const result = await runLeadSearch(job, async (p) => {
      last = { ...p };
      await store.setJSON(`${searchId}/progress`, last);
    });
    await store.setJSON(`${searchId}/result`, result);
  } catch (err) {
    console.error("[lead-search]", err);
    const error = err instanceof Error ? err.message : "Search failed";
    await store.setJSON(`${searchId}/progress`, { ...(last ?? { placesFound: 0, sitesTotal: 0, sitesChecked: 0 }), stage: "failed", error });
  }
  return new Response(null, { status: 204 });
};
