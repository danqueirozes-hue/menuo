import { prisma } from "@/lib/prisma";
import { DEMO_ACCOUNT_EMAIL } from "@/lib/demo";

/**
 * Plans and limits (E1). One place decides, for every account, which
 * features are on and which limits apply; screens and APIs ask here instead
 * of checking plan names. Defaults live below; a PlanConfig row in the
 * database overrides prices and any entitlement key, so limits can change
 * without a code release.
 *
 * Keys follow the "Matriz de funcionalidades por plano" of the spec. A
 * null limit means unlimited.
 */

export type PlanCode = "free" | "essential" | "service" | "hospitality" | "groups";
export const PLAN_CODES: PlanCode[] = ["free", "essential", "service", "hospitality", "groups"];
/** Paid plans, cheapest first (upgrade suggestions walk this order). */
export const PAID_PLAN_CODES: PlanCode[] = ["essential", "service", "hospitality", "groups"];

export type Entitlements = {
  qr_code: boolean;
  import_pdf: boolean;
  import_photo: boolean;
  /** AI menu imports per calendar month (null = unlimited). */
  imports_per_month: number | null;
  import_max_photos: number;
  import_max_pdf_mb: number;
  /** PDFs with more pages ask for an upgrade (null = no check). */
  import_max_pdf_pages: number | null;
  /** Imports that find more dishes ask for an upgrade (null = no check). */
  import_max_dishes: number | null;
  /** Menus per establishment (null = unlimited). */
  max_menus: number | null;
  /** Establishments (Groups: one per location paid for). */
  max_establishments: number;
  menu_edit: boolean;
  translation: boolean;
  translation_edit: boolean;
  /** Guests see the translations (Free: the published menu stays in its original language). */
  publish_translations: boolean;
  glossary: boolean;
  allergens: boolean;
  ai_images: boolean;
  pdf_export: boolean;
  remove_branding: boolean;
  call_staff: boolean;
  ordering: boolean;
  kds: boolean;
  /** Thermal printers (0 = none, null = unlimited). */
  printers: number | null;
  stations: boolean;
  spaces: boolean;
  language_report: boolean;
  review_request: boolean;
  human_review: "none" | "paid_extra" | "included";
  central_mgmt: boolean;
};

export type FeatureKey = {
  [K in keyof Entitlements]: Entitlements[K] extends boolean ? K : never;
}[keyof Entitlements];

const FREE: Entitlements = {
  qr_code: true,
  import_pdf: true,
  import_photo: true,
  imports_per_month: 1,
  import_max_photos: 5,
  import_max_pdf_mb: 10,
  import_max_pdf_pages: 20,
  import_max_dishes: 300,
  max_menus: 1,
  max_establishments: 1,
  menu_edit: true,
  // Free uses every dashboard feature; only publishing the translations
  // needs a paid plan (decided 2026-12-28).
  translation: true,
  translation_edit: true,
  publish_translations: false,
  glossary: false,
  allergens: true,
  ai_images: true,
  pdf_export: true,
  remove_branding: false,
  call_staff: false,
  ordering: false,
  kds: false,
  printers: 0,
  stations: false,
  spaces: false,
  language_report: false,
  review_request: false,
  human_review: "none",
  central_mgmt: false,
};

const ESSENTIAL: Entitlements = {
  ...FREE,
  // Fair-use ceiling on AI imports (each one is a paid AI call); the spec
  // lists paid imports as unlimited, so these are generous on purpose.
  imports_per_month: 10,
  import_max_pdf_mb: 20,
  import_max_pdf_pages: null,
  import_max_dishes: null,
  max_menus: 3,
  publish_translations: true,
  remove_branding: true,
  human_review: "paid_extra",
};

const SERVICE: Entitlements = {
  ...ESSENTIAL,
  imports_per_month: 30,
  max_menus: null,
  glossary: true,
  call_staff: true,
  ordering: true,
  kds: true,
  printers: 1,
  language_report: true,
  review_request: true,
};

const HOSPITALITY: Entitlements = {
  ...SERVICE,
  imports_per_month: 50,
  printers: null,
  stations: true,
  spaces: true,
  human_review: "included",
};

const GROUPS: Entitlements = {
  ...SERVICE,
  // Per location: scaled by the number of locations in planForAccount.
  imports_per_month: 30,
  max_establishments: 3,
  central_mgmt: true,
};

type PlanDefaults = { name: string; priceMonthCents: number; priceYearCents: number; entitlements: Entitlements };

/** Annual billing: 10x the monthly price (2 months free). */
export function annualCents(monthCents: number): number {
  return monthCents * 10;
}

