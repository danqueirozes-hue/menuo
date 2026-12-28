import { prisma } from "@/lib/prisma";
import { opsPage } from "@/lib/ops-page";
import { PlanLock } from "@/components/dashboard/PlanLock";
import { PrintersManager } from "@/components/dashboard/PrintersManager";

export default async function PrintersPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const { ent, ops, lock } = await opsPage(restaurantId);
  const t = ops.printers;
  const header = (
    <>
      <h1 className="font-display text-3xl text-ink">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.intro}</p>
    </>
  );
  if (!ent.kds) {
    return (
      <div>
        {header}
        <div className="mt-8 max-w-2xl">
          <PlanLock {...await lock("kds")} />
        </div>
      </div>
    );
  }
  const [printers, stations, sections] = await Promise.all([
    prisma.printer.findMany({ where: { restaurantId }, orderBy: { createdAt: "asc" } }),
    prisma.station.findMany({ where: { restaurantId }, orderBy: { position: "asc" }, select: { id: true, name: true, type: true } }),
    ent.stations
      ? prisma.menuSection.findMany({
          where: { menu: { restaurantId } },
          orderBy: [{ menu: { createdAt: "asc" } }, { position: "asc" }],
          select: { id: true, name: true, stationId: true, menu: { select: { name: true } } },
        })
      : [],
  ]);
  return (
    <div>
      {header}
      <div className="mt-8 max-w-3xl">
        <PrintersManager
          restaurantId={restaurantId}
          siteUrl={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}
          initialPrinters={printers.map((p) => ({ id: p.id, name: p.name, brand: p.brand, paperWidth: p.paperWidth, stationId: p.stationId, token: p.token, lastSeenAt: p.lastSeenAt?.toISOString() ?? null, lastError: p.lastError }))}
          initialStations={stations}
          sections={sections.map((s) => ({ id: s.id, name: s.name, menu: s.menu.name, stationId: s.stationId }))}
          printerLimit={ent.printers}
          canStations={ent.stations}
          dict={t}
        />
      </div>
    </div>
  );
}
