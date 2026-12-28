import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({ password: z.string().min(8).max(200) });

/** Admin-only: set a new password for another admin. */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id }, select: { isAdmin: true } });
  if (!target?.isAdmin) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Password must have at least 8 characters" }, { status: 400 });
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  return NextResponse.json({ ok: true });
}

/** Admin-only: remove admin access. The account itself stays. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const selfId = await requireAdminUserId();
  if (!selfId) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  if (id === selfId) return NextResponse.json({ error: "You can't remove your own admin access" }, { status: 400 });
  await prisma.user.updateMany({ where: { id, isAdmin: true }, data: { isAdmin: false } });
  return NextResponse.json({ ok: true });
}
