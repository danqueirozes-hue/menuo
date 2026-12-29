import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { isPortalAdmin } from "@/lib/partner-leads";
import { dealForClient, dealInclude } from "@/lib/partner-deals";
import { PartnerPipeline } from "@/components/partner/PartnerPipeline";

/** Portal admins follow anyone's pipeline with ?de=<partnerId> or ?de=todos,
 * without signing in as them. */
export default async function PartnerDealsPage({ searchParams }: { searchParams: Promise<{ deal?: string; de?: string }> }) {
  const partner = await getCurrentPartner();
  if (!partner) redirect("/parceiros");
  const { deal, de } = await searchParams;
  const admin = isPortalAdmin(partner);
  const team = admin
    ? await prisma.partner.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } })
    : [];

  let viewing = partner.id;
  if (admin && de === "todos") viewing = "todos";
  else if (admin && de && team.some((p) => p.id === de)) viewing = de;

  const where: Prisma.PartnerDealWhereInput = viewing === "todos" ? {} : { partnerId: viewing };
  const deals = await prisma.partnerDeal.findMany({ where, include: dealInclude, orderBy: { updatedAt: "desc" } });

  return (
    <PartnerPipeline
      key={viewing}
      initialDeals={deals.map(dealForClient)}
      openDealId={deal}
      scope={admin ? { selfId: partner.id, viewing, team } : undefined}
    />
  );
}