export const PLAN_DEFAULTS: Record<PlanCode, PlanDefaults> = {
  free: { name: "Grátis", priceMonthCents: 0, priceYearCents: 0, entitlements: FREE },
  essential: { name: "Essential", priceMonthCents: 990, priceYearCents: annualCents(990), entitlements: ESSENTIAL },
  service: { name: "Service", priceMonthCents: 2990, priceYearCents: annualCents(2990), entitlements: SERVICE },
  hospitality: { name: "Hospitality", priceMonthCents: 4990, priceYearCents: annualCents(4990), entitlements: HOSPITALITY },
  groups: { name: "Grupos", priceMonthCents: 2490, priceYearCents: annualCents(2490), entitlements: GROUPS },
};

/** Groups is sold per location, with a minimum of 3. */
export const GROUPS_MIN_LOCATIONS = 3;

/** Subscriptions bought before the new plans keep their price (in Stripe)
 * and their menu/establishment limits, and get the features of the new
 * equivalent plan (decided 2026-12-28). Old "essential" maps to itself (the
 * new 3-menu limit already exceeds the old 1). Old "hospitality" (€34.90)
 * gets the new Hospitality features; the new plan is billed as
 * "hospitality-v2" so the two prices never get mixed up. */
const LEGACY_PLANS: Record<string, { code: PlanCode; maxMenus: number; maxEstablishments: number }> = {
  business: { code: "essential", maxMenus: 3, maxEstablishments: 1 },
  hospitality: { code: "hospitality", maxMenus: 10, maxEstablishments: 1 },
  "multi-location": { code: "groups", maxMenus: 5, maxEstablishments: 5 },
};

/** Billing keys that differ from the plan code (the 2027 Hospitality is
 * billed as "hospitality-v2"; "hospitality" is the pre-2027 plan). */
const PLAN_KEY_ALIASES: Record<string, PlanCode> = { "hospitality-v2": "hospitality" };

// ---------------------------------------------------------------- catalogue

type PlanRow = { code: string; name: string; priceMonthCents: number; priceYearCents: number; entitlements: unknown };
let cache: { at: number; rows: PlanRow[] } | null = null;
const CACHE_MS = 60_000;

async function planRows(): Promise<PlanRow[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.rows;
  const rows = await prisma.planConfig.findMany().catch(() => [] as PlanRow[]);
  cache = { at: Date.now(), rows };
  return rows;
}

export type PlanInfo = { code: PlanCode; name: string; priceMonthCents: number; priceYearCents: number; entitlements: Entitlements };

/** The plan catalogue: code defaults with database overrides merged in. */
export async function getPlanCatalogue(): Promise<Record<PlanCode, PlanInfo>> {
  const rows = await planRows();
  const out = {} as Record<PlanCode, PlanInfo>;
  for (const code of PLAN_CODES) {
    const d = PLAN_DEFAULTS[code];
    const row = rows.find((r) => r.code === code);
    const overrides = row && row.entitlements && typeof row.entitlements === "object" ? (row.entitlements as Partial<Entitlements>) : {};
    out[code] = {
      code,
      name: row?.name ?? d.name,
      priceMonthCents: row?.priceMonthCents ?? d.priceMonthCents,
      priceYearCents: row?.priceYearCents ?? d.priceYearCents,
      entitlements: { ...d.entitlements, ...overrides },
    };
  }
  return out;
}

// ------------------------------------------------------------------ accounts

type SubscriptionLike = { plan: string; status: string; quantity?: number | null } | null | undefined;

export function isPaidActive(sub: SubscriptionLike): boolean {
  return sub?.status === "active" || sub?.status === "trialing";
}

export type AccountPlan = {
  code: PlanCode;
  name: string;
  /** Old plan key when the account is on a pre-2027 subscription. */
  legacyPlan: string | null;
  /** Locations paid for (Groups); 1 otherwise. */
  quantity: number;
  entitlements: Entitlements;
  /** "br" for the Brazilian operation (no EU allergen list). */
  market?: "eu" | "br";
};

/** Resolves an account's plan and effective limits from its subscription.
 * No active subscription = Free (the menu stays online, in its original
 * language, with MENUO branding). */
export async function planForSubscription(sub: SubscriptionLike): Promise<AccountPlan> {
  const catalogue = await getPlanCatalogue();
  if (!sub || !isPaidActive(sub)) {
    return { code: "free", name: catalogue.free.name, legacyPlan: null, quantity: 1, entitlements: catalogue.free.entitlements };
  }

  const legacy = LEGACY_PLANS[sub.plan];
  const code: PlanCode =
    legacy?.code ?? PLAN_KEY_ALIASES[sub.plan] ?? ((PLAN_CODES as string[]).includes(sub.plan) ? (sub.plan as PlanCode) : "essential");
  const base = catalogue[code];
  const ent: Entitlements = { ...base.entitlements };
  const quantity = Math.max(1, sub.quantity ?? 1);

  if (code === "groups") {
    const locations = Math.max(quantity, legacy ? legacy.maxEstablishments : GROUPS_MIN_LOCATIONS);
    ent.max_establishments = locations;
    if (ent.imports_per_month !== null) ent.imports_per_month *= locations;
    if (ent.printers !== null) ent.printers *= locations;
  }

  // Legacy subscribers never lose a limit they paid for.
  if (legacy) {
    if (ent.max_menus !== null) ent.max_menus = Math.max(ent.max_menus, legacy.maxMenus);
    ent.max_establishments = Math.max(ent.max_establishments, legacy.maxEstablishments);
  }

  return {
    code,
    name: base.name,
    legacyPlan: legacy ? sub.plan : null,
    quantity,
    entitlements: ent,
  };
}

