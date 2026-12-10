import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { isNetlifyRuntime } from "@/lib/runtime";
import { AI_PHOTO_STORE, AiPhotoJob, AiPhotoResult } from "@/lib/ai-photos";

type ItemState = { id: string; status: "pending" | "done" | "failed"; url?: string };

/** Progress of an AI photo job. Also the one place that writes finished
 * photos onto the dishes (once each, tracked by an "applied" marker), and
 * gives back the allowance for photos that failed. */
export async function GET(_req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isNetlifyRuntime()) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: AI_PHOTO_STORE, consistency: "strong" });
  const job = (await store.get(`${jobId}/job`, { type: "json" })) as AiPhotoJob | null;
  if (!job || job.userId !== userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Background functions stop at 15 minutes: anything still missing after
  // that is never coming.
  const expired = Date.now() - Date.parse(job.createdAt) > 16 * 60_000;

  const items: ItemState[] = await Promise.all(
    job.dishes.map(async (dish): Promise<ItemState> => {
      const stored = (await store.get(`${jobId}/result-${dish.id}`, { type: "json" })) as AiPhotoResult | null;
      if (!stored && !expired) return { id: dish.id, status: "pending" };
      const result: AiPhotoResult = stored ?? { status: "failed" };

      // Claim the result before acting on it: only the request that creates
      // the marker applies the photo or gives the allowance back, so two
      // overlapping polls (e.g. two open tabs) can't refund twice.
      const { modified: claimed } = await store.set(`${jobId}/applied-${dish.id}`, "1", { onlyIfNew: true });
      if (claimed) {
        if (result.status === "done") {
          // updateMany scoped to the job's menu: a dish deleted meanwhile is simply skipped.
          await prisma.menuItem.updateMany({
            where: { id: dish.id, section: { menuId: job.menuId } },
            data: { photoUrl: result.url, photoAi: true },
          });
        } else {
          // Never below zero, whatever happened before.
          await prisma.user.updateMany({
            where: { id: userId, aiPhotoCount: { gt: 0 } },
            data: { aiPhotoCount: { decrement: 1 } },
          });
        }
      }
      return result.status === "done" ? { id: dish.id, status: "done", url: result.url } : { id: dish.id, status: "failed" };
    })
  );

  return NextResponse.json({ done: items.every((i) => i.status !== "pending"), items });
}
