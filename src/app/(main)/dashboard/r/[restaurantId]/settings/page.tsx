import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireOwnedRestaurant } from "@/lib/session";
import { SettingsForm } from "@/components/dashboard/SettingsForm";
import { getDashboardContent } from "@/lib/dashboard-content";
import { getOps2Content } from "@/lib/dashboard-ops2-content";
import { planForUser } from "@/lib/entitlements";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const restaurant = await requireOwnedRestaurant(restaurantId, session.user.id);
  if (!restaurant) notFound();

  const t = getDashboardContent(restaurant.menus[0]?.defaultLanguage).settings;
  const plan = await planForUser(session.user.id);
  const review = plan.entitlements.review_request ? getOps2Content(restaurant.menus[0]?.defaultLanguage).review : null;

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 text-ink-soft">{t.subtitle}</p>
      <div className="mt-10">
        <SettingsForm restaurantId={restaurant.id} restaurant={restaurant} dict={t} review={review} />
      </div>
    </div>
  );
}
