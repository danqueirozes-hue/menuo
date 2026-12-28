import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";

const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8).max(200).optional().or(z.literal("")),
});

/** Admin-only: give admin access. A new email gets a new account (signs in
 * at /login with this password); an existing account just gains access and
 * keeps its own password. */
export async function POST(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true, isAdmin: true },
  });
  if (existing) {
    if (existing.isAdmin) return NextResponse.json({ error: "This account is already an admin" }, { status: 409 });
    await prisma.user.update({ where: { id: existing.id }, data: { isAdmin: true } });
    return NextResponse.json({ id: existing.id, existing: true });
  }

  if (!password) return NextResponse.json({ error: "Set a password (min. 8) for the new account" }, { status: 400 });
  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), isAdmin: true },
  });
  return NextResponse.json({ id: user.id, existing: false });
}
