import { NextResponse } from "next/server";
import { z } from "zod";
import { isPortalAdmin } from "@/lib/partner-leads";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { dealFields, dealForClient, dealInclude } from "@/lib/partner-deals";
import { syncDealCommissions } from "@/lib/partner-earnings";

type Ctx = { params: Promise<{ id: string }> };

/** The partner's own deal; portal admins reach every partner's deals. */
async function accessibleDeal(id: string, actor: { id: string; role: string }) {
  const deal = await prisma.partnerDeal.findUnique({ where: { id } });
  return deal && (deal.partnerId === actor.id || isPortalAdmin(actor)) ? deal : null;
}

/** Admins can also hand the deal to another partner. */
const patchSchema = dealFields.extend({ partnerId: z.string().min(1).optional() });

/** Edit a deal: fields, stage (pipeline move) and the customer's MENUO
 * account (customerEmail — "" unlinks). */
export async function PATCH(req: Request, { params }: Ctx) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deal = await accessibleDeal(id, partner);
  if (!deal) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const { customerEmail, partnerId: newOwnerId, ...fields } = parsed.data;
  const data: Record<string, unknown> = { ...fields };

  if (newOwnerId && newOwnerId !== deal.partnerId) {
    if (!isPortalAdmin(partner)) return NextResponse.json({ error: "Apenas admins mudam o responsável." }, { status: 403 });
    const owner = await prisma.partner.findUnique({ where: { id: newOwnerId } });
    if (!owner || !owner.active) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    // Commissions already earned stay with whoever closed the deal.
    if (await prisma.partnerCommission.count({ where: { dealId: deal.id } })) {
      return NextResponse.json({ error: "Esta negociação já gerou comissões e não pode mudar de responsável." }, { status: 409 });
    }
    data.partnerId = owner.id;
  }
  if (fields.name === "") delete data.name;

  if (customerEmail !== undefined) {
    if (customerEmail === "") {
      // Unlinking is only possible while nothing was earned on it.
      const earned = await prisma.partnerCommission.count({ where: { dealId: deal.id } });
      if (earned) return NextResponse.json({ error: "Este cliente já gerou comissões e não pode ser desvinculado." }, { status: 409 });
      data.customerUserId = null;
    } else {
      const user = await prisma.user.findUnique({ where: { email: customerEmail }, include: { partnerDeal: true } });
      if (!user) return NextResponse.json({ error: "Nenhuma conta MENUO com este e-mail. O cliente precisa criar a conta primeiro." }, { status: 404 });
      if (user.partnerDeal && user.partnerDeal.id !== deal.id) {
        return NextResponse.json({ error: "Esta conta já está vinculada a outra negociação." }, { status: 409 });
      }
      data.customerUserId = user.id;
    }
  }

  const updated = await prisma.partnerDeal.update({ where: { id: deal.id }, data, include: dealInclude });
  if (data.partnerId && deal.leadId) {
    // The lead follows the deal to its new owner.
    await prisma.marketingLead.updateMany({ where: { id: deal.leadId }, data: { partnerId: updated.partnerId } });
  }
  if (updated.customerUserId && updated.customerUserId !== deal.customerUserId) {
    await syncDealCommissions(updated.id, { force: true }).catch((err) => console.error("[partner deals] sync failed:", err));
  }
  return NextResponse.json({ deal: dealForClient(updated) });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deal = await accessibleDeal(id, partner);
  if (!deal) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (await prisma.partnerCommission.count({ where: { dealId: deal.id } })) {
    return NextResponse.json({ error: "Negociação com comissões não pode ser excluída." }, { status: 409 });
  }
  await prisma.$transaction([
    prisma.partnerDeal.delete({ where: { id: deal.id } }),
    // Free the lead for the other partners again.
    ...(deal.leadId ? [prisma.marketingLead.updateMany({ where: { id: deal.leadId, partnerId: deal.partnerId }, data: { partnerId: null } })] : []),
  ]);
  return NextResponse.json({ ok: true });
}
