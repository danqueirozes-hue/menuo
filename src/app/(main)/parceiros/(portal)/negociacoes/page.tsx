import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { dealForClient, dealInclude } from "@/lib/partner-deals";
import { PartnerPipeline } from "@/components/partner/PartnerPipeline";

export default async function PartnerDealsPage({ searchParams }: { searchParams: Promise<{ deal?: string }> }) {
  const partner = await getCurrentPartner();
  if (!partner) redirect("/parceiros");
  const { deal } = await searchParams;
  const deals = await prisma.partnerDeal.findMany({
    where: { partnerId: partner.id },
    include: dealInclude,
    orderBy: { updatedAt: "desc" },
  });
  return <PartnerPipeline initialDeals={deals.map(dealForClient)} openDealId={deal} />;
}
