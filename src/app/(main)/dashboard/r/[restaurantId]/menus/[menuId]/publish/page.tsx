import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Languages } from "lucide-react";
import { auth } from "@/lib/auth";
import { requireOwnedRestaurant, requireOwnedMenu, getSubscription, isSubscriptionActive } from "@/lib/session";
import { MenuStepsHeader } from "@/components/dashboard/MenuSteps";
import { generateQrDataUrl } from "@/lib/qr";
import { PublishPanel } from "@/components/dashboard/PublishPanel";
import { getDashboardContent } from "@/lib/dashboard-content";

export default async function PublishPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string; menuId: string }>;
  searchParams: Promise<{ autopublish?: string }>;
}) {
  const { restaurantId, menuId } = await params;
  const { autopublish } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const menu = await requireOwnedMenu(menuId, session.user.id);
  if (!menu || menu.restaurantId !== restaurantId) notFound();

  const subscription = await getSubscription(session.user.id);
  const canPublish = isSubscriptionActive(subscription);
  // Payment happens here: the plan picker comes back to this page and publishes.
  const publishPath = `/dashboard/r/${restaurantId}/menus/${menuId}/publish`;
  const billingHref = `/dashboard/billing?from=publish&next=${encodeURIComponent(`${publishPath}?autopublish=1`)}`;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const publicUrl = `${siteUrl}/m/${menu.slug}`;
  const qrDataUrl = menu.isPublished ? await generateQrDataUrl(publicUrl) : null;

  // Same rule as the builder: this menu's own source language.
  const dict = getDashboardContent(menu.defaultLanguage);

  return (
    <div>
      <MenuStepsHeader menu={menu} dict={dict.onboarding} active="publish" />
      <h1 className="font-display text-3xl text-ink">{dict.publish.title}</h1>
      <p className="mt-2 text-ink-soft">{dict.publish.intro.replace("{name}", menu.name)}</p>
      <div className="mt-10">
        <PublishPanel
          menuId={menu.id}
          isPublished={menu.isPublished}
          canPublish={canPublish}
          eligibleForTrial={!subscription?.stripeCustomerId}
          billingHref={billingHref}
          autopublish={autopublish === "1"}
          publicUrl={publicUrl}
          qrDataUrl={qrDataUrl}
          restaurantName={restaurant.name}
          defaultLanguage={menu.defaultLanguage}
          dict={dict.publish}
          languageOptions={dict.newMenu.languageOptions}
        />
      </div>
      {menu.isPublished && (
        <Link
          href={`/dashboard/r/${restaurantId}/menus/${menu.id}/translations`}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink hover:border-amber hover:text-amber"
        >
          <Languages size={16} /> {dict.translations.link}
        </Link>
      )}
    </div>
  );
}
