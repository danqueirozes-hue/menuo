import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { opsPage } from "@/lib/ops-page";
import { orderInclude } from "@/lib/orders";
import { ticketLines } from "@/lib/ticket";
import { AutoPrint } from "@/components/dashboard/AutoPrint";

/** Browser-printed ticket (any printer connected to the kitchen device). */
export default async function TicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string; orderId: string }>;
  searchParams: Promise<{ station?: string; w?: string }>;
}) {
  const { restaurantId, orderId } = await params;
  const { station, w } = await searchParams;
  const { restaurant } = await opsPage(restaurantId);
  const order = await prisma.order.findFirst({ where: { id: orderId, restaurantId }, include: orderInclude });
  if (!order) notFound();
  const stationRow = station ? await prisma.station.findFirst({ where: { id: station, restaurantId }, select: { name: true } }) : null;
  const items = stationRow ? order.items.filter((i) => i.stationId === station) : order.items;
  const width = w === "58" ? 58 : 80;
  const lines = ticketLines({ ...order, items, restaurantName: restaurant.name, stationName: stationRow?.name }, width);

  return (
    <div className="flex justify-center bg-white p-4 print:p-0">
      <style>{`@page { size: ${width}mm auto; margin: 2mm; } @media print { aside, header, nav, [data-mobile-nav] { display: none !important; } }`}</style>
      <pre className="whitespace-pre-wrap font-mono text-[12px] leading-snug text-black" style={{ width: `${width - 6}mm` }}>
        {lines.join("\n")}
      </pre>
      <AutoPrint />
    </div>
  );
}
