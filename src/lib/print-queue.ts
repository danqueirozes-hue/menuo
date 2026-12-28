import { prisma } from "@/lib/prisma";

/** Shared by the printer endpoints: who is calling, and the next ticket. */
export async function printerByToken(token: string) {
  const printer = await prisma.printer.findUnique({ where: { token }, select: { id: true, brand: true, paperWidth: true, lastSeenAt: true } });
  // Printers poll every few seconds: "last seen" is written at most every 30 s.
  if (printer && (!printer.lastSeenAt || Date.now() - printer.lastSeenAt.getTime() > 30_000)) {
    await prisma.printer.update({ where: { id: printer.id }, data: { lastSeenAt: new Date() } });
  }
  return printer;
}

/** Oldest ticket still to print; one left "sent" for over a minute (printer
 * restarted mid-job) is offered again. */
export async function nextJob(printerId: string) {
  return prisma.printJob.findFirst({
    where: {
      printerId,
      attempts: { lt: 5 },
      OR: [{ status: "queued" }, { status: "sent", sentAt: { lt: new Date(Date.now() - 60_000) } }],
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function markSent(jobId: string) {
  await prisma.printJob.update({ where: { id: jobId }, data: { status: "sent", sentAt: new Date(), attempts: { increment: 1 } } });
}

export async function markResult(printerId: string, jobId: string | null, ok: boolean, error?: string) {
  if (jobId) {
    await prisma.printJob.updateMany({
      where: { id: jobId, printerId },
      data: ok ? { status: "done", doneAt: new Date(), error: null } : { status: "failed", error: error?.slice(0, 200) ?? "error" },
    });
  }
  await prisma.printer.update({ where: { id: printerId }, data: { lastError: ok ? null : error?.slice(0, 200) ?? "error" } });
}
