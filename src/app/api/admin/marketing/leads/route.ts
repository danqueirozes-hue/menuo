import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAdminUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 50;

function where(sp: URLSearchParams): Prisma.MarketingLeadWhereInput {
  const w: Prisma.MarketingLeadWhereInput = {};
  if (sp.get("country")) w.countryCode = sp.get("country")!;
  if (sp.get("region")) w.region = sp.get("region")!;
  if (sp.get("status")) w.status = sp.get("status")!;
  const q = sp.get("q")?.trim();
  if (q) {
    w.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
    ];
  }
  return w;
}

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Admin-only: captured leads, filtered (country, region, status, q) and
 * paginated; ?format=csv exports every matching lead. Also returns the
 * regions known for the selected country, for the region filter. */
export async function GET(req: Request) {
  if (!(await requireAdminUserId())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const sp = new URL(req.url).searchParams;
  const w = where(sp);

  if (sp.get("format") === "csv") {
    const leads = await prisma.marketingLead.findMany({ where: w, orderBy: { createdAt: "desc" } });
    const cols = ["email", "otherEmails", "name", "countryCode", "region", "city", "address", "website", "phone", "category", "rating", "reviews", "status", "createdAt"] as const;
    const lines = [cols.join(","), ...leads.map((l) => cols.map((c) => csvCell(c === "createdAt" ? l.createdAt.toISOString() : l[c])).join(","))];
    return new NextResponse("﻿" + lines.join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads.csv"` },
    });
  }

  const page = Math.max(1, Number(sp.get("page")) || 1);
  const [total, leads, regions] = await Promise.all([
    prisma.marketingLead.count({ where: w }),
    prisma.marketingLead.findMany({ where: w, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    sp.get("country")
      ? prisma.marketingLead.groupBy({ by: ["region"], where: { countryCode: sp.get("country")! }, _count: true, orderBy: { region: "asc" } })
      : Promise.resolve([]),
  ]);
  return NextResponse.json({
    total,
    page,
    pageSize: PAGE_SIZE,
    leads,
    regions: regions.filter((r) => r.region).map((r) => ({ region: r.region!, count: r._count })),
  });
}
