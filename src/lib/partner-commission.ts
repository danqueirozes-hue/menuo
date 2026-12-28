import { getPlan, priceCentsFor, type BillingInterval, type PlanKey, type SellablePlanKey } from "@/lib/plans";

/** Partner (representative) commission rules — the single source used by the
 * earnings sync, the rules page and the simulator. Client-safe (no Prisma).
 *
 * Earned only on payments actually received for the customer:
 * - Monthly plans: payment 1 → 100%, 2–3 → 50%, 4–6 → 40%, 7–12 → 30% of the
 *   plan's monthly price; nothing from payment 13 on.
 * - Annual plans: 40% of the annual price, on the first annual payment.
 * - One-off bonus with the customer's first payment, by plan and interval.
 * - Canceled before the first payment: nothing. Canceled later: no further
 *   payments, so no further commission. */

export type DealStage = "lead" | "contacted" | "negotiating" | "proposal" | "trial" | "won" | "lost";

/** Pipeline columns, in order ("lost" is kept out of the board). New deals
 * (picked from the leads list or assigned by a portal admin) start at "lead". */
export const PIPELINE_STAGES: { key: Exclude<DealStage, "lost">; label: string }[] = [
  { key: "lead", label: "Lead" },
  { key: "contacted", label: "Contato feito" },
  { key: "negotiating", label: "Em negociação" },
  { key: "proposal", label: "Proposta" },
  { key: "trial", label: "Período teste" },
  { key: "won", label: "Venda faturada" },
];

export const DEAL_STAGES: DealStage[] = ["lead", "contacted", "negotiating", "proposal", "trial", "won", "lost"];

export const MONTHLY_TIERS: { from: number; to: number; rate: number }[] = [
  { from: 1, to: 1, rate: 100 },
  { from: 2, to: 3, rate: 50 },
  { from: 4, to: 6, rate: 40 },
  { from: 7, to: 12, rate: 30 },
];

export const ANNUAL_RATE = 40;

export const BONUS_CENTS: Record<BillingInterval, Record<PlanKey, number>> = {
  // 2027 plans. TODO(review): bonus values for Service, Hospitality and
  // Grupos are placeholders pending the owner's decision.
  monthly: { essential: 0, service: 1000, "hospitality-v2": 1500, groups: 1500, business: 500, hospitality: 1000, "multi-location": 1500 },
  annual: { essential: 0, service: 1500, "hospitality-v2": 2000, groups: 2000, business: 1000, hospitality: 1500, "multi-location": 2000 },
};

/** Rate (%) for the n-th monthly payment (1-based); 0 after the 12th. */
export function monthlyRate(n: number): number {
  return MONTHLY_TIERS.find((t) => n >= t.from && n <= t.to)?.rate ?? 0;
}

export type CommissionLine = {
  baseCents: number;
  rate: number;
  commissionCents: number;
  bonusCents: number;
  totalCents: number;
};

/** Commission on one payment. `rate` is decided by the caller (installment
 * rules); the bonus only goes with the customer's first payment. */
export function commissionLine(
  plan: string,
  interval: BillingInterval,
  rate: number,
  withBonus: boolean,
  quantity?: number
): CommissionLine | null {
  const p = getPlan(plan);
  if (!p) return null;
  // Per-location plans: list price × locations (at least the minimum).
  const baseCents = priceCentsFor(p, interval, p.perLocation ? (quantity ?? p.minQuantity ?? 1) : undefined);
  const commissionCents = Math.round((baseCents * rate) / 100);
  const bonusCents = withBonus ? BONUS_CENTS[interval][p.key] : 0;
  return { baseCents, rate, commissionCents, bonusCents, totalCents: commissionCents + bonusCents };
}

export type SimulationRow = CommissionLine & { installment: number; label: string; cumulativeCents: number };

/** What a partner earns for one customer on `plan`/`interval` who pays
 * `paidPayments` times (monthly: number of monthly payments; annual: 0 or 1). */
export function simulate(plan: PlanKey, interval: BillingInterval, paidPayments: number): SimulationRow[] {
  const rows: SimulationRow[] = [];
  let cumulative = 0;
  if (interval === "annual") {
    if (paidPayments < 1) return rows;
    const line = commissionLine(plan, "annual", ANNUAL_RATE, true)!;
    cumulative += line.totalCents;
    rows.push({ ...line, installment: 1, label: "Pagamento anual", cumulativeCents: cumulative });
    return rows;
  }
  for (let n = 1; n <= Math.min(paidPayments, 12); n++) {
    const line = commissionLine(plan, "monthly", monthlyRate(n), n === 1)!;
    cumulative += line.totalCents;
    rows.push({ ...line, installment: n, label: `Mensalidade ${n}`, cumulativeCents: cumulative });
  }
  return rows;
}

/** Sales mix for the projection: how many of each plan, per interval. */
export type SalesMix = Record<BillingInterval, Record<SellablePlanKey, number>>;

export type ProjectionRow = {
  month: number;
  newSales: number;
  /** Customers paying a monthly commission-bearing installment this month. */
  payingCustomers: number;
  commissionCents: number;
  bonusCents: number;
  totalCents: number;
  cumulativeCents: number;
};

/** Month-by-month earnings for a mix of sales. `repeat`: the same sales are
 * made again every month (otherwise only in month 1). `retention`: how many
 * monthly payments each monthly customer makes before canceling (1–12+). */
export function project(mix: SalesMix, { months, repeat, retention }: { months: number; repeat: boolean; retention: number }): ProjectionRow[] {
  const rows: ProjectionRow[] = [];
  const salesPerCohort = Object.values(mix).reduce((s, byPlan) => s + Object.values(byPlan).reduce((a, n) => a + n, 0), 0);
  let cumulative = 0;
  for (let month = 1; month <= months; month++) {
    let commission = 0;
    let bonus = 0;
    let paying = 0;
    const lastCohort = repeat ? month : 1;
    for (let cohort = 1; cohort <= lastCohort; cohort++) {
      const age = month - cohort + 1; // payment number for this cohort
      for (const [plan, qty] of Object.entries(mix.monthly) as [SellablePlanKey, number][]) {
        if (!qty || age > retention) continue;
        const line = commissionLine(plan, "monthly", monthlyRate(age), age === 1)!;
        if (line.commissionCents > 0) paying += qty;
        commission += line.commissionCents * qty;
        bonus += line.bonusCents * qty;
      }
      if (age === 1) {
        for (const [plan, qty] of Object.entries(mix.annual) as [SellablePlanKey, number][]) {
          if (!qty) continue;
          const line = commissionLine(plan, "annual", ANNUAL_RATE, true)!;
          paying += qty;
          commission += line.commissionCents * qty;
          bonus += line.bonusCents * qty;
        }
      }
    }
    cumulative += commission + bonus;
    rows.push({
      month,
      newSales: month === 1 || repeat ? salesPerCohort : 0,
      payingCustomers: paying,
      commissionCents: commission,
      bonusCents: bonus,
      totalCents: commission + bonus,
      cumulativeCents: cumulative,
    });
  }
  return rows;
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function stageLabel(stage: string): string {
  return PIPELINE_STAGES.find((s) => s.key === stage)?.label ?? (stage === "lost" ? "Perdida" : stage);
}

const regionNames = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["pt-BR"], { type: "region" }) : null;

/** Country name in Portuguese from an ISO code ("IT" → "Itália"). */
export function countryName(code: string | null | undefined): string {
  if (!code) return "";
  try {
    return regionNames?.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}
