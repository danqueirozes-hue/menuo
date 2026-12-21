import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";
import { partnerCountriesSchema } from "@/lib/partner-deals";


const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
  phone: z.string().trim().max(60).optional(),
  countries: partnerCountriesSchema.default(""),
  role: z.enum(["admin", "user"]).default("user"),
});

/** Admin-only: create a partner (portal login at /parceiros). */
export async function POST(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  const { password, ...data } = parsed.data;
  if (await prisma.partner.findUnique({ where: { email: data.email } })) {
    return NextResponse.json({ error: "A partner with this email already exists" }, { status: 409 });
  }
  const partner = await prisma.partner.create({
    data: { ...data, phone: data.phone || null, passwordHash: await bcrypt.hash(password, 10) },
  });
  return NextResponse.json({ id: partner.id });
}

