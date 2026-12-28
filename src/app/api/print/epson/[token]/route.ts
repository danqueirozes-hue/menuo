import { NextResponse } from "next/server";
import { eposTicket } from "@/lib/ticket";
import { markResult, markSent, nextJob, printerByToken } from "@/lib/print-queue";

// Epson Server Direct Print: the printer POSTs here every few seconds
// (ConnectionType=GetRequest) and gets an ePOS-Print XML job back; after
// printing it POSTs the result (ConnectionType=SetResponse).

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const printer = await printerByToken(token);
  if (!printer) return new NextResponse(null, { status: 404 });
  const form = new URLSearchParams(await req.text());

  if (form.get("ConnectionType") === "SetResponse") {
    const xml = form.get("ResponseFile") ?? "";
    const jobId = xml.match(/<printjobid>([^<]+)<\/printjobid>/)?.[1] ?? null;
    const ok = /success="true"/.test(xml);
    const code = xml.match(/code="([^"]*)"/)?.[1];
    await markResult(printer.id, jobId, ok, code || "print_failed");
    return new NextResponse(null, { status: 200 });
  }

  const job = await nextJob(printer.id);
  if (!job) return new NextResponse("", { status: 200, headers: { "Content-Type": "text/xml; charset=utf-8" } });
  await markSent(job.id);
  const body =
    `<?xml version="1.0" encoding="utf-8"?>` +
    `<PrintRequestInfo Version="2.00"><ePOSPrint><Parameter><devid>local_printer</devid><timeout>10000</timeout>` +
    `<printjobid>${job.id}</printjobid></Parameter><PrintData>${eposTicket(job.content.split("\n"))}</PrintData></ePOSPrint></PrintRequestInfo>`;
  return new NextResponse(body, { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
