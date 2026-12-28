import { prisma } from "@/lib/prisma";
import { opsPage } from "@/lib/ops-page";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { KitchenBoard } from "@/components/dashboard/KitchenBoard";

export default async function KitchenPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const { ent, ops, lock } = await opsPage(restaurantId);
  const t = ops.kitchen;
  const open = ent.kds ? 1 : await prisma.order.count({ where: { restaurantId, status: { in: ["accepted", "preparing", "ready"] } } });
  const [stations, printers] = await Promise.all([
    ent.stations ? prisma.station.findMany({ where: { restaurantId }, orderBy: { position: "asc" }, select: { id: true, name: true } }) : [],
    prisma.printer.count({ where: { restaurantId } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
      <div className="mt-8">
        {open > 0 ? (
          <KitchenBoard restaurantId={restaurantId} stations={stations} hasPrinters={printers > 0 && ent.printers !== 0} dict={ops} />
        ) : (
          <div className="max-w-2xl">
            <PlanLock {...await lock("kds")} />
          </div>
        )}
      </div>
    </div>
  );
}
