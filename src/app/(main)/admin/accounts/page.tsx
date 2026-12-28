import { prisma } from "@/lib/prisma";
import { getPlan, BillingInterval } from "@/lib/plans";
import { DEMO_ACCOUNT_EMAIL } from "@/lib/demo";
import { AdminAccountsTable, AdminAccountRow } from "@/components/admin/AdminAccountsTable";
import { OnboardingEmailPreviewButton } from "@/components/admin/OnboardingEmailPreviewButton";

export default async function AdminAccountsPage() {
  const users = await prisma.user.findMany({
    where: { email: { not: DEMO_ACCOUNT_EMAIL } },
    orderBy: { createdAt: "desc" },
    include: { subscription: true, restaurants: { select: { name: true } } },
  });

  const rows: AdminAccountRow[] = users.map((user) => {
    const sub = user.subscription;
    const plan = sub ? getPlan(sub.plan) : null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      restaurants: user.restaurants.map((r) => r.name),
      planKey: sub?.plan ?? null,
      planName: plan?.name ?? null,
      interval: (sub?.interval as BillingInterval) ?? null,
      status: sub?.status ?? null,
    };
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Accounts</h1>
      <p className="mt-2 text-ink-soft">Every customer account, its plan and subscription status.</p>
      <div className="mt-4">
        <OnboardingEmailPreviewButton />
      </div>
      <div className="mt-6">
        <AdminAccountsTable rows={rows} />
      </div>
    </div>
  );
}
