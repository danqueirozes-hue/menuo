import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { PUBLISH_RETURN_PATH } from "@/lib/publish-return";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlan, marketCurrency, PLAN_ORDER, PLANS, priceCentsFor, type BillingInterval, type Currency, type Market, type SellablePlanKey } from "@/lib/plans";
import { getStripe, getStripePriceId } from "@/lib/stripe";
import { getAccountLocale } from "@/lib/request-locale";
import type { SiteLocale } from "@/lib/landing-content";

// Shown above Checkout's pay button, next to Stripe's optional "purchasing as
// a business" tax ID field (MENUO sells B2B: the VAT number makes the
// invoice a reverse-charge one, see the webhook).
const TAX_ID_HINT: Record<SiteLocale, string> = {
  en: "Buying for your business? Add your VAT number to get the invoice issued to your company.",
  it: "Acquisti per la tua attività? Inserisci la Partita IVA per ricevere la fattura intestata alla tua attività.",
  pt: "Compra para a sua empresa? Indique o NIF para receber a fatura em nome da empresa.",
  es: "¿Compras para tu negocio? Añade tu NIF/CIF para recibir la factura a nombre de tu empresa.",
  fr: "Vous achetez pour votre entreprise ? Indiquez votre numéro de TVA pour recevoir la facture à son nom.",
  de: "Kaufen Sie für Ihr Unternehmen? Geben Sie Ihre USt-IdNr. an, um die Rechnung auf Ihre Firma zu erhalten.",
  br: "Comprando para sua empresa? Informe o CNPJ para receber a fatura em nome da empresa.",
};

// Only ever offered once per customer: gated below on the account not
// already having a Stripe customer, so canceling and resubscribing doesn't
// grant a fresh trial every time.
const TRIAL_PERIOD_DAYS = 14;

const schema = z.object({
  plan: z.enum(PLAN_ORDER as [string, ...string[]]),
  interval: z.enum(["monthly", "annual"]).default("monthly"),
  /** Grupos: number of locations (minimum 3). */
  quantity: z.number().int().min(1).max(99).default(1),
  // Dashboard path to land on after checkout — the publish page, which then
  // publishes on its own. Only our own publish pages are accepted.
  next: z
    .string()
    .regex(PUBLISH_RETURN_PATH)
    .optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  const planKey = parsed.data.plan as SellablePlanKey;
  const plan = PLANS[planKey];
  const { interval, next } = parsed.data;
  const quantity = plan.perLocation ? Math.max(parsed.data.quantity, plan.minQuantity ?? 1) : 1;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const stripe = getStripe();
  const account = await prisma.user.findUnique({ where: { id: userId }, select: { market: true } });
  const market: Market = account?.market === "br" ? "br" : "eu";
  const currency = marketCurrency(market);
  const priceId = getStripePriceId(planKey, interval, market);

  if (stripe && !priceId) {
    // Live Stripe but this price isn't configured: never fall back to the
    // free dev activation below.
    console.error(`[checkout] missing Stripe price for ${planKey}/${interval} (${market})`);
    return NextResponse.json({ error: "This plan isn't available yet." }, { status: 503 });
  }

  if (!stripe || !priceId) {
    // No payment processor configured yet: activate the subscription
    // directly so the rest of the product (publish gating, plan limits) can
    // be built and tested end-to-end. Clearly a dev-only bypass — swap in
    // real Stripe keys + price IDs to replace this with real billing.
    await prisma.subscription.upsert({
      where: { userId },
      create: { userId, plan: plan.key, interval, quantity, status: "active" },
      update: { plan: plan.key, interval, quantity, status: "active", scheduledPlan: null, scheduledAt: null },
    });
    return NextResponse.json({ devMode: true, url: next ? `${siteUrl}${next}` : `${siteUrl}/dashboard/billing?activated=1` });
  }

  const existing = await prisma.subscription.findUnique({ where: { userId } });

  // Already subscribed: change the plan on the same Stripe subscription
  // instead of opening a second one. Upgrades apply now (prorated);
  // downgrades wait for the end of the period that's already paid.
  if (existing?.stripeSubscriptionId && (existing.status === "active" || existing.status === "trialing")) {
    const result = await changePlan(stripe, existing, planKey, interval, quantity, priceId, currency);
    return NextResponse.json({ devMode: false, changed: true, ...result });
  }

  const locale = await getAccountLocale(market);
  const isFirstTimeCustomer = !existing?.stripeCustomerId;
  // Pix (Pix Automático) is offered only to Brazilian accounts on annual
  // plans; everyone else never sees it. The mandate covers the yearly charge.
  const pixAnnual = market === "br" && interval === "annual";
  const pixParams: Partial<Stripe.Checkout.SessionCreateParams> = pixAnnual
    ? {
        // Listed explicitly: Stripe's dynamic payment methods don't offer
        // Pix on subscriptions. In subscription mode the mandate only takes
        // the maximum amount and the schedule (amount_type/reference are
        // rejected), tested against the live account on 2026-12-30.
        payment_method_types: ["card", "pix"],
        payment_method_options: {
          pix: {
            mandate_options: {
              amount: priceCentsFor(plan, interval, quantity, currency),
              payment_schedule: "yearly",
            },
          },
        },
      }
    : { excluded_payment_method_types: ["pix"] };

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    customer: existing?.stripeCustomerId ?? undefined,
    customer_email: existing?.stripeCustomerId ? undefined : session.user.email,
    line_items: [{ price: priceId, quantity }],
    // Brazilian prices are already in BRL (and Pix requires BRL).
    adaptive_pricing: { enabled: market !== "br" },
    ...pixParams,
    // Dedicated confirmation page so Google Ads can count a conversion by URL.
    success_url: `${siteUrl}/dashboard/billing/confirmado${next ? `?next=${encodeURIComponent(next)}` : ""}`,
    cancel_url: `${siteUrl}/dashboard/billing?canceled=1`,
    client_reference_id: userId,
    metadata: { userId, plan: plan.key, interval, quantity: String(quantity) },
    // Card is always collected, trial included (Stripe's default for
    // subscription mode, made explicit since the whole signup flow now
    // depends on it).
    payment_method_collection: "always",
    subscription_data: {
      metadata: { userId, plan: plan.key, interval, quantity: String(quantity) },
      ...(isFirstTimeCustomer
        ? {
            trial_period_days: TRIAL_PERIOD_DAYS,
            // Safety net: if a trial somehow ends with no card on file,
            // cancel instead of leaving an unpaid subscription around.
            trial_settings: { end_behavior: { missing_payment_method: "cancel" as const } },
          }
        : {}),
    },
  };
  const taxParams: Partial<Stripe.Checkout.SessionCreateParams> = {
    // Optional company VAT number (Stripe shows a "purchasing as a business"
    // checkbox). Stays optional on purpose, to keep the signup funnel light.
    tax_id_collection: { enabled: true },
    // Required by Stripe alongside tax_id_collection for an existing customer:
    // the name/address typed at checkout is saved onto them.
    ...(existing?.stripeCustomerId ? { customer_update: { name: "auto" as const, address: "auto" as const } } : {}),
    custom_text: { submit: { message: TAX_ID_HINT[locale] } },
  };

  let checkoutSession: Stripe.Checkout.Session;
  try {
    checkoutSession = await stripe.checkout.sessions.create({ ...params, ...taxParams });
  } catch (err) {
    // Never let the optional VAT field block a signup: if Stripe rejects it,
    // open the same checkout without it.
    if (!(err instanceof Stripe.errors.StripeInvalidRequestError)) throw err;
    console.error("[checkout] tax ID collection rejected, retrying without it:", err.message);
    checkoutSession = await stripe.checkout.sessions.create(params);
  }

  if (!checkoutSession.url) {
    return NextResponse.json({ error: "Could not create checkout session" }, { status: 500 });
  }

  return NextResponse.json({ devMode: false, url: checkoutSession.url });
}

