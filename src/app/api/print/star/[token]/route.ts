import { NextResponse } from "next/server";
import { asciiTicket } from "@/lib/ticket";
import { markResult, markSent, nextJob, printerByToken } from "@/lib/print-queue";
import { prisma } from "@/lib/prisma";

// Star CloudPRNT: the printer polls this URL (POST), downloads a job (GET)
// and confirms it (DELETE). Set it as the "Server URL" in the printer.

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const printer = await printerByToken(token);
  if (!printer) return new NextResponse(null, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { statusCode?: string };
  const status = decodeURIComponent(body.statusCode ?? "200 OK");
  if (!status.startsWith("2")) await markResult(printer.id, null, false, status);
  const job = await nextJob(printer.id);
  return NextResponse.json(job ? { jobReady: true, mediaTypes: ["text/plain"], jobToken: job.id } : { jobReady: false });
}

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const printer = await printerByToken(token);
  if (!printer) return new NextResponse(null, { status: 404 });
  const jobId = new URL(req.url).searchParams.get("token");
  const job = jobId ? await prisma.printJob.findFirst({ where: { id: jobId, printerId: printer.id } }) : await nextJob(printer.id);
  if (!job) return new NextResponse(null, { status: 404 });
  await markSent(job.id);
  return new NextResponse(asciiTicket(job.content.split("\n")), { headers: { "Content-Type": "text/plain" } });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const printer = await printerByToken(token);
  if (!printer) return new NextResponse(null, { status: 404 });
  const url = new URL(req.url);
  const code = decodeURIComponent(url.searchParams.get("code") ?? "200 OK");
  let jobId = url.searchParams.get("token");
  if (!jobId) {
    const sent = await prisma.printJob.findFirst({ where: { printerId: printer.id, status: "sent" }, orderBy: { sentAt: "desc" } });
    jobId = sent?.id ?? null;
  }
  await markResult(printer.id, jobId, code.startsWith("2"), code);
  return new NextResponse(null, { status: 200 });
}
