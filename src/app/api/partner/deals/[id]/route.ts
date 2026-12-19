import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { dealFields, dealForClient, dealInclude } from "@/lib/partner-deals";
import { syncDealCommissions } from "@/lib/partner-earnings";

type Ctx = { params: Promise<{ id: string }> };

async function ownDeal(id: string, partnerId: string) {
  const deal = await prisma.partnerDeal.findUnique({ where: { id } });
  return deal && deal.partnerId === partnerId ? deal : null;
}

/** Edit a deal: fields, stage (pipeline move) and the customer's MENUO
 * account (customerEmail — "" unlinks). */
export async function PATCH(req: Request, { params }: Ctx) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deal = await ownDeal(id, partner.id);
  if (!deal) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = dealFields.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const { customerEmail, ...fields } = parsed.data;
  const data: Record<string, unknown> = { ...fields };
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
  if (updated.customerUserId && updated.customerUserId !== deal.customerUserId) {
    await syncDealCommissions(updated.id, { force: true }).catch((err) => console.error("[partner deals] sync failed:", err));
  }
  return NextResponse.json({ deal: dealForClient(updated) });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deal = await ownDeal(id, partner.id);
  if (!deal) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (await prisma.partnerCommission.count({ where: { dealId: deal.id } })) {
    return NextResponse.json({ error: "Negociação com comissões não pode ser excluída." }, { status: 409 });
  }
  await prisma.$transaction([
    prisma.partnerDeal.delete({ where: { id: deal.id } }),
    // Free the lead for the other partners again.
    ...(deal.leadId ? [prisma.marketingLead.updateMany({ where: { id: deal.leadId, partnerId: partner.id }, data: { partnerId: null } })] : []),
  ]);
  return NextResponse.json({ ok: true });
}
