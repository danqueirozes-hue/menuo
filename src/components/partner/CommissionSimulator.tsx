"use client";

import { useMemo, useState } from "react";
import { formatEuro, simulate } from "@/lib/partner-commission";
import { PLAN_ORDER, PLANS, type BillingInterval, type PlanKey } from "@/lib/plans";

const inputCls = "w-full rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none";
const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-ink-soft";

export function CommissionSimulator() {
  const [plan, setPlan] = useState<PlanKey>("business");
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [months, setMonths] = useState(12);
  const [customers, setCustomers] = useState(1);

  const rows = useMemo(() => simulate(plan, interval, interval === "annual" ? 1 : months), [plan, interval, months]);
  const perCustomer = rows.at(-1)?.cumulativeCents ?? 0;
  const qty = Math.max(1, Math.min(1000, customers || 1));

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <div className="space-y-4 rounded-xl border border-border bg-panel p-5">
        <div>
          <label className={labelCls}>Plano</label>
          <select value={plan} onChange={(e) => setPlan(e.target.value as PlanKey)} className={inputCls}>
            {PLAN_ORDER.map((k) => (
              <option key={k} value={k}>{PLANS[k].name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Pagamento</label>
          <div className="inline-flex w-full rounded-full border border-border p-1 text-sm">
            {(["monthly", "annual"] as const).map((i) => (
              <button
                key={i}
                onClick={() => setInterval(i)}
                className={`flex-1 rounded-full px-3 py-1.5 ${interval === i ? "bg-navy text-paper" : "text-ink"}`}
              >
                {i === "monthly" ? "Mensal" : "Anual"}
              </button>
            ))}
          </div>
        </div>
        {interval === "monthly" && (
          <div>
            <label className={labelCls}>Mensalidades pagas: {months}</label>
            <input type="range" min={1} max={12} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full accent-amber" />
            <p className="mt-1 text-xs text-ink-soft">Simule um cancelamento: a comissão para após a última mensalidade paga.</p>
          </div>
        )}
        <div>
          <label className={labelCls}>Quantidade de clientes</label>
          <input type="number" min={1} max={1000} value={customers} onChange={(e) => setCustomers(Number(e.target.value))} className={inputCls} />
        </div>
        <div className="rounded-lg bg-amber/10 p-4">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Por cliente</p>
          <p className="font-display text-2xl text-ink">{formatEuro(perCustomer)}</p>
          {qty > 1 && (
            <>
              <p className="mt-3 text-xs uppercase tracking-wide text-ink-soft">{qty} clientes</p>
              <p className="font-display text-2xl text-ink">{formatEuro(perCustomer * qty)}</p>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Pagamento</th>
              <th className="px-3 py-2 text-right font-medium">Valor do plano</th>
              <th className="px-3 py-2 text-right font-medium">%</th>
              <th className="px-3 py-2 text-right font-medium">Comissão</th>
              <th className="px-3 py-2 text-right font-medium">Bônus</th>
              <th className="px-3 py-2 text-right font-medium">Acumulado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.installment}>
                <td className="px-3 py-2 text-ink">{r.label}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{formatEuro(r.baseCents)}</td>
                <td className="px-3 py-2 text-right text-ink-soft">{r.rate}%</td>
                <td className="px-3 py-2 text-right text-ink">{formatEuro(r.commissionCents)}</td>
                <td className="px-3 py-2 text-right text-ink">{r.bonusCents ? formatEuro(r.bonusCents) : "—"}</td>
                <td className="px-3 py-2 text-right font-medium text-ink">{formatEuro(r.cumulativeCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
