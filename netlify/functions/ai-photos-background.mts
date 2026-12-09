import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import {
  AI_PHOTO_STORE,
  AiPhotoJob,
  AiPhotoResult,
  describeDishes,
  describedPrompt,
  fallbackPrompt,
  generateDishImage,
} from "../../src/lib/ai-photos";

// Netlify Background Function (up to 15 minutes, immediate 202 to the
// caller): generates the AI dish photos of one job. Started by
// POST /api/ai-photos; the dashboard polls GET /api/ai-photos/[jobId], which
// is also what writes the photos onto the dishes — nothing here touches the
// database. Each image lands in the "uploads" store, served by /api/blob.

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

const CONCURRENCY = 2;

export default async (req: Request) => {
  if (req.method !== "POST" || !authorized(req)) return new Response(null, { status: 401 });
  const { jobId } = (await req.json()) as { jobId: string };

  const jobs = getStore({ name: AI_PHOTO_STORE, consistency: "strong" });
  const job = (await jobs.get(`${jobId}/job`, { type: "json" })) as AiPhotoJob | null;
  if (!job) return new Response(null, { status: 404 });

  const uploads = getStore("uploads");
  const descriptions = await describeDishes(job.dishes);

  const queue = [...job.dishes];
  const worker = async () => {
    for (let dish = queue.shift(); dish; dish = queue.shift()) {
      const description = descriptions.get(dish.id);
      const prompt = description ? describedPrompt(description) : fallbackPrompt(dish);
      let result: AiPhotoResult;
      try {
        const image = await generateDishImage(prompt);
        const key = `${job.userId}/ai-${randomUUID()}.jpg`;
        await uploads.set(key, image, { metadata: { contentType: "image/jpeg" } });
        result = { status: "done", url: `/api/blob/${key}` };
      } catch (err) {
        console.error(`[ai-photos] ${jobId} dish ${dish.id} failed:`, err);
        result = { status: "failed" };
      }
      await jobs.setJSON(`${jobId}/result-${dish.id}`, result);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`[ai-photos] ${jobId}: ${job.dishes.length} dishes, ${descriptions.size} described`);
  return new Response(null, { status: 200 });
};
