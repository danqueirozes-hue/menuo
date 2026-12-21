import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { MENU_IMPORT_STORE, MenuImportJob } from "@/lib/menu-import";
import { applyImportedSections } from "@/lib/menu-import-apply";

const schema = z.object({ sections: z.array(z.number().int().min(0)) });

/** Writes the reviewed draft into the menu (see applyImportedSections). */
export async function POST(req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const { jobId } = await params;
  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: MENU_IMPORT_STORE, consistency: "strong" });
  const job = (await store.get(`${jobId}/job`, { type: "json" })) as MenuImportJob | null;
  if (!job || job.userId !== userId || job.status !== "done" || !job.result) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const menu = await prisma.menu.findUnique({
    where: { id: job.menuId },
    select: { restaurant: { select: { ownerId: true } } },
  });
  if (!menu || menu.restaurant.ownerId !== userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const sections = await applyImportedSections(job.menuId, job.result, parsed.data.sections);
  await store.setJSON(`${jobId}/job`, { ...job, status: "applied" });
  return NextResponse.json({ sections });
}
