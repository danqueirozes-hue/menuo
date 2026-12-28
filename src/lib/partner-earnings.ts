import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { getPlan, type BillingInterval } from "@/lib/plans";
import { ANNUAL_RATE, commissionLine, monthlyRate } from "@/lib/partner-commission";

/** Turns the paid Stripe invoices of a deal's customer into
 * PartnerCommission rows (rules in partner-commission.ts). Idempotent: one
 * row per invoice; pending rows whose invoice no longer qualifies (refunded)
 * are removed, rows already paid out to the partner are never touched. */

const SYNC_EVERY_MS = 10 * 60 * 1000;
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

type PaidInvoice = { id: string; paidAt: Date; plan: string; interval: BillingInterval; quantity: number };

function invoicePlan(inv: Stripe.Invoice, fallbackPlan: string | null): { plan: string; interval: BillingInterval; quantity: number } | null {
  // Checkout puts { plan, interval } on the subscription's metadata; Stripe
  // copies it onto each of its invoices.
  const meta = inv.parent?.subscription_details?.metadata ?? {};
  const plan = meta.plan || fallbackPlan;
  if (!plan || !getPlan(plan)) return null;
  const interval: BillingInterval = meta.interval === "annual" ? "annual" : "monthly";
  // Grupos: priced per location.
  const quantity = Math.max(1, Number(meta.quantity) || 1);
  return { plan, interval, quantity };
}

async function paidInvoices(stripe: Stripe, customerId: string, fallbackPlan: string | null): Promise<PaidInvoice[]> {
  const out: PaidInvoice[] = [];
  for await (const inv of stripe.invoices.list({ customer: customerId, status: "paid", limit: 100 })) {
    // Only the subscription's own charges: the first one and each renewal
    // (plan-switch prorations and one-off invoices don't count).
    if (inv.billing_reason !== "subscription_create" && inv.billing_reason !== "subscription_cycle") continue;
    if (inv.amount_paid <= 0) continue; // trial / 100% coupon
    if ((inv.post_payment_credit_notes_amount ?? 0) >= inv.amount_paid) continue; // refunded
    const p = invoicePlan(inv, fallbackPlan);
    const paidAtSec = inv.status_transitions?.paid_at ?? inv.created;
    if (p) out.push({ id: inv.id!, paidAt: new Date(paidAtSec * 1000), ...p });
  }
  return out.sort((a, b) => a.paidAt.getTime() - b.paidAt.getTime());
}

export async function syncDealCommissions(dealId: string, { force = false } = {}): Promise<void> {
  const deal = await prisma.partnerDeal.findUnique({
    where: { id: dealId },
    include: { customerUser: { include: { subscription: true } } },
  });
  if (!deal) return;
  if (!force && deal.commissionsSyncedAt && Date.now() - deal.commissionsSyncedAt.getTime() < SYNC_EVERY_MS) return;

  const stripe = getStripe();
  const sub = deal.customerUser?.subscription;
  if (!stripe || !sub?.stripeCustomerId) {
    await prisma.partnerDeal.update({ where: { id: deal.id }, data: { commissionsSyncedAt: new Date() } });
    return;
  }

  const invoices = await paidInvoices(stripe, sub.stripeCustomerId, sub.plan);
  const rows: { invoice: PaidInvoice; installment: number; rate: number; bonus: boolean }[] = [];

  // A customer who was already paying before the deal existed isn't the
  // partner's sale: no commission at all.
  if (invoices.length && invoices[0].paidAt >= deal.createdAt) {
    const firstPaidAt = invoices[0].paidAt.getTime();
    let monthlyCount = 0;
    let annualPaid = false;
    invoices.forEach((invoice, i) => {
      if (invoice.interval === "monthly") {
        monthlyCount++;
        rows.push({ invoice, installment: monthlyCount, rate: monthlyRate(monthlyCount), bonus: i === 0 });
      } else {
        // 40% on the first annual payment, if made within the customer's
        // first year (the same 12-month window as monthly commissions).
        const eligible = !annualPaid && invoice.paidAt.getTime() - firstPaidAt < YEAR_MS;
        annualPaid = true;
        rows.push({ invoice, installment: 1, rate: eligible ? ANNUAL_RATE : 0, bonus: i === 0 });
      }
    });
  }

  const keep = new Set<string>();
  for (const r of rows) {
    const line = commissionLine(r.invoice.plan, r.invoice.interval, r.rate, r.bonus, r.invoice.quantity);
    if (!line || line.totalCents <= 0) continue;
    keep.add(r.invoice.id);
    const data = {
      partnerId: deal.partnerId,
      dealId: deal.id,
      paidAt: r.invoice.paidAt,
      plan: r.invoice.plan,
      interval: r.invoice.interval,
      installment: r.installment,
      ...line,
    };
    const existing = await prisma.partnerCommission.findUnique({ where: { stripeInvoiceId: r.invoice.id } });
    if (!existing) await prisma.partnerCommission.create({ data: { ...data, stripeInvoiceId: r.invoice.id } });
    else if (existing.status === "pending") await prisma.partnerCommission.update({ where: { id: existing.id }, data });
  }

  await prisma.partnerCommission.deleteMany({
    where: { dealId: deal.id, status: "pending", stripeInvoiceId: { notIn: [...keep] } },
  });
  await prisma.partnerDeal.update({ where: { id: deal.id }, data: { commissionsSyncedAt: new Date() } });
}

/** Syncs every deal of a partner that has a linked customer account. */
export async function syncPartnerCommissions(partnerId: string, opts: { force?: boolean } = {}): Promise<void> {
  const deals = await prisma.partnerDeal.findMany({
    where: { partnerId, customerUserId: { not: null } },
    select: { id: true },
  });
  for (const d of deals) {
    try {
      await syncDealCommissions(d.id, opts);
    } catch (err) {
      console.error(`[partner earnings] sync failed for deal ${d.id}:`, err);
    }
  }
}

/** Called from the Stripe webhook on invoice.paid. */
export async function syncCommissionsForStripeCustomer(customerId: string): Promise<void> {
  const deal = await prisma.partnerDeal.findFirst({
    where: { customerUser: { subscription: { stripeCustomerId: customerId } } },
    select: { id: true },
  });
  if (deal) await syncDealCommissions(deal.id, { force: true });
}
