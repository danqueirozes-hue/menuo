import Stripe from "stripe";
import type { PlanKey, BillingInterval, SellablePlanKey, Market } from "@/lib/plans";

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key);
  return client;
}

export function hasStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

// 2027 plans: new Stripe prices (annual = 10x monthly). The pre-2027 prices
// (STRIPE_PRICE_ESSENTIAL, _BUSINESS, _HOSPITALITY, _MULTI_LOCATION and
// their _ANNUAL) stay in Stripe for the customers on them; they're only read
// to recognise those subscriptions.
const PRICE_ENV_VAR: Record<BillingInterval, Record<SellablePlanKey, string>> = {
  monthly: {
    essential: "STRIPE_PRICE_V2_ESSENTIAL",
    service: "STRIPE_PRICE_V2_SERVICE",
    "hospitality-v2": "STRIPE_PRICE_V2_HOSPITALITY",
    groups: "STRIPE_PRICE_V2_GROUPS",
  },
  annual: {
    essential: "STRIPE_PRICE_V2_ESSENTIAL_ANNUAL",
    service: "STRIPE_PRICE_V2_SERVICE_ANNUAL",
    "hospitality-v2": "STRIPE_PRICE_V2_HOSPITALITY_ANNUAL",
    groups: "STRIPE_PRICE_V2_GROUPS_ANNUAL",
  },
};

// Brazilian market (BRL), same plans and the same 10x annual rule.
const BR_PRICE_ENV_VAR: Record<BillingInterval, Record<SellablePlanKey, string>> = {
  monthly: {
    essential: "STRIPE_PRICE_BR_ESSENTIAL",
    service: "STRIPE_PRICE_BR_SERVICE",
    "hospitality-v2": "STRIPE_PRICE_BR_HOSPITALITY",
    groups: "STRIPE_PRICE_BR_GROUPS",
  },
  annual: {
    essential: "STRIPE_PRICE_BR_ESSENTIAL_ANNUAL",
    service: "STRIPE_PRICE_BR_SERVICE_ANNUAL",
    "hospitality-v2": "STRIPE_PRICE_BR_HOSPITALITY_ANNUAL",
    groups: "STRIPE_PRICE_BR_GROUPS_ANNUAL",
  },
};

const LEGACY_PRICE_ENV_VAR: Record<string, { plan: PlanKey; interval: BillingInterval }> = {
  STRIPE_PRICE_ESSENTIAL: { plan: "essential", interval: "monthly" },
  STRIPE_PRICE_ESSENTIAL_ANNUAL: { plan: "essential", interval: "annual" },
  STRIPE_PRICE_BUSINESS: { plan: "business", interval: "monthly" },
  STRIPE_PRICE_BUSINESS_ANNUAL: { plan: "business", interval: "annual" },
  STRIPE_PRICE_HOSPITALITY: { plan: "hospitality", interval: "monthly" },
  STRIPE_PRICE_HOSPITALITY_ANNUAL: { plan: "hospitality", interval: "annual" },
  STRIPE_PRICE_MULTI_LOCATION: { plan: "multi-location", interval: "monthly" },
  STRIPE_PRICE_MULTI_LOCATION_ANNUAL: { plan: "multi-location", interval: "annual" },
};

export function getStripePriceId(plan: SellablePlanKey, interval: BillingInterval, market: Market = "eu"): string | null {
  const table = market === "br" ? BR_PRICE_ENV_VAR : PRICE_ENV_VAR;
  return process.env[table[interval][plan]] || null;
}

/** Which plan a Stripe price belongs to (new or pre-2027), e.g. after a
 * scheduled downgrade switches the subscription's price. */
export function planForStripePrice(priceId: string): { plan: PlanKey; interval: BillingInterval } | null {
  for (const table of [PRICE_ENV_VAR, BR_PRICE_ENV_VAR]) {
    for (const interval of ["monthly", "annual"] as const) {
      for (const [plan, env] of Object.entries(table[interval]) as [SellablePlanKey, string][]) {
        if (process.env[env] && process.env[env] === priceId) return { plan, interval };
      }
    }
  }
  for (const [env, v] of Object.entries(LEGACY_PRICE_ENV_VAR)) {
    if (process.env[env] && process.env[env] === priceId) return v;
  }
  return null;
}
