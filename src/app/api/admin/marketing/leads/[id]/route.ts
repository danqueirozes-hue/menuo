import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LEAD_STATUSES } from "@/lib/marketing-countries";

const schema = z.object({ status: z.enum(LEAD_STATUSES) });

/** Admin-only: change a lead's status. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  const { id } = await params;
  const { count } = await prisma.marketingLead.updateMany({ where: { id }, data: { status: parsed.data.status } });
  return count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

/** Admin-only: delete a lead. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  await prisma.marketingLead.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
