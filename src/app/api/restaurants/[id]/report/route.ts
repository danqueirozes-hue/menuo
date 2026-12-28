import { NextResponse } from "next/server";
import { planLimitBody } from "@/lib/entitlements";
import { ownerContext } from "@/lib/owner";
import { languageReportCsv, REPORT_PERIODS } from "@/lib/report";

/** CSV export of the language report. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await ownerContext(id);
  if (!ctx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!ctx.ent.language_report) {
    return NextResponse.json(await planLimitBody("language_report", "The language report isn't included in your plan.", ctx.plan.code), { status: 403 });
  }
  const asked = Number(new URL(req.url).searchParams.get("days"));
  const days = (REPORT_PERIODS as readonly number[]).includes(asked) ? asked : 30;
  const csv = await languageReportCsv(id, days);
  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="menuo-languages-${days}d.csv"`,
    },
  });
}
