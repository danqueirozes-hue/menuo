import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";

/** Search the shared translation memory (source or translated text). */
export async function GET(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  const lang = (url.searchParams.get("lang") ?? "").trim().slice(0, 10);

  const where = {
    ...(lang ? { targetLang: lang } : {}),
    ...(q
      ? {
          OR: [
            { sourceText: { contains: q, mode: "insensitive" as const } },
            { text: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, hits, rows] = await Promise.all([
    prisma.translationMemory.count(),
    prisma.translationMemory.aggregate({ _sum: { hits: true } }),
    prisma.translationMemory.findMany({
      where,
      orderBy: q ? { sourceText: "asc" } : { createdAt: "desc" },
      take: 50,
      select: { id: true, sourceLang: true, targetLang: true, sourceText: true, text: true, provider: true, hits: true },
    }),
  ]);
  return NextResponse.json({ total, reused: hits._sum.hits ?? 0, rows });
}

/** Deletes one entry: the next menu with that text gets a fresh
 * translation from a provider (e.g. after a bad translation was stored). */
export async function DELETE(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.translationMemory.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
