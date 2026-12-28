import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { planForStripePrice, getStripe } from "@/lib/stripe";
import { getPlan } from "@/lib/plans";
import { sendEmail, hasEmailProvider } from "@/lib/email";
import { buildTrialWelcomeEmail } from "@/lib/onboarding-email";
import { syncCommissionsForStripeCustomer } from "@/lib/partner-earnings";

const NOTIFY_EMAIL = "contato@menuoglobal.com";

/** Best-effort internal alert for a brand-new paid signup (not a plan
 * switch on an existing subscriber). Never thrown from here — a flaky
 * email provider shouldn't fail the webhook and make Stripe retry it. */
async function notifyNewSubscriber(userId: string, plan: string, interval: string, status: string) {
  if (!hasEmailProvider()) return;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { restaurants: { select: { name: true } } },
    });
    if (!user) return;

    const planName = getPlan(plan)?.name ?? plan;
    const restaurantNames = user.restaurants.map((r) => r.name).join(", ") || "—";
    const trialNote = status === "trialing" ? " (em período de teste grátis)" : "";

    await sendEmail({
      to: NOTIFY_EMAIL,
      copyToTeam: false,
      subject: `Nova assinatura MENUO: ${user.name} — ${planName}`,
      html: `
        <p>Nova adesão no MENUO${trialNote}:</p>
        <ul>
          <li><strong>Cliente:</strong> ${user.name} (${user.email})</li>
          <li><strong>Estabelecimento:</strong> ${restaurantNames}</li>
          <li><strong>Plano:</strong> ${planName} (${interval === "annual" ? "anual" : "mensal"})</li>
        </ul>
      `,
    });
  } catch (err) {
    console.error("[stripe webhook] failed to send new-subscriber notification:", err);
  }
}

/** Customer-facing "your trial has started — build your menu" email, in the
 * menu's language. Best-effort like notifyNewSubscriber. */
async function sendTrialWelcome(userId: string, trialEnd: Date) {
  if (!hasEmailProvider()) return;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        restaurants: {
          orderBy: { createdAt: "asc" },
          take: 1,
          include: { menus: { orderBy: { createdAt: "asc" }, take: 1 } },
        },
      },
    });
    const restaurant = user?.restaurants[0];
    if (!user || !restaurant) return;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://menuoglobal.com";
    const { subject, html } = buildTrialWelcomeEmail({
      menuLanguage: restaurant.menus[0]?.defaultLanguage,
      name: user.name,
      restaurant: restaurant.name,
      trialEnd,
      dashboardUrl: `${siteUrl}/dashboard`,
    });
    await sendEmail({ to: user.email, toName: user.name, subject, html });
  } catch (err) {
    console.error("[stripe webhook] failed to send trial welcome email:", err);
  }
}

// As of Stripe's newer "flexible billing" API versions, a subscription's
// current_period_end no longer lives on the subscription object itself —
// each subscription ITEM has its own billing period now (to support
// multiple items on different cycles). We only ever create single-item
// subscriptions, so the first item's period is the subscription's period.
function getPeriodEnd(sub: Stripe.Subscription): number | undefined {
  return sub.items.data[0]?.current_period_end;
}


