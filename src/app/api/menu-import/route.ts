import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { getUsage, incrementUsage, planForUser, planLimitBody, usagePeriod } from "@/lib/entitlements";
import { isNetlifyRuntime } from "@/lib/runtime";
import { cronKey } from "@/lib/cron-auth";
import { clearPendingImport } from "@/lib/menu-import-apply";
import {
  countPdfPages,
  MENU_IMPORT_USAGE_KEY,
  MENU_IMPORT_MAX_BYTES,
  MENU_IMPORT_MAX_CHUNKS,
  MENU_IMPORT_MAX_PDF_BYTES,
  menuImportChunkKey,
  MENU_IMPORT_MAX_FILES,
  MENU_IMPORT_STORE,
  MENU_IMPORT_TYPES,
  MenuImportJob,
} from "@/lib/menu-import";

/** Starts an AI menu import: stores the uploaded PDF/photos in Netlify
 * Blobs and hands the job to netlify/functions/menu-import-background,
 * so this request returns in well under a second. */
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY || !isNetlifyRuntime()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const form = await req.formData();
  const menuId = String(form.get("menuId") ?? "");
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  // A large PDF arrives beforehand in pieces (see /api/menu-import/chunk);
  // this request then only names the upload.
  const uploadId = String(form.get("uploadId") ?? "");
  const uploadChunks = Number(form.get("uploadChunks") ?? 0);
  const chunked = Boolean(uploadId);

  const period = usagePeriod();
  const [user, menu, plan, used] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { isAdmin: true, menuImportCount: true } }),
    prisma.menu.findUnique({ where: { id: menuId }, select: { restaurant: { select: { ownerId: true } } } }),
    planForUser(userId),
    getUsage(userId, MENU_IMPORT_USAGE_KEY, period),
  ]);
  const ent = plan.entitlements;
  if (!user || !menu || menu.restaurant.ownerId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!user.isAdmin && ent.imports_per_month !== null && used >= ent.imports_per_month) {
    return NextResponse.json(
      { ...(await planLimitBody("imports_per_month", "Monthly import limit reached.", plan.code)), error: "limit" },
      { status: 403 }
    );
  }
  const maxPdfBytes = user.isAdmin ? MENU_IMPORT_MAX_PDF_BYTES : Math.min(MENU_IMPORT_MAX_PDF_BYTES, ent.import_max_pdf_mb * 1024 * 1024);
  const maxPhotos = user.isAdmin ? MENU_IMPORT_MAX_FILES : Math.min(MENU_IMPORT_MAX_FILES, ent.import_max_photos);

  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: MENU_IMPORT_STORE, consistency: "strong" });

  let pdfFromChunks: Uint8Array | null = null;
  if (chunked) {
    if (!/^[0-9a-f-]{36}$/.test(uploadId) || !Number.isInteger(uploadChunks) || uploadChunks < 1 || uploadChunks > MENU_IMPORT_MAX_CHUNKS) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
    const keys = Array.from({ length: uploadChunks }, (_, i) => menuImportChunkKey(userId, uploadId, i));
    const parts = await Promise.all(keys.map((k) => store.get(k, { type: "arrayBuffer" })));
    await Promise.all(keys.map((k) => store.delete(k).catch(() => {})));
    if (parts.some((p) => !p)) return NextResponse.json({ error: "failed" }, { status: 400 });
    const size = parts.reduce((n, p) => n + p!.byteLength, 0);
    if (size > maxPdfBytes) return NextResponse.json({ error: "too_large" }, { status: 413 });
    pdfFromChunks = new Uint8Array(size);
    let offset = 0;
    for (const p of parts) {
      pdfFromChunks.set(new Uint8Array(p!), offset);
      offset += p!.byteLength;
    }
    // Only a real PDF is accepted this way ("%PDF" header).
    if (String.fromCharCode(...pdfFromChunks.subarray(0, 4)) !== "%PDF") {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
  }

  const totalBytes = files.reduce((n, f) => n + f.size, 0);
  const types = files.map((f) => f.type);
  const pdfs = types.filter((t) => t === "application/pdf").length;
  const valid =
    files.length > 0 &&
    files.length <= maxPhotos &&
    types.every((t) => (MENU_IMPORT_TYPES as readonly string[]).includes(t)) &&
    (pdfs === 0 || files.length === 1);
  if (!pdfFromChunks && !valid) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!pdfFromChunks && totalBytes > MENU_IMPORT_MAX_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }
  const singlePdf = pdfFromChunks ?? (pdfs === 1 ? new Uint8Array(await files[0].arrayBuffer()) : null);
  if (singlePdf && singlePdf.byteLength > maxPdfBytes) return NextResponse.json({ error: "too_large" }, { status: 413 });
  // Free plan: long PDFs ask for an upgrade (AI cost control).
  if (singlePdf && !user.isAdmin && ent.import_max_pdf_pages !== null) {
    const pages = countPdfPages(singlePdf);
    if (pages !== null && pages > ent.import_max_pdf_pages) {
      return NextResponse.json(
        { ...(await planLimitBody("import_size", "This PDF has too many pages for your plan.", plan.code)), error: "too_many_pages" },
        { status: 403 }
      );
    }
  }

  const jobId = randomUUID();
  if (pdfFromChunks) {
    await store.set(`${jobId}/file-0`, pdfFromChunks.buffer as ArrayBuffer, { metadata: { contentType: "application/pdf" } });
  } else {
    await Promise.all(
      files.map(async (f, i) =>
        store.set(`${jobId}/file-${i}`, await f.arrayBuffer(), { metadata: { contentType: f.type } })
      )
    );
  }
  const job: MenuImportJob = {
    status: "pending",
    userId,
    menuId,
    fileCount: pdfFromChunks ? 1 : files.length,
    createdAt: new Date().toISOString(),
    period,
    maxDishes: user.isAdmin ? null : ent.import_max_dishes,
  };
  await store.setJSON(`${jobId}/job`, job);
  // menuImportCount stays as a lifetime statistic; the limit is monthly.
  await Promise.all([
    prisma.user.update({ where: { id: userId }, data: { menuImportCount: { increment: 1 } } }),
    incrementUsage(userId, MENU_IMPORT_USAGE_KEY, 1, period),
  ]);
  // Remembered on the menu so the owner can pick the result up later.
  await prisma.menu.update({
    where: { id: menuId },
    data: { pendingImportJobId: jobId, pendingImportAt: new Date(), importReadyEmailAt: null },
  });

  // Background functions answer 202 immediately and keep running.
  const base = process.env.URL || process.env.NEXT_PUBLIC_SITE_URL || "";
  const res = await fetch(`${base}/.netlify/functions/menu-import-background`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-cron-secret": cronKey() ?? "" },
    body: JSON.stringify({ jobId }),
  });
  if (!res.ok) {
    await store.setJSON(`${jobId}/job`, { ...job, status: "error", error: "failed", refunded: true });
    await Promise.all([
      prisma.user.update({ where: { id: userId }, data: { menuImportCount: { decrement: 1 } } }),
      incrementUsage(userId, MENU_IMPORT_USAGE_KEY, -1, period),
    ]);
    await clearPendingImport(menuId, jobId);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }

  return NextResponse.json({ jobId });
}