export async function planForUser(userId: string): Promise<AccountPlan> {
  const [sub, user] = await Promise.all([
    prisma.subscription.findUnique({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { market: true, email: true } }),
  ]);
  // The landing page demo has no subscription but must show everything
  // (translations included), like a Hospitality customer.
  if (user?.email === DEMO_ACCOUNT_EMAIL) {
    const demo = (await getPlanCatalogue()).hospitality;
    return { code: "hospitality", name: demo.name, legacyPlan: null, quantity: 1, entitlements: demo.entitlements, market: "eu" };
  }
  const plan = await planForSubscription(sub);
  if (user?.market !== "br") return { ...plan, market: "eu" };
  // Brazil: allergens aren't part of the offer; vegetarian/vegan stay.
  return { ...plan, market: "br", entitlements: { ...plan.entitlements, allergens: false } };
}

/** Cheapest paid plan that turns a feature on (for "Fazer upgrade"). */
export async function minimumPlanFor(feature: FeatureKey): Promise<PlanCode | null> {
  const catalogue = await getPlanCatalogue();
  return PAID_PLAN_CODES.find((c) => catalogue[c].entitlements[feature]) ?? null;
}

/** Name of the cheapest plan with a feature, for "Disponível a partir do plano …". */
export async function minimumPlanName(feature: FeatureKey): Promise<string> {
  const [code, catalogue] = await Promise.all([minimumPlanFor(feature), getPlanCatalogue()]);
  return catalogue[code ?? "essential"].name;
}

/** Where every "Fazer upgrade" button goes. */
export const UPGRADE_HREF = "/dashboard/billing";

// --------------------------------------------------------------- API errors

export type LimitKey = FeatureKey | "max_menus" | "max_establishments" | "imports_per_month" | "import_size";

const NEXT_TIER: Record<PlanCode, PlanCode | null> = {
  free: "essential",
  essential: "service",
  service: "hospitality",
  hospitality: null,
  groups: null,
};

/** Plan to offer in "Fazer upgrade" when a request goes past the plan. */
export async function upgradeTargetFor(feature: LimitKey, current: PlanCode = "free"): Promise<PlanCode | null> {
  if (feature === "max_establishments") return current === "groups" ? null : "groups";
  if (feature === "max_menus" || feature === "imports_per_month" || feature === "import_size") return NEXT_TIER[current];
  return minimumPlanFor(feature);
}

/** Body of the 403 every API returns when a request goes past the plan. */
export async function planLimitBody(feature: LimitKey, message: string, current?: PlanCode) {
  return { error: message, code: "plan_limit", feature, upgradeTo: await upgradeTargetFor(feature, current) };
}

// ---------------------------------------------------------- hidden content

/** After a downgrade nothing is deleted: menus and establishments past the
 * plan's limits are only hidden. The oldest ones stay visible. */
export async function isMenuWithinPlan(
  menu: { id: string; restaurantId: string },
  ownerId: string,
  ent: Pick<Entitlements, "max_menus" | "max_establishments">
): Promise<boolean> {
  const [restaurants, menus] = await Promise.all([
    prisma.restaurant.findMany({ where: { ownerId }, select: { id: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] }),
    ent.max_menus === null
      ? Promise.resolve(null)
      : prisma.menu.findMany({ where: { restaurantId: menu.restaurantId }, select: { id: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] }),
  ]);
  const r = restaurants.findIndex((x) => x.id === menu.restaurantId);
  if (r < 0 || r >= ent.max_establishments) return false;
  if (menus && ent.max_menus !== null) {
    const m = menus.findIndex((x) => x.id === menu.id);
    if (m < 0 || m >= ent.max_menus) return false;
  }
  return true;
}

// -------------------------------------------------------------- usage meter

/** Calendar month in UTC, e.g. "2026-12". */
export function usagePeriod(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export async function getUsage(userId: string, key: string, period = usagePeriod()): Promise<number> {
  const row = await prisma.usageCounter.findUnique({ where: { userId_key_period: { userId, key, period } } });
  return row?.count ?? 0;
}

export async function incrementUsage(userId: string, key: string, by = 1, period = usagePeriod()): Promise<void> {
  await prisma.usageCounter.upsert({
    where: { userId_key_period: { userId, key, period } },
    create: { userId, key, period, count: Math.max(0, by) },
    update: { count: { increment: by } },
  });
  if (by < 0) {
    await prisma.usageCounter.updateMany({ where: { userId, key, period, count: { lt: 0 } }, data: { count: 0 } });
  }
}
