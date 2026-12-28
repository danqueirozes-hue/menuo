import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Guest polling their call: needs the table's token, so ids alone leak nothing. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const call = await prisma.staffCall.findUnique({ where: { id }, select: { status: true, table: { select: { qrToken: true } } } });
  if (!call || !token || call.table.qrToken !== token) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ status: call.status }, { headers: { "Cache-Control": "no-store" } });
}
