"use client";

import { useMemo, useState } from "react";
import { formatEuro, project, type SalesMix } from "@/lib/partner-commission";
import { PLAN_ORDER, PLANS, formatPlanPrice, type BillingInterval, type PlanKey } from "@/lib/plans";

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";
const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-ink-soft";
const PRICE_LABELS = { locale: "pt-PT", from: "A partir de", perMonth: "/mês", perYear: "/ano" };

const initialMix = (): SalesMix => ({
  monthly: { essential: 0, business: 2, hospitality: 1, "multi-location": 0 },
  annual: { essential: 0, business: 1, hospitality: 0, "multi-location": 0 },
});

function Stat({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-amber bg-amber/10" : "border-border bg-panel"}`}>
      <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-2xl text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export function CommissionSimulator() {
  const [mix, setMix] = useState<SalesMix>(initialMix);
  const [repeat, setRepeat] = useState(true);
  const [months, setMonths] = useState(12);
  const [retention, setRetention] = useState(12);

  const rows = useMemo(() => project(mix, { months, repeat, retention }), [mix, months, repeat, retention]);
  const total = rows.at(-1)?.cumulativeCents ?? 0;
  const best = rows.reduce((m, r) => Math.max(m, r.totalCents), 0);
  const avg = rows.length ? Math.round(total / rows.length) : 0;
  const salesCount = rows[0]?.newSales ?? 0;

  function setQty(interval: BillingInterval, plan: PlanKey, value: string) {
    const n = Math.max(0, Math.min(999, Math.floor(Number(value) || 0)));
    setMix((m) => ({ ...m, [interval]: { ...m[interval], [plan]: n } }));
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="overflow-x-auto rounded-xl border border-border bg-panel p-5">
          <p className="text-sm font-medium text-ink">{repeat ? "Planos vendidos por mês" : "Planos vendidos (uma vez, no mês 1)"}</p>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-xs text-ink-soft">
              <tr>
                <th className="pb-2 font-medium">Plano</th>
                <th className="pb-2 font-medium">Mensal</th>
                <th className="pb-2 font-medium">Anual</th>
              </tr>
            </thead>
            <tbody>
              {PLAN_ORDER.map((k) => (
                <tr key={k}>
                  <td className="py-1.5 pr-3 text-ink">{PLANS[k].name}</td>
                  {(["monthly", "annual"] as const).map((i) => (
                    <td key={i} className="py-1.5 pr-3">
                      <input
                        type="number"
                        min={0}
                        max={999}
                        inputMode="numeric"
                        aria-label={`${PLANS[k].name} ${i === "monthly" ? "mensal" : "anual"}`}
                        value={mix[i][k]}
                        onChange={(e) => setQty(i, k, e.target.value)}
                        className={`${inputCls} max-w-24`}
                      />
                      <p className="mt-0.5 text-[11px] text-ink-soft">{formatPlanPrice(PLANS[k], i, PRICE_LABELS)}</p>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-panel p-5">
          <div>
            <label className={labelCls}>Frequência das vendas</label>
            <div className="inline-flex w-full rounded-full border border-border p-1 text-sm">
              {[
                { v: true, l: "Todo mês" },
                { v: false, l: "Só no mês 1" },
              ].map((o) => (
                <button
                  key={o.l}
                  onClick={() => setRepeat(o.v)}
                  className={`flex-1 rounded-full px-3 py-1.5 ${repeat === o.v ? "bg-navy text-paper" : "text-ink"}`}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={labelCls}>Período</label>
            <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputCls}>
              {[6, 12, 18, 24].map((m) => (
                <option key={m} value={m}>{m} meses</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>
              Clientes mensais ficam: {retention >= 12 ? "12 meses ou mais" : `${retention} ${retention === 1 ? "mês" : "meses"}`}
            </label>
            <input type="range" min={1} max={12} value={retention} onChange={(e) => setRetention(Number(e.target.value))} className="w-full accent-amber" />
            <p className="mt-1 text-xs text-ink-soft">Simule cancelamentos: a comissão para após a última mensalidade paga.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Total em ${months} meses`} value={formatEuro(total)} accent />
        <Stat label="Média por mês" value={formatEuro(avg)} />
        <Stat label="Melhor mês" value={formatEuro(best)} />
        <Stat label="Mês 1" value={formatEuro(rows[0]?.totalCents ?? 0)} hint={`${salesCount} venda(s)`} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Mês</th>
              <th className="px-3 py-2 text-right font-medium">Novas vendas</th>
              <th className="px-3 py-2 text-right font-medium">Clientes gerando comissão</th>
              <th className="px-3 py-2 text-right font-medium">Comissões</th>
              <th className="px-3 py-2 text-right font-medium">Bônus</th>
              <th className="px-3 py-2 text-right font-medium">Ganho no mês</th>
              <th className="px-3 py-2 text-right font-medium">Acumulado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.month}>
                <td className="px-3 py-2 text-ink">Mês {r.month}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{r.newSales || "—"}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{r.payingCustomers}</td>
                <td className="px-3 py-2 text-right text-ink">{formatEuro(r.commissionCents)}</td>
                <td className="px-3 py-2 text-right text-ink">{r.bonusCents ? formatEuro(r.bonusCents) : "—"}</td>
                <td className="px-3 py-2 text-right font-medium text-ink">{formatEuro(r.totalCents)}</td>
                <td className="px-3 py-2 text-right font-medium text-ink">{formatEuro(r.cumulativeCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-soft">
        Estimativa com base nas regras de comissão. Planos anuais geram comissão uma vez, no mês da venda. Mensalidades a partir da 13ª
        não geram comissão.
      </p>
    </div>
  );
}
