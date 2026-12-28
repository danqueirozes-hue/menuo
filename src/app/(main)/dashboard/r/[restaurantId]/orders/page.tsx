import { prisma } from "@/lib/prisma";
import { opsPage } from "@/lib/ops-page";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { OrdersBoard } from "@/components/dashboard/OrdersBoard";
import { SoldOutList } from "@/components/dashboard/SoldOutList";

export default async function OrdersPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const { ent, ops, languages, lock } = await opsPage(restaurantId);
  const t = ops.orders;
  // After a downgrade, orders still open can be finished.
  const openOrders = ent.ordering ? 1 : await prisma.order.count({ where: { restaurantId, status: { in: ["pending", "accepted", "preparing", "ready"] } } });

  const menus = ent.ordering
    ? await prisma.menu.findMany({
        where: { restaurantId, isPublished: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          sections: {
            orderBy: { position: "asc" },
            select: { id: true, name: true, items: { orderBy: { position: "asc" }, select: { id: true, name: true, isAvailable: true } } },
          },
        },
      })
    : [];

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
      <div className="mt-8">
        {openOrders > 0 ? (
          <OrdersBoard restaurantId={restaurantId} languages={languages} dict={ops} />
        ) : (
          <div className="max-w-2xl">
            <PlanLock {...await lock("ordering")} />
          </div>
        )}
      </div>
      {menus.length > 0 && (
        <section className="mt-12 max-w-2xl">
          <h2 className="font-display text-xl text-ink">{t.soldOutTitle}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t.soldOutIntro}</p>
          <div className="mt-4">
            <SoldOutList menus={menus} dict={t} />
          </div>
        </section>
      )}
    </div>
  );
}
