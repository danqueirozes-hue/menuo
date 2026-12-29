import { BuilderLocale, builderLocale } from "@/lib/builder-content";

/** E6: the kitchen ticket ("comanda"), as plain text lines for 58/80 mm
 * thermal printers and the browser print view. */
const LABELS: Record<BuilderLocale, { table: string; order: string; notes: string; nonFiscal: string; reprint: string }> = {
  en: { table: "TABLE", order: "Order", notes: "Notes", nonFiscal: "Not a fiscal document", reprint: "REPRINT" },
  pt: { table: "MESA", order: "Pedido", notes: "Observações", nonFiscal: "Documento não fiscal", reprint: "REIMPRESSÃO" },
  br: { table: "MESA", order: "Pedido", notes: "Observações", nonFiscal: "Documento não fiscal", reprint: "REIMPRESSÃO" },
  it: { table: "TAVOLO", order: "Ordine", notes: "Note", nonFiscal: "Documento non fiscale", reprint: "RISTAMPA" },
  es: { table: "MESA", order: "Pedido", notes: "Observaciones", nonFiscal: "Documento no fiscal", reprint: "REIMPRESIÓN" },
};

export type TicketOrder = {
  number: number;
  createdAt: Date;
  kitchenLang: string;
  notesOriginal: string | null;
  notesTranslated: string | null;
  customerLang: string;
  table: { label: string; space?: { name: string } | null };
  restaurantName: string;
  stationName?: string | null;
  items: { qty: number; name: string; variantLabel: string | null; notesOriginal: string | null; notesTranslated: string | null }[];
};

function wrap(text: string, width: number, indent = ""): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if ((line + " " + word).trim().length > width - indent.length) {
      if (line) out.push(indent + line);
      line = word;
      while (line.length > width - indent.length) {
        out.push(indent + line.slice(0, width - indent.length));
        line = line.slice(width - indent.length);
      }
    } else line = (line + " " + word).trim();
  }
  if (line) out.push(indent + line);
  return out;
}

function notes(translated: string | null, original: string | null, sameLang: boolean): string[] {
  const t = translated?.trim();
  const o = original?.trim();
  if (!t && !o) return [];
  if (sameLang || !t || t === o) return [o || t || ""];
  return [t, `(${o})`];
}

export function ticketLines(order: TicketOrder, paperWidth: number, opts: { reprint?: boolean } = {}): string[] {
  const width = paperWidth <= 58 ? 32 : 48;
  const l = LABELS[builderLocale(order.kitchenLang)];
  const rule = "-".repeat(width);
  const sameLang = order.customerLang === order.kitchenLang;
  const time = order.createdAt.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon" });
  const lines: string[] = [];
  if (opts.reprint) lines.push(`*** ${l.reprint} ***`);
  lines.push(...wrap(order.restaurantName, width));
  if (order.stationName) lines.push(`[${order.stationName}]`);
  lines.push(rule);
  lines.push(`${l.table} ${order.table.label}${order.table.space ? ` - ${order.table.space.name}` : ""}`);
  lines.push(`${l.order} #${order.number}  ${time}  (${order.customerLang})`);
  lines.push(rule);
  for (const item of order.items) {
    const name = `${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""}`;
    lines.push(...wrap(`${item.qty}x ${name}`, width));
    for (const n of notes(item.notesTranslated, item.notesOriginal, sameLang)) lines.push(...wrap(n, width, "   > "));
  }
  const general = notes(order.notesTranslated, order.notesOriginal, sameLang);
  if (general.length) {
    lines.push(rule);
    lines.push(`${l.notes}:`);
    for (const n of general) lines.push(...wrap(n, width));
  }
  lines.push(rule);
  lines.push(l.nonFiscal);
  return lines;
}

/** Star CloudPRNT text/plain is printed in the printer's code page: accents
 * are dropped so the ticket never shows garbage characters. */
export function asciiTicket(lines: string[]): string {
  return lines.map((s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "?")).join("\n") + "\n\n\n\n";
}

function xmlEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Epson ePOS-Print XML body for Server Direct Print. */
export function eposTicket(lines: string[]): string {
  const [first, ...rest] = lines;
  return (
    `<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print">` +
    `<text lang="en" smooth="true" dw="true" dh="true">${xmlEscape(first ?? "")}&#10;</text>` +
    `<text dw="false" dh="false">${rest.map(xmlEscape).join("&#10;")}&#10;</text>` +
    `<feed line="3"/><cut type="feed"/></epos-print>`
  );
}
