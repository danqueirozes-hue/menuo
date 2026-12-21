import { prisma } from "@/lib/prisma";
import { partnerCountries } from "@/lib/partner-auth";
import { dealForClient, dealInclude, type ClientDeal } from "@/lib/partner-deals";

type PartnerLike = { id: string; role: string; countries: string };

export const isPortalAdmin = (p: { role: string }) => p.role === "admin";

export type AssignResult = { added: number; already: number; skipped: number; deals: ClientDeal[] };

/** Puts leads into `target`'s pipeline as "lead"-stage deals.
 * - A user can only take free leads (within their countries) for themselves.
 * - A portal admin can give any free lead to anyone, and can also move a lead
 *   another partner holds, as long as that partner hasn't started working it
 *   (their deal is still at "lead"). Leads further along are skipped. */
export async function assignLeads(leadIds: string[], target: PartnerLike, actor: PartnerLike): Promise<AssignResult> {
  const admin = isPortalAdmin(actor);
  if (!admin && actor.id !== target.id) throw new Error("forbidden");
  const allowed = admin ? null : partnerCountries(actor);
  const result: AssignResult = { added: 0, already: 0, skipped: 0, deals: [] };

  for (const leadId of [...new Set(leadIds)]) {
    const lead = await prisma.marketingLead.findUnique({
      where: { id: leadId },
      include: { deals: { select: { id: true, partnerId: true, stage: true } } },
    });
    if (!lead || (allowed && !allowed.includes(lead.countryCode))) {
      result.skipped++;
      continue;
    }

    if (lead.partnerId === target.id) {
      if (lead.deals.some((d) => d.partnerId === target.id)) {
        result.already++;
        continue;
      }
    } else if (lead.partnerId) {
      // Held by someone else: only an admin can move it, and only untouched.
      const holderDeal = lead.deals.find((d) => d.partnerId === lead.partnerId);
      if (!admin || (holderDeal && holderDeal.stage !== "lead")) {
        result.skipped++;
        continue;
      }
      const { count } = await prisma.marketingLead.updateMany({
        where: { id: lead.id, partnerId: lead.partnerId },
        data: { partnerId: target.id },
      });
      if (!count) {
        result.skipped++;
        continue;
      }
      if (holderDeal) {
        const moved = await prisma.partnerDeal.update({
          where: { id: holderDeal.id },
          data: { partnerId: target.id },
          include: dealInclude,
        });
        result.added++;
        result.deals.push(dealForClient(moved));
        continue;
      }
    } else {
      // Free: reserve atomically (someone may have taken it meanwhile).
      const { count } = await prisma.marketingLead.updateMany({
        where: { id: lead.id, partnerId: null },
        data: { partnerId: target.id },
      });
      if (!count) {
        result.skipped++;
        continue;
      }
    }

    const deal = await prisma.partnerDeal.create({
      data: {
        partnerId: target.id,
        leadId: lead.id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        city: lead.city,
        countryCode: lead.countryCode,
        stage: "lead",
      },
      include: dealInclude,
    });
    result.added++;
    result.deals.push(dealForClient(deal));
  }
  return result;
}
