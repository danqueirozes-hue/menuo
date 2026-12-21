import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { isPortalAdmin } from "@/lib/partner-leads";
import { PartnerLeads } from "@/components/partner/PartnerLeads";

export default async function PartnerLeadsPage() {
  const partner = await getCurrentPartner();
  if (!partner) redirect("/parceiros");
  const admin = isPortalAdmin(partner);
  const team = admin
    ? await prisma.partner.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } })
    : [];

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Leads</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {admin
          ? "Selecione leads e envie para a sua tela de Negociações ou distribua para a equipe. Eles entram na etapa Lead."
          : "Selecione os leads que vai trabalhar: eles entram na etapa Lead da tela de Negociações e ficam reservados para você."}
      </p>
      <div className="mt-6">
        <PartnerLeads selfId={partner.id} isAdmin={admin} team={team} />
      </div>
    </div>
  );
}
