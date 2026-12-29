/** Plans as sold and billed (Stripe metadata and Subscription.plan keys).
 * What each plan unlocks lives in src/lib/entitlements.ts; this file only
 * knows names and prices, so client components can import it.
 *
 * Since the 2027 plans: Grátis (no subscription) · Essential · Service ·
 * Hospitality · Grupos (per location, minimum 3). Pre-2027 keys stay valid
 * for the customers on them, at the price they signed up for. */
export type SellablePlanKey = "essential" | "service" | "hospitality-v2" | "groups";
export type LegacyPlanKey = "business" | "hospitality" | "multi-location";
export type PlanKey = SellablePlanKey | LegacyPlanKey;
export type BillingInterval = "monthly" | "annual";
/** EUR for Europe; BRL for the Brazilian market (User.market = "br"). */
export type Currency = "EUR" | "BRL";
export type Market = "eu" | "br";

export function marketCurrency(market: string | null | undefined): Currency {
  return market === "br" ? "BRL" : "EUR";
}

export type Plan = {
  key: PlanKey;
  name: string;
  priceCents: number; // monthly price, in cents (per location when perLocation)
  /** Grupos: priced per location, with a minimum number of locations. */
  perLocation?: boolean;
  minQuantity?: number;
  /** Shows "From €X" (legacy Multi-location). */
  isFromPrice?: boolean;
  /** No longer sold; kept for the customers on it. */
  legacy?: boolean;
};

export const PLANS: Record<PlanKey, Plan> = {
  essential: { key: "essential", name: "Essential", priceCents: 990 },
  service: { key: "service", name: "Service", priceCents: 2990 },
  "hospitality-v2": { key: "hospitality-v2", name: "Hospitality", priceCents: 4990 },
  groups: { key: "groups", name: "Groups", priceCents: 2490, perLocation: true, minQuantity: 3 },
  business: { key: "business", name: "Business", priceCents: 1990, legacy: true },
  hospitality: { key: "hospitality", name: "Hospitality", priceCents: 3490, legacy: true },
  "multi-location": { key: "multi-location", name: "Multi-location", priceCents: 6990, isFromPrice: true, legacy: true },
};

/** Brazilian monthly prices, in centavos (only the plans sold there). */
const BRL_PRICE_CENTS: Partial<Record<PlanKey, number>> = {
  essential: 4990,
  service: 13990,
  "hospitality-v2": 21990,
  groups: 9990,
};

/** Plans on sale, in display order. */
export const PLAN_ORDER: SellablePlanKey[] = ["essential", "service", "hospitality-v2", "groups"];
/** Every key a subscription can carry (admin, partner deals). */
export const ALL_PLAN_KEYS: PlanKey[] = [...PLAN_ORDER, "business", "hospitality", "multi-location"];

export function getPlan(key: string): Plan | null {
  return (PLANS as Record<string, Plan>)[key] ?? null;
}

export function isSellablePlan(key: string): key is SellablePlanKey {
  return (PLAN_ORDER as string[]).includes(key);
}

/** Annual: 10x the monthly price (2 months free), on every plan. Per-location
 * plans multiply by quantity. */
/** quantity: locations on a per-location plan (at least its minimum); omitted = the price of one location. */
export function priceCentsFor(plan: Plan, interval: BillingInterval, quantity?: number, currency: Currency = "EUR"): number {
  const units = plan.perLocation && quantity !== undefined ? Math.max(quantity, plan.minQuantity ?? 1) : 1;
  const base = currency === "BRL" ? (BRL_PRICE_CENTS[plan.key] ?? plan.priceCents) : plan.priceCents;
  const monthly = base * units;
  if (interval === "monthly") return monthly;
  return monthly * 10;
}

function formatAmount(cents: number): string {
  const amount = cents / 100;
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export type PriceLabels = {
  /** BCP 47 locale used to format the amount (e.g. "pt-PT"). Omit for "€9.90". */
  locale?: string;
  from: string;
  perMonth: string;
  perYear: string;
  /** Grupos: "/location". */
  perLocation?: string;
  /** Defaults to EUR. */
  currency?: Currency;
};

const DEFAULT_PRICE_LABELS: PriceLabels = { from: "From", perMonth: "/mo", perYear: "/yr", perLocation: " per location" };

export function formatPlanPrice(
  plan: Plan,
  interval: BillingInterval,
  labels: PriceLabels = DEFAULT_PRICE_LABELS
): string {
  const currency = labels.currency ?? "EUR";
  const cents = priceCentsFor(plan, interval, undefined, currency);
  const prefix = plan.isFromPrice ? `${labels.from} ` : "";
  const suffix = (plan.perLocation ? (labels.perLocation ?? "") : "") + (interval === "annual" ? labels.perYear : labels.perMonth);
  const amount = labels.locale
    ? new Intl.NumberFormat(labels.locale, {
        style: "currency",
        currency,
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
      }).format(cents / 100)
    : currency === "BRL"
      ? `R$ ${formatAmount(cents)}`
      : `€${formatAmount(cents)}`;
  return `${prefix}${amount}${suffix}`;
}
