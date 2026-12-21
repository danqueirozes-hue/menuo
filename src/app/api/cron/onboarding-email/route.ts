import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSubscriptionActive } from "@/lib/session";
import { hasEmailProvider, sendEmail } from "@/lib/email";
import { buildImportReadyEmail, buildOnboardingEmail, buildTrialNudgeEmail } from "@/lib/onboarding-email";
import { MENU_IMPORT_STORE, type MenuImportJob } from "@/lib/menu-import";
import { clearPendingImport } from "@/lib/menu-import-apply";
import { buildReengageEmail, reengageLocale } from "@/lib/reengage-email";
import { isCronRequest } from "@/lib/cron-auth";

// Called hourly by the netlify/functions/onboarding-email scheduled function.
// 1. Accounts created 3 h – 14 days ago with no live menu and no plan get
//    one onboarding email (User.onboardingEmailSentAt) — "build your menu"
//    (no card is asked before publishing).
// 2. Accounts 48 h+ into a free trial with no dishes yet get one nudge
//    (User.trialNudgeSentAt).
// 3. Accounts with no plan whose last sign-in (or signup) was 24 h+ ago get
//    one "you're close to more tourists" email in their signup language
//    (User.reengageEmailSentAt), at least 12 h after the onboarding email.
// 4. Menus whose AI import finished but was never applied (the owner left
//    the page) get one "your imported menu is ready" email
//    (Menu.importReadyEmailAt), 15 min+ after the import started.
const HOUR = 60 * 60 * 1000;
const REENGAGE_AFTER_MS = 24 * HOUR;
const REENGAGE_GAP_MS = 12 * HOUR;
const MIN_AGE_MS = 3 * HOUR;
const MAX_AGE_MS = 14 * 24 * HOUR;
const TRIAL_NUDGE_AFTER_MS = 48 * HOUR;
const BATCH = 20;
const IMPORT_READY_AFTER_MS = 15 * 60 * 1000;

type Result = { id: string; email: "onboarding" | "trialNudge" | "reengage" | "importReady"; status: "sent" | "skipped" | "failed" };

const userInclude = {
  subscription: true,
  restaurants: {
    orderBy: { createdAt: "asc" as const },
    include: { menus: { orderBy: { createdAt: "asc" as const } } },
  },
};

function dishCountFor(userId: string) {
  return prisma.menuItem.count({ where: { section: { menu: { restaurant: { ownerId: userId } } } } });
}

