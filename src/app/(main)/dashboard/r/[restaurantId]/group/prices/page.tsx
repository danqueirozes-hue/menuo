import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { opsPage } from "@/lib/ops-page";
import { prisma } from "@/lib/prisma";
import { getGroupContent } from "@/lib/dashboard-group-content";
import { GroupPriceGrid, type GridCell, type GridRow } from "@/components/dashboard/GroupPriceGrid";

export default async function GroupPricesPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<{ menu?: string }>;
}) {
  const { restaurantId } = await params;
  const { menu: menuId } = await searchParams;
  const { userId, restaurant, ent } = await opsPage(restaurantId);
  if (!ent.central_mgmt) redirect(`/dashboard/r/${restaurantId}/group`);
  const t = getGroupContent(restaurant.menus[0]?.defaultLanguage);

  const itemSelect = { id: true, name: true, priceCents: true, hasVariants: true, isAvailable: true, localPrice: true, localHidden: true, masterItemId: true } as const;
  const master = menuId
    ? await prisma.menu.findFirst({
        where: { id: menuId, masterMenuId: null, restaurant: { ownerId: userId } },
        include: {
          restaurant: { select: { id: true, name: true, currency: true } },
          sections: { orderBy: { position: "asc" }, include: { items: { orderBy: { position: "asc" }, select: itemSelect } } },
        },
      })
    : null;
  if (!master) notFound();

  const copies = await prisma.menu.findMany({
    where: { masterMenuId: master.id },
    orderBy: { restaurant: { createdAt: "asc" } },
    include: {
      restaurant: { select: { id: true, name: true, currency: true } },
      sections: { include: { items: { select: itemSelect } } },
    },
  });

  const columns = [
    { restaurantId: master.restaurant.id, name: master.restaurant.name, currency: master.restaurant.currency, isMaster: true },
    ...copies.map((c) => ({ restaurantId: c.restaurant.id, name: c.restaurant.name, currency: c.restaurant.currency, isMaster: false })),
  ];
  const copyMaps = copies.map((c) => new Map(c.sections.flatMap((s) => s.items).filter((i) => i.masterItemId).map((i) => [i.masterItemId!, i])));
  const cell = (i: (typeof master.sections)[number]["items"][number]): GridCell => ({
    itemId: i.id,
    priceCents: i.priceCents,
    localPrice: i.localPrice,
    localHidden: i.localHidden,
    isAvailable: i.isAvailable,
  });
  const rows: GridRow[] = master.sections.flatMap((s) =>
    s.items.map((i) => ({
      masterItemId: i.id,
      section: s.name,
      name: i.name,
      hasVariants: i.hasVariants,
      cells: [cell(i), ...copyMaps.map((m) => (m.get(i.id) ? cell(m.get(i.id)!) : null))],
    }))
  );

  return (
    <div>
      <Link href={`/dashboard/r/${restaurantId}/group`} prefetch={false} className="text-sm text-ink-soft hover:text-amber">
        ← {t.prices.back}
      </Link>
      <h1 className="mt-2 font-display text-3xl text-ink">{t.prices.title}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {t.prices.menu}: <span className="font-semibold text-ink">{master.name}</span>
      </p>
      <p className="mt-2 max-w-2xl text-ink-soft">{t.prices.intro}</p>
      {copies.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-6 text-ink-soft">{t.prices.noCopies}</p>
      ) : (
        <GroupPriceGrid masterMenuId={master.id} columns={columns} rows={rows} dict={t.prices} />
      )}
    </div>
  );
}
