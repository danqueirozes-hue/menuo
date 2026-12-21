import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";
import { partnerCountriesSchema } from "@/lib/partner-deals";
import { syncPartnerCommissions } from "@/lib/partner-earnings";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().max(60).optional(),
  countries: partnerCountriesSchema.optional(),
  active: z.boolean().optional(),
  role: z.enum(["admin", "user"]).optional(),
  password: z.string().min(8).max(200).optional(),
  /** Marks every pending commission (paid by the customer) as paid out. */
  payout: z.literal(true).optional(),
  /** Re-reads the customers' Stripe invoices now. */
  sync: z.literal(true).optional(),
});

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  const partner = await prisma.partner.findUnique({ where: { id } });
  if (!partner) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  const { password, payout, sync, ...fields } = parsed.data;

  if (sync) await syncPartnerCommissions(id, { force: true });
  if (payout) {
    const { count } = await prisma.partnerCommission.updateMany({
      where: { partnerId: id, status: "pending" },
      data: { status: "paid", paidOutAt: new Date() },
    });
    return NextResponse.json({ paidOut: count });
  }

  const signOut = password !== undefined || fields.active === false;
  await prisma.partner.update({
    where: { id },
    data: {
      ...fields,
      ...(fields.phone !== undefined ? { phone: fields.phone || null } : {}),
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      ...(signOut ? { sessionVersion: { increment: 1 } } : {}),
    },
  });
  return NextResponse.json({ ok: true });
}

/** Deleting a partner removes their deals and commissions; leads they held
 * go back to the pool. Refused while commissions are pending payout. */
export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await params;
  if (await prisma.partnerCommission.count({ where: { partnerId: id, status: "pending" } })) {
    return NextResponse.json({ error: "Pay out the pending commissions first (or deactivate instead)" }, { status: 409 });
  }
  await prisma.partner.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