export async function POST(req: Request) {
  if (!isCronRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasEmailProvider()) {
    return NextResponse.json({ error: "Email provider not configured" }, { status: 503 });
  }

  const now = Date.now();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://menuoglobal.com";
  const results: Result[] = [];

  async function deliver(
    user: { id: string; email: string; name: string },
    email: Result["email"],
    content: { subject: string; html: string },
    flag: "onboardingEmailSentAt" | "trialNudgeSentAt" | "reengageEmailSentAt"
  ) {
    try {
      await sendEmail({ to: user.email, toName: user.name, ...content });
      await prisma.user.update({ where: { id: user.id }, data: { [flag]: new Date() } });
      results.push({ id: user.id, email, status: "sent" });
    } catch (err) {
      // Left unmarked, so the next hourly run retries it.
      console.error(`[onboarding-email] ${email} failed for ${user.id}:`, err);
      results.push({ id: user.id, email, status: "failed" });
    }
  }

  // 1. Onboarding email for accounts that never got going.
  const recent = await prisma.user.findMany({
    where: {
      isAdmin: false,
      onboardingEmailSentAt: null,
      createdAt: { gte: new Date(now - MAX_AGE_MS), lte: new Date(now - MIN_AGE_MS) },
    },
    orderBy: { createdAt: "asc" },
    take: BATCH,
    include: userInclude,
  });

  for (const user of recent) {
    const restaurant = user.restaurants[0];
    const live = user.restaurants.some((r) => r.menus.some((m) => m.isPublished));
    // Nothing to nudge: already live, or already on a plan (the trial nudge
    // below covers those) — mark as handled so they're never picked again.
    if (!restaurant || live || isSubscriptionActive(user.subscription)) {
      await prisma.user.update({ where: { id: user.id }, data: { onboardingEmailSentAt: new Date() } });
      results.push({ id: user.id, email: "onboarding", status: "skipped" });
      continue;
    }
    const content = buildOnboardingEmail({
      menuLanguage: restaurant.menus[0]?.defaultLanguage,
      name: user.name,
      restaurant: restaurant.name,
      dishCount: await dishCountFor(user.id),
      dashboardUrl: `${siteUrl}/dashboard`,
      billingUrl: `${siteUrl}/dashboard/billing`,
    });
    await deliver(user, "onboarding", content, "onboardingEmailSentAt");
  }

  // 2. Trial running for 48 h+ and the menu is still empty.
  const trialing = await prisma.user.findMany({
    where: {
      isAdmin: false,
      trialNudgeSentAt: null,
      subscription: { status: "trialing", createdAt: { lte: new Date(now - TRIAL_NUDGE_AFTER_MS) } },
    },
    take: BATCH,
    include: userInclude,
  });

  for (const user of trialing) {
    const restaurant = user.restaurants[0];
    const trialEnd = user.subscription?.currentPeriodEnd;
    const hasDishes = (await dishCountFor(user.id)) > 0;
    if (!restaurant || !trialEnd || trialEnd.getTime() <= now || hasDishes) {
      await prisma.user.update({ where: { id: user.id }, data: { trialNudgeSentAt: new Date() } });
      results.push({ id: user.id, email: "trialNudge", status: "skipped" });
      continue;
    }
    const content = buildTrialNudgeEmail({
      menuLanguage: restaurant.menus[0]?.defaultLanguage,
      name: user.name,
      restaurant: restaurant.name,
      trialEnd,
      dashboardUrl: `${siteUrl}/dashboard`,
    });
    await deliver(user, "trialNudge", content, "trialNudgeSentAt");
  }

  // 3. 24 h without signing in and still no plan.
  const idleSince = new Date(now - REENGAGE_AFTER_MS);
  const idle = await prisma.user.findMany({
    where: {
      isAdmin: false,
      reengageEmailSentAt: null,
      onboardingEmailSentAt: { lte: new Date(now - REENGAGE_GAP_MS) },
      createdAt: { gte: new Date(now - MAX_AGE_MS), lte: idleSince },
      OR: [{ lastLoginAt: null }, { lastLoginAt: { lte: idleSince } }],
    },
    orderBy: { createdAt: "asc" },
    take: BATCH,
    include: userInclude,
  });

  for (const user of idle) {
    const restaurant = user.restaurants[0];
    const live = user.restaurants.some((r) => r.menus.some((m) => m.isPublished));
    if (!restaurant || live || isSubscriptionActive(user.subscription)) {
      await prisma.user.update({ where: { id: user.id }, data: { reengageEmailSentAt: new Date() } });
      results.push({ id: user.id, email: "reengage", status: "skipped" });
      continue;
    }
    const content = buildReengageEmail({
      locale: reengageLocale(user.signupLocale, restaurant.menus[0]?.defaultLanguage),
      name: user.name,
      restaurant: restaurant.name,
      dashboardUrl: `${siteUrl}/dashboard`,
    });
    await deliver(user, "reengage", content, "reengageEmailSentAt");
  }

  // 4. Imports read but never applied.
  const pendingImports = await prisma.menu.findMany({
    where: {
      pendingImportJobId: { not: null },
      importReadyEmailAt: null,
      pendingImportAt: { lte: new Date(now - IMPORT_READY_AFTER_MS) },
    },
    take: BATCH,
    include: { restaurant: { include: { owner: true } } },
  });
  if (pendingImports.length) {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore({ name: MENU_IMPORT_STORE, consistency: "strong" });
    for (const menu of pendingImports) {
      const jobId = menu.pendingImportJobId!;
      const owner = menu.restaurant.owner;
      const job = (await store.get(`${jobId}/job`, { type: "json" }).catch(() => null)) as MenuImportJob | null;
      if (job?.status === "pending" && Date.now() - Date.parse(job.createdAt) < 10 * 60 * 1000) continue; // still reading
      const dishCount = job?.status === "done" ? (job.result?.sections ?? []).reduce((n, s) => n + s.items.length, 0) : 0;
      if (!dishCount) {
        // Failed, empty or gone: nothing to offer.
        await clearPendingImport(menu.id, jobId);
        results.push({ id: owner.id, email: "importReady", status: "skipped" });
        continue;
      }
      try {
        const content = buildImportReadyEmail({
          menuLanguage: menu.defaultLanguage,
          name: owner.name,
          restaurant: menu.restaurant.name,
          dishCount,
          url: `${siteUrl}/dashboard/r/${menu.restaurantId}/menus/${menu.id}/import`,
        });
        await sendEmail({ to: owner.email, toName: owner.name, ...content });
        await prisma.menu.update({ where: { id: menu.id }, data: { importReadyEmailAt: new Date() } });
        results.push({ id: owner.id, email: "importReady", status: "sent" });
      } catch (err) {
        console.error(`[onboarding-email] importReady failed for menu ${menu.id}:`, err);
        results.push({ id: owner.id, email: "importReady", status: "failed" });
      }
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
