import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ownerContext } from "@/lib/owner";

const schema = z.object({ sections: z.array(z.object({ id: z.string(), stationId: z.string().nullable() })).max(500) });

/** Which station prepares each menu section (bar, kitchen…). */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await ownerContext(id);
  if (!ctx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const [sections, stations] = await Promise.all([
    prisma.menuSection.findMany({ where: { menu: { restaurantId: id } }, select: { id: true } }),
    prisma.station.findMany({ where: { restaurantId: id }, select: { id: true } }),
  ]);
  const sectionIds = new Set(sections.map((s) => s.id));
  const stationIds = new Set(stations.map((s) => s.id));
  await prisma.$transaction(
    parsed.data.sections
      .filter((s) => sectionIds.has(s.id) && (s.stationId === null || stationIds.has(s.stationId)))
      .map((s) => prisma.menuSection.update({ where: { id: s.id }, data: { stationId: s.stationId } }))
  );
  return NextResponse.json({ ok: true });
}