/** Monthly-equivalent list price, to tell an upgrade from a downgrade. */
function monthlyValue(planKey: string, interval: BillingInterval, quantity: number, currency: Currency): number {
  const p = getPlan(planKey);
  if (!p) return 0;
  const cents = priceCentsFor(p, interval, quantity, currency);
  return interval === "annual" ? cents / 12 : cents;
}

async function changePlan(
  stripe: Stripe,
  existing: { id: string; userId: string; plan: string; interval: string; quantity: number; stripeSubscriptionId: string | null },
  planKey: SellablePlanKey,
  interval: BillingInterval,
  quantity: number,
  priceId: string,
  currency: Currency
): Promise<{ scheduledAt?: string }> {
  const sub = await stripe.subscriptions.retrieve(existing.stripeSubscriptionId!);
  const item = sub.items.data[0];
  if (!item) throw new Error("Subscription has no items");
  const metadata = { userId: existing.userId, plan: planKey, interval, quantity: String(quantity) };
  const currentInterval: BillingInterval = existing.interval === "annual" ? "annual" : "monthly";
  const isUpgrade =
    monthlyValue(planKey, interval, quantity, currency) >= monthlyValue(existing.plan, currentInterval, existing.quantity, currency) &&
    !(currentInterval === "annual" && interval === "monthly");

  if (isUpgrade) {
    // A pending downgrade is dropped: the new plan replaces it.
    if (sub.schedule) {
      const scheduleId = typeof sub.schedule === "string" ? sub.schedule : sub.schedule.id;
      await stripe.subscriptionSchedules.release(scheduleId);
    }
    await stripe.subscriptions.update(sub.id, {
      items: [{ id: item.id, price: priceId, quantity }],
      proration_behavior: "always_invoice",
      cancel_at_period_end: false,
      metadata,
    });
    // Applied right away: the next request already sees the new plan.
    await prisma.subscription.update({
      where: { id: existing.id },
      data: { plan: planKey, interval, quantity, cancelAtPeriodEnd: false, scheduledPlan: null, scheduledAt: null },
    });
    return {};
  }

  // Downgrade: a schedule switches the price when the paid period ends.
  const periodEnd = item.current_period_end;
  const scheduleId = sub.schedule
    ? typeof sub.schedule === "string"
      ? sub.schedule
      : sub.schedule.id
    : (await stripe.subscriptionSchedules.create({ from_subscription: sub.id })).id;
  const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
  const currentPhase = schedule.phases[0];
  await stripe.subscriptionSchedules.update(scheduleId, {
    end_behavior: "release",
    phases: [
      {
        items: [{ price: item.price.id, quantity: item.quantity ?? 1 }],
        start_date: currentPhase?.start_date ?? item.current_period_start,
        end_date: periodEnd,
        metadata: sub.metadata,
      },
      {
        items: [{ price: priceId, quantity }],
        duration: { interval: interval === "annual" ? "year" : "month", interval_count: 1 },
        proration_behavior: "none",
        metadata,
      },
    ],
  });
  const scheduledAt = new Date(periodEnd * 1000);
  await prisma.subscription.update({ where: { id: existing.id }, data: { scheduledPlan: planKey, scheduledAt } });
  return { scheduledAt: scheduledAt.toISOString() };
}
