import { prisma } from "@/lib/prisma";
import { AdminPartnersPanel, type AdminPartnerRow } from "@/components/admin/AdminPartnersPanel";

export default async function AdminPartnersPage() {
  const partnerRecords = await prisma.partner.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      deals: {
        select: {
          id: true,
          name: true,
          stage: true,
          customerUser: { select: { email: true, subscription: { select: { plan: true, status: true } } } },
        },
      },
      commissions: { include: { deal: { select: { name: true } } }, orderBy: { paidAt: "asc" } },
    },
  });
  const partners: AdminPartnerRow[] = partnerRecords.map((p) => {
    const pending = p.commissions.filter((c) => c.status === "pending");
    return {
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      countries: p.countries,
      role: p.role,
      active: p.active,
      lastLoginAt: p.lastLoginAt?.toISOString() ?? null,
      deals: p.deals.length,
      won: p.deals.filter((d) => d.stage === "won").length,
      pendingCents: pending.reduce((s, c) => s + c.totalCents, 0),
      paidCents: p.commissions.filter((c) => c.status === "paid").reduce((s, c) => s + c.totalCents, 0),
      customers: p.deals
        .filter((d) => d.customerUser)
        .map((d) => ({
          dealId: d.id,
          name: d.name,
          stage: d.stage,
          customerEmail: d.customerUser!.email,
          plan: d.customerUser!.subscription?.plan ?? null,
          status: d.customerUser!.subscription?.status ?? null,
        })),
      pending: pending.map((c) => ({
        id: c.id,
        paidAt: c.paidAt.toISOString(),
        deal: c.deal.name,
        plan: c.plan,
        interval: c.interval,
        installment: c.installment,
        totalCents: c.totalCents,
      })),
    };
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Partner portal</h1>
      <p className="mt-2 text-ink-soft">Sales representatives: portal access, customers and commissions to pay.</p>
      <div className="mt-6">
        <AdminPartnersPanel partners={partners} />
      </div>
    </div>
  );
}