export async function POST(req: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 400 });
  }

  const signature = req.headers.get("stripe-signature");
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature ?? "", webhookSecret);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      const userId = checkoutSession.metadata?.userId ?? checkoutSession.client_reference_id;
      const plan = checkoutSession.metadata?.plan;
      const interval = checkoutSession.metadata?.interval === "annual" ? "annual" : "monthly";
      const quantity = Math.max(1, Number(checkoutSession.metadata?.quantity) || 1);
      if (userId && plan) {
        // Don't assume "active" — a checkout with a trial comes back as a
        // real Stripe subscription in "trialing" status, not "active", and
        // hardcoding it here would make a not-yet-billed trial look like
        // paid revenue everywhere the status is read (admin MRR included).
        const stripeSubscriptionId = (checkoutSession.subscription as string) ?? undefined;
        let status = "active";
        let currentPeriodEnd: Date | undefined;
        if (stripeSubscriptionId) {
          const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
          status = stripeSub.status;
          const periodEnd = getPeriodEnd(stripeSub);
          if (periodEnd) currentPeriodEnd = new Date(periodEnd * 1000);
        }

        // Checked before the upsert below so a plan switch on an existing
        // subscriber (also a checkout.session.completed) doesn't get
        // reported as a new signup.
        const isNewSubscriber = !(await prisma.subscription.findUnique({ where: { userId } }));

        await prisma.subscription.upsert({
          where: { userId },
          create: {
            userId,
            plan,
            interval,
            quantity,
            status,
            stripeCustomerId: (checkoutSession.customer as string) ?? undefined,
            stripeSubscriptionId,
            cancelAtPeriodEnd: false,
            currentPeriodEnd,
          },
          update: {
            quantity,
            scheduledPlan: null,
            scheduledAt: null,
            plan,
            interval,
            status,
            stripeCustomerId: (checkoutSession.customer as string) ?? undefined,
            stripeSubscriptionId,
            cancelAtPeriodEnd: false,
            currentPeriodEnd,
          },
        });

        await markReverseCharge(stripe, checkoutSession);

        if (isNewSubscriber) {
          await notifyNewSubscriber(userId, plan, interval, status);
          if (status === "trialing" && currentPeriodEnd) {
            await sendTrialWelcome(userId, currentPeriodEnd);
          }
        }
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const stripeSub = event.data.object as Stripe.Subscription;
      const existing = await prisma.subscription.findFirst({
        where: { stripeSubscriptionId: stripeSub.id },
      });
      if (existing) {
        const periodEnd = getPeriodEnd(stripeSub);
        // The plan follows the subscription's price: this is how a scheduled
        // downgrade (or a change made in Stripe) reaches the account.
        const item = stripeSub.items?.data?.[0];
        const fromPrice = item ? planForStripePrice(item.price.id) : null;
        const planChanged = fromPrice && fromPrice.plan !== existing.plan;
        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            status: stripeSub.status,
            currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : undefined,
            cancelAtPeriodEnd: stripeSub.cancel_at_period_end ?? false,
            ...(fromPrice ? { plan: fromPrice.plan, interval: fromPrice.interval } : {}),
            ...(item?.quantity ? { quantity: item.quantity } : {}),
            ...(planChanged && existing.scheduledPlan === fromPrice.plan ? { scheduledPlan: null, scheduledAt: null } : {}),
          },
        });
        // When a subscription stops (trial without card, failed payments,
        // canceled) the account falls back to Free: its menus stay online in
        // the original language with MENUO branding; nothing is unpublished
        // or deleted.
      }
      break;
    }
    case "invoice.paid": {
      // Partner commissions: only acts if this customer belongs to a
      // partner's deal. Never fails the webhook.
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (customerId) {
        await syncCommissionsForStripeCustomer(customerId).catch((err) =>
          console.error("[stripe webhook] partner commission sync failed:", err)
        );
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

/** A business that entered its VAT number at checkout gets reverse-charge
 * invoices: MENUO (outside the EU) charges no VAT and the customer accounts
 * for it. The note goes on the customer, so every future invoice carries it. */
async function markReverseCharge(stripe: Stripe, checkoutSession: Stripe.Checkout.Session) {
  const customerId = typeof checkoutSession.customer === "string" ? checkoutSession.customer : checkoutSession.customer?.id;
  if (!customerId || !checkoutSession.customer_details?.tax_ids?.length) return;
  try {
    await stripe.customers.update(customerId, {
      invoice_settings: {
        footer: "Reverse charge – VAT to be accounted for by the recipient (art. 196, Council Directive 2006/112/EC).",
      },
    });
  } catch (err) {
    console.error("[webhook] could not set the reverse-charge note:", err);
  }
}
