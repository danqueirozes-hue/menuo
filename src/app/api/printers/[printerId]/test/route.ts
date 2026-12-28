import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ticketLines } from "@/lib/ticket";
import { ownedPrinter } from "@/lib/owner";

/** Queues a sample ticket, so the owner can check the printer setup. */
export async function POST(_req: Request, { params }: { params: Promise<{ printerId: string }> }) {
  const { printerId } = await params;
  const printer = await ownedPrinter(printerId);
  if (!printer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const menu = await prisma.menu.findFirst({ where: { restaurantId: printer.restaurantId }, select: { defaultLanguage: true } });
  const lang = menu?.defaultLanguage ?? "en";
  const lines = ticketLines(
    {
      number: 0,
      createdAt: new Date(),
      kitchenLang: lang,
      customerLang: lang,
      notesOriginal: "MENUO test",
      notesTranslated: null,
      table: { label: "0" },
      restaurantName: printer.restaurant.name,
      items: [{ qty: 1, name: "Test", variantLabel: null, notesOriginal: null, notesTranslated: null }],
    },
    printer.paperWidth
  );
  await prisma.printJob.create({ data: { printerId, content: lines.join("\n") } });
  return NextResponse.json({ ok: true });
}
