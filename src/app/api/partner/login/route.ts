import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createPartnerToken, PARTNER_COOKIE, partnerCookieOptions } from "@/lib/partner-auth";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });

// Compared against when the email is unknown, so both cases take as long.
const DUMMY_HASH = "$2b$10$diP51BfsPqCzAsVYN2SRk.qSNuhnw5l6y8Y4IYxPDHgQw7oZpJLEu";

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 400 });

  const partner = await prisma.partner.findUnique({ where: { email: parsed.data.email } });
  const valid = await bcrypt.compare(parsed.data.password, partner?.passwordHash ?? DUMMY_HASH);
  if (!partner || !valid || !partner.active) {
    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  }

  await prisma.partner.update({ where: { id: partner.id }, data: { lastLoginAt: new Date() } });
  const token = createPartnerToken(partner.id, partner.sessionVersion);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PARTNER_COOKIE, token.value, { ...partnerCookieOptions, expires: token.expires });
  return res;
}
