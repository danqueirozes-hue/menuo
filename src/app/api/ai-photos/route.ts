import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { planForSubscription, planLimitBody } from "@/lib/entitlements";
import { isNetlifyRuntime } from "@/lib/runtime";
import { cronKey } from "@/lib/cron-auth";
import { saveUpload } from "@/lib/uploads";
import {
  AI_PHOTO_LIMIT_FREE,
  AI_PHOTO_LIMIT_PAID,
  AI_PHOTO_MAX_PER_JOB,
  AI_PHOTO_STORE,
  AiPhotoDish,
  AiPhotoJob,
  aiPhotosConfigured,
  describeDishes,
  describedPrompt,
  fallbackPrompt,
  generateDishImage,
} from "@/lib/ai-photos";

const schema = z.object({
  menuId: z.string().min(1),
  /** Specific dishes ("generate another"); omitted = every dish without a photo. */
  itemIds: z.array(z.string().min(1)).max(AI_PHOTO_MAX_PER_JOB).optional(),
});

/** Starts generating AI illustrative photos for a menu's dishes. On Netlify
 * the work runs in netlify/functions/ai-photos-background and the dashboard
 * polls GET /api/ai-photos/[jobId]; locally it runs inline (slow, dev only). */
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!aiPhotosConfigured()) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { menuId, itemIds } = parsed.data;

  const [user, menu] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { isAdmin: true, aiPhotoCount: true, subscription: true } }),
    prisma.menu.findUnique({
      where: { id: menuId },
      select: {
        restaurant: { select: { ownerId: true } },
        sections: {
          orderBy: { position: "asc" },
          select: {
            name: true,
            items: { orderBy: { position: "asc" }, select: { id: true, name: true, description: true, photoUrl: true } },
          },
        },
      },
    }),
  ]);
  if (!user || !menu || menu.restaurant.ownerId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const plan = await planForSubscription(user.subscription);
  if (!user.isAdmin && !plan.entitlements.ai_images) {
    return NextResponse.json(await planLimitBody("ai_images", "AI photos aren't included in your plan.", plan.code), { status: 403 });
  }

  const wanted = itemIds ? new Set(itemIds) : null;
  const dishes: AiPhotoDish[] = menu.sections.flatMap((s) =>
    s.items
      .filter((i) => (wanted ? wanted.has(i.id) : !i.photoUrl))
      .map((i) => ({ id: i.id, name: i.name, description: i.description ?? "", section: s.name }))
  );
  if (dishes.length === 0) return NextResponse.json({ error: "nothing" }, { status: 400 });

  const limit = plan.code === "free" ? AI_PHOTO_LIMIT_FREE : AI_PHOTO_LIMIT_PAID;
  const left = user.isAdmin ? AI_PHOTO_MAX_PER_JOB : Math.min(AI_PHOTO_MAX_PER_JOB, limit - user.aiPhotoCount);
  if (left <= 0) return NextResponse.json({ error: "limit" }, { status: 429 });
  const batch = dishes.slice(0, left);

  await prisma.user.update({ where: { id: userId }, data: { aiPhotoCount: { increment: batch.length } } });

  if (!isNetlifyRuntime()) {
    // Local development: no background functions or Blobs here.
    const descriptions = await describeDishes(batch);
    const items: { id: string; status: "done" | "failed"; url?: string }[] = [];
    for (const dish of batch) {
      try {
        const d = descriptions.get(dish.id);
        const image = await generateDishImage(d ? describedPrompt(d) : fallbackPrompt(dish));
        const url = await saveUpload(`${userId}/ai-${randomUUID()}.jpg`, image, "image/jpeg");
        await prisma.menuItem.update({ where: { id: dish.id }, data: { photoUrl: url, photoAi: true } });
        items.push({ id: dish.id, status: "done", url });
      } catch (err) {
        console.error("[ai-photos] local generation failed:", err);
        items.push({ id: dish.id, status: "failed" });
      }
    }
    const failed = items.filter((i) => i.status === "failed").length;
    if (failed) await prisma.user.update({ where: { id: userId }, data: { aiPhotoCount: { decrement: failed } } });
    return NextResponse.json({ jobId: null, done: true, items });
  }

  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: AI_PHOTO_STORE, consistency: "strong" });
  const jobId = randomUUID();
  const job: AiPhotoJob = { userId, menuId, dishes: batch, createdAt: new Date().toISOString() };
  await store.setJSON(`${jobId}/job`, job);

  // Background functions answer 202 immediately and keep running.
  const base = process.env.URL || process.env.NEXT_PUBLIC_SITE_URL || "";
  const res = await fetch(`${base}/.netlify/functions/ai-photos-background`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-cron-secret": cronKey() ?? "" },
    body: JSON.stringify({ jobId }),
  });
  if (!res.ok) {
    await prisma.user.update({ where: { id: userId }, data: { aiPhotoCount: { decrement: batch.length } } });
    await store.delete(`${jobId}/job`).catch(() => {});
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }

  return NextResponse.json({ jobId, itemIds: batch.map((d) => d.id), skipped: dishes.length - batch.length });
}
