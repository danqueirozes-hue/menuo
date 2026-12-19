import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner, partnerCountries } from "@/lib/partner-auth";
import { dealFields, dealForClient, dealInclude } from "@/lib/partner-deals";

export async function GET() {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const deals = await prisma.partnerDeal.findMany({
    where: { partnerId: partner.id },
    include: dealInclude,
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ deals: deals.map(dealForClient) });
}

const createSchema = dealFields.extend({ leadId: z.string().optional(), name: z.string().trim().max(200).optional() });

/** New deal: from a lead (leadId — the lead is then reserved for this
 * partner) or from scratch (name required). */
export async function POST(req: Request) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const { leadId, customerEmail, ...fields } = parsed.data;
  void customerEmail; // linking happens on update, once the deal exists

  let base: Partial<typeof fields> & { name?: string } = {};
  if (leadId) {
    const allowed = partnerCountries(partner);
    // Reserve the lead atomically: only if nobody else took it meanwhile.
    const { count } = await prisma.marketingLead.updateMany({
      where: {
        id: leadId,
        OR: [{ partnerId: null }, { partnerId: partner.id }],
        ...(allowed ? { countryCode: { in: allowed } } : {}),
      },
      data: { partnerId: partner.id },
    });
    if (!count) return NextResponse.json({ error: "Este lead já está com outro parceiro." }, { status: 409 });
    const existing = await prisma.partnerDeal.findFirst({ where: { leadId, partnerId: partner.id }, include: dealInclude });
    if (existing) return NextResponse.json({ deal: dealForClient(existing) });
    const lead = await prisma.marketingLead.findUnique({ where: { id: leadId } });
    if (lead) {
      base = { name: lead.name, email: lead.email, phone: lead.phone, city: lead.city, countryCode: lead.countryCode };
    }
  }

  const name = fields.name || base.name;
  if (!name) return NextResponse.json({ error: "Informe o nome do estabelecimento." }, { status: 400 });

  const deal = await prisma.partnerDeal.create({
    data: {
      ...base,
      ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && v !== "")),
      name,
      partnerId: partner.id,
      leadId: leadId ?? null,
    },
    include: dealInclude,
  });
  return NextResponse.json({ deal: dealForClient(deal) });
}
