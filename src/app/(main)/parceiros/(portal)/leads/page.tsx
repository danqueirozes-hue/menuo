import { PartnerLeads } from "@/components/partner/PartnerLeads";

export default function PartnerLeadsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Leads</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Restaurantes com e-mail captados pela MENUO. Ao criar uma negociação, o lead fica reservado para você.
      </p>
      <div className="mt-6">
        <PartnerLeads />
      </div>
    </div>
  );
}
