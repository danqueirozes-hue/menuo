import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { planForUser } from "@/lib/entitlements";
import { ticketLines } from "@/lib/ticket";

export const ORDER_STATUSES = ["pending", "accepted", "preparing", "ready", "delivered", "rejected"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Orders a table can send per minute, and size limits of one order. */
export const MAX_ORDERS_PER_TABLE_PER_MINUTE = 3;
export const MAX_ORDER_LINES = 40;
export const MAX_QTY = 20;

/** Allowed staff moves. "posted" (closed in the POS) is separate from status. */
export const NEXT: Record<string, OrderStatus[]> = {
  pending: ["accepted", "rejected"],
  accepted: ["preparing", "ready", "delivered"],
  preparing: ["ready", "delivered"],
  ready: ["delivered"],
  delivered: [],
  rejected: [],
};

export function newGuestToken(): string {
  return randomBytes(16).toString("base64url");
}

/** Statuses shown on the kitchen screen. */
export const KITCHEN_STATUSES: OrderStatus[] = ["accepted", "preparing", "ready"];

export const orderInclude = {
  items: { orderBy: { position: "asc" as const } },
  table: { select: { label: true, space: { select: { name: true } } } },
} as const;

/** Queues the tickets of an accepted order: a printer tied to a station
 * prints only that station's dishes; a printer without station prints all. */
export async function queuePrintJobs(orderId: string, opts: { reprint?: boolean } = {}): Promise<number> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { ...orderInclude, restaurant: { select: { name: true, ownerId: true } } },
  });
  if (!order) return 0;
  const printers = await prisma.printer.findMany({ where: { restaurantId: order.restaurantId }, include: { station: { select: { name: true } } } });
  if (!printers.length) return 0;
  const ent = (await planForUser(order.restaurant.ownerId)).entitlements;
  if (ent.printers === 0) return 0;
  const allowed = ent.printers === null ? printers : printers.slice(0, ent.printers);

  const jobs = allowed.flatMap((p) => {
    const items = p.stationId && ent.stations ? order.items.filter((i) => i.stationId === p.stationId) : order.items;
    if (!items.length) return [];
    const lines = ticketLines(
      {
        ...order,
        restaurantName: order.restaurant.name,
        stationName: p.stationId && ent.stations ? p.station?.name : null,
        items,
      },
      p.paperWidth,
      opts
    );
    return [{ printerId: p.id, orderId: order.id, content: lines.join("\n") }];
  });
  if (jobs.length) await prisma.printJob.createMany({ data: jobs });
  return jobs.length;
}

/** A printer is "in trouble" if it hasn't polled lately or a ticket is stuck. */
export const PRINTER_SILENT_MS = 2 * 60 * 1000;
export const JOB_STUCK_MS = 60 * 1000;

export async function printerProblems(restaurantId: string): Promise<{ id: string; name: string; reason: "offline" | "stuck" | "error" }[]> {
  const printers = await prisma.printer.findMany({
    where: { restaurantId },
    select: { id: true, name: true, lastSeenAt: true, lastError: true, jobs: { where: { status: { in: ["queued", "sent", "failed"] } }, select: { status: true, createdAt: true } } },
  });
  const now = Date.now();
  const out: { id: string; name: string; reason: "offline" | "stuck" | "error" }[] = [];
  for (const p of printers) {
    if (p.jobs.some((j) => j.status === "failed")) out.push({ id: p.id, name: p.name, reason: "error" });
    else if (!p.lastSeenAt || now - p.lastSeenAt.getTime() > PRINTER_SILENT_MS) out.push({ id: p.id, name: p.name, reason: "offline" });
    else if (p.jobs.some((j) => now - j.createdAt.getTime() > JOB_STUCK_MS)) out.push({ id: p.id, name: p.name, reason: "stuck" });
  }
  return out;
}
