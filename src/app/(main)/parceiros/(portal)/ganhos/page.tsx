import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { syncPartnerCommissions } from "@/lib/partner-earnings";
import { formatEuro } from "@/lib/partner-commission";
import { getPlan } from "@/lib/plans";

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

const SUB_STATUS: Record<string, string> = {
  active: "Ativo",
  trialing: "Em teste",
  past_due: "Pagamento pendente",
  unpaid: "Não pago",
  canceled: "Cancelado",
  incomplete: "Incompleto",
};

function Stat({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-amber bg-amber/10" : "border-border bg-panel"}`}>
      <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-2xl text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export default async function PartnerEarningsPage() {
  const partner = await getCurrentPartner();
  if (!partner) redirect("/parceiros");

  await syncPartnerCommissions(partner.id);

  const [commissions, customers, wonWithoutAccount] = await Promise.all([
    prisma.partnerCommission.findMany({
      where: { partnerId: partner.id },
      include: { deal: { select: { name: true } } },
      orderBy: { paidAt: "desc" },
    }),
    prisma.partnerDeal.findMany({
      where: { partnerId: partner.id, customerUserId: { not: null } },
      select: { id: true, name: true, customerUser: { select: { subscription: { select: { plan: true, interval: true, status: true } } } }, _count: { select: { commissions: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.partnerDeal.findMany({
      where: { partnerId: partner.id, stage: "won", customerUserId: null },
      select: { id: true, name: true },
    }),
  ]);

  const sum = (list: typeof commissions) => list.reduce((s, c) => s + c.totalCents, 0);
  const pending = commissions.filter((c) => c.status === "pending");
  const paid = commissions.filter((c) => c.status === "paid");
  const now = new Date();
  const thisMonth = commissions.filter((c) => c.paidAt.getFullYear() === now.getFullYear() && c.paidAt.getMonth() === now.getMonth());

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Ganhos</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Extrato parcial: comissões geradas pelos pagamentos já recebidos dos seus clientes.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="A receber" value={formatEuro(sum(pending))} hint={`${pending.length} lançamento(s)`} accent />
        <Stat label="Já recebido" value={formatEuro(sum(paid))} hint={`${paid.length} lançamento(s)`} />
        <Stat label="Este mês" value={formatEuro(sum(thisMonth))} />
        <Stat label="Total acumulado" value={formatEuro(sum(commissions))} />
      </div>

      {wonWithoutAccount.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber/60 bg-amber/10 p-4 text-sm text-ink">
          <p className="font-medium">Vendas sem conta MENUO vinculada</p>
          <p className="mt-1 text-ink-soft">
            Estas vendas ainda não geram comissão. Abra a negociação e informe o e-mail da conta do cliente:{" "}
            {wonWithoutAccount.map((d, i) => (
              <span key={d.id}>
                {i > 0 && ", "}
                <Link href={`/parceiros/negociacoes?deal=${d.id}`} className="text-amber hover:underline">{d.name}</Link>
              </span>
            ))}
          </p>
        </div>
      )}

      <h2 className="mt-8 font-display text-lg text-ink">Extrato</h2>
      <div className="mt-3 overflow-x-auto rounded-lg border border-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Pagamento</th>
              <th className="px-3 py-2 font-medium">Cliente</th>
              <th className="px-3 py-2 font-medium">Plano</th>
              <th className="px-3 py-2 font-medium">Parcela</th>
              <th className="px-3 py-2 text-right font-medium">Base</th>
              <th className="px-3 py-2 text-right font-medium">%</th>
              <th className="px-3 py-2 text-right font-medium">Comissão</th>
              <th className="px-3 py-2 text-right font-medium">Bônus</th>
              <th className="px-3 py-2 text-right font-medium">Total</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {commissions.map((c) => (
              <tr key={c.id}>
                <td className="whitespace-nowrap px-3 py-2 text-ink-soft">{dateFmt.format(c.paidAt)}</td>
                <td className="px-3 py-2 text-ink">{c.deal.name}</td>
                <td className="whitespace-nowrap px-3 py-2 text-ink-soft">
                  {getPlan(c.plan)?.name ?? c.plan} · {c.interval === "annual" ? "anual" : "mensal"}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-ink-soft">{c.interval === "annual" ? "Anual" : `Mensalidade ${c.installment}`}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{formatEuro(c.baseCents)}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{c.rate}%</td>
                <td className="px-3 py-2 text-right text-ink">{formatEuro(c.commissionCents)}</td>
                <td className="px-3 py-2 text-right text-ink">{c.bonusCents ? formatEuro(c.bonusCents) : "—"}</td>
                <td className="px-3 py-2 text-right font-medium text-ink">{formatEuro(c.totalCents)}</td>
                <td className="whitespace-nowrap px-3 py-2">
                  {c.status === "paid" ? (
                    <span className="rounded-full bg-green/15 px-2 py-0.5 text-xs text-green">
                      Pago{c.paidOutAt ? ` em ${dateFmt.format(c.paidOutAt)}` : ""}
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber/15 px-2 py-0.5 text-xs text-navy">A receber</span>
                  )}
                </td>
              </tr>
            ))}
            {commissions.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-6 text-center text-sm text-ink-soft">
                  Nenhuma comissão ainda. Elas aparecem aqui assim que um cliente vinculado paga a primeira mensalidade.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {customers.length > 0 && (
        <>
          <h2 className="mt-8 font-display text-lg text-ink">Seus clientes</h2>
          <div className="mt-3 overflow-x-auto rounded-lg border border-border bg-panel">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2 font-medium">Cliente</th>
                  <th className="px-3 py-2 font-medium">Plano atual</th>
                  <th className="px-3 py-2 font-medium">Assinatura</th>
                  <th className="px-3 py-2 text-right font-medium">Pagamentos com comissão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((d) => {
                  const sub = d.customerUser?.subscription;
                  return (
                    <tr key={d.id}>
                      <td className="px-3 py-2 text-ink">{d.name}</td>
                      <td className="px-3 py-2 text-ink-soft">
                        {sub ? `${getPlan(sub.plan)?.name ?? sub.plan} · ${sub.interval === "annual" ? "anual" : "mensal"}` : "Sem plano"}
                      </td>
                      <td className="px-3 py-2 text-ink-soft">{sub ? SUB_STATUS[sub.status] ?? sub.status : "—"}</td>
                      <td className="px-3 py-2 text-right text-ink-soft">{d._count.commissions}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="mt-6 text-xs text-ink-soft">
        Os valores são calculados sobre o preço de tabela do plano, a cada pagamento confirmado. O repasse é feito pela equipe MENUO e
        aparece aqui como “Pago”.
      </p>
    </div>
  );
}
