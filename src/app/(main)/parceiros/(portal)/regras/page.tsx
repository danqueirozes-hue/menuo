import { ANNUAL_RATE, BONUS_CENTS, MONTHLY_TIERS, formatEuro, simulate } from "@/lib/partner-commission";
import { PLAN_ORDER, PLANS, priceCentsFor } from "@/lib/plans";
import { CommissionSimulator } from "@/components/partner/CommissionSimulator";

function tierLabel(t: { from: number; to: number }) {
  return t.from === t.to ? `Mensalidade ${t.from}` : `Mensalidades ${t.from} a ${t.to}`;
}

export default function PartnerRulesPage() {
  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Regras de comissão</h1>
      <p className="mt-1 text-sm text-ink-soft">A comissão é paga sobre pagamentos efetivamente recebidos dos seus clientes.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-panel p-5">
          <h2 className="font-display text-lg text-ink">Planos mensais</h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-border">
              {MONTHLY_TIERS.map((t) => (
                <tr key={t.from}>
                  <td className="py-2 text-ink">{tierLabel(t)}</td>
                  <td className="py-2 text-right font-medium text-ink">{t.rate}%</td>
                </tr>
              ))}
              <tr>
                <td className="py-2 text-ink-soft">A partir da 13ª mensalidade</td>
                <td className="py-2 text-right text-ink-soft">—</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-xs text-ink-soft">Percentual sobre o valor da mensalidade do plano.</p>
        </section>

        <section className="rounded-xl border border-border bg-panel p-5">
          <h2 className="font-display text-lg text-ink">Planos anuais</h2>
          <p className="mt-3 text-3xl font-display text-ink">{ANNUAL_RATE}%</p>
          <p className="mt-1 text-sm text-ink-soft">do valor do plano anual, pago uma vez sobre o primeiro pagamento anual.</p>
        </section>

        <section className="rounded-xl border border-border bg-panel p-5 lg:col-span-2">
          <h2 className="font-display text-lg text-ink">Bônus por venda</h2>
          <p className="mt-1 text-sm text-ink-soft">Pago junto com a comissão do primeiro pagamento do cliente.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-ink-soft">
                <tr>
                  <th className="py-2 font-medium">Plano</th>
                  <th className="py-2 text-right font-medium">Preço mensal</th>
                  <th className="py-2 text-right font-medium">Bônus mensal</th>
                  <th className="py-2 text-right font-medium">Preço anual</th>
                  <th className="py-2 text-right font-medium">Bônus anual</th>
                  <th className="py-2 text-right font-medium">Ganho em 12 meses (mensal)</th>
                  <th className="py-2 text-right font-medium">Ganho (anual)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PLAN_ORDER.map((k) => {
                  const p = PLANS[k];
                  const monthly = simulate(k, "monthly", 12).at(-1)?.cumulativeCents ?? 0;
                  const annual = simulate(k, "annual", 1).at(-1)?.cumulativeCents ?? 0;
                  return (
                    <tr key={k}>
                      <td className="py-2 text-ink">{p.name}</td>
                      <td className="py-2 text-right text-ink-soft">{formatEuro(priceCentsFor(p, "monthly"))}</td>
                      <td className="py-2 text-right text-ink">{BONUS_CENTS.monthly[k] ? formatEuro(BONUS_CENTS.monthly[k]) : "—"}</td>
                      <td className="py-2 text-right text-ink-soft">{formatEuro(priceCentsFor(p, "annual"))}</td>
                      <td className="py-2 text-right text-ink">{BONUS_CENTS.annual[k] ? formatEuro(BONUS_CENTS.annual[k]) : "—"}</td>
                      <td className="py-2 text-right font-medium text-ink">{formatEuro(monthly)}</td>
                      <td className="py-2 text-right font-medium text-ink">{formatEuro(annual)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-panel p-5 lg:col-span-2">
          <h2 className="font-display text-lg text-ink">Cancelamentos e condições</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink">
            <li>A comissão só é gerada <strong>após o pagamento</strong> do cliente. O período de teste grátis não gera comissão.</li>
            <li>Cliente que cancela <strong>antes do primeiro pagamento</strong>: sem comissão e sem bônus.</li>
            <li>
              Cliente que cancela <strong>depois de pagar</strong>: você mantém o que já foi gerado e deixa de receber a recorrência a partir dali.
            </li>
            <li>Pagamentos estornados ou reembolsados deixam de gerar comissão.</li>
            <li>
              A venda precisa estar vinculada à conta MENUO do cliente (no card da negociação). Clientes que já pagavam antes da negociação
              ser criada não geram comissão.
            </li>
            <li>Os valores são calculados sobre o preço de tabela do plano, sem impostos.</li>
          </ul>
        </section>
      </div>

      <h2 className="mt-10 font-display text-2xl text-ink">Simulador</h2>
      <p className="mt-1 text-sm text-ink-soft">Veja quanto você ganha por cliente, conforme o plano e por quanto tempo ele permanece.</p>
      <div className="mt-4">
        <CommissionSimulator />
      </div>
    </div>
  );
}
