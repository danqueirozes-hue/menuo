import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner, partnerCountries } from "@/lib/partner-auth";

const PAGE_SIZE = 50;

/** Leads a partner may work: not yet taken by another partner, within the
 * partner's countries (if the admin set any). Filters: country, region, q,
 * mine=1 (only leads already in one of their deals). No CSV export on
 * purpose: the lead base stays MENUO's. */
export async function GET(req: Request) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const allowed = partnerCountries(partner);

  const and: Prisma.MarketingLeadWhereInput[] = [
    { OR: [{ partnerId: null }, { partnerId: partner.id }] },
    { status: { notIn: ["unsubscribed", "invalid"] } },
  ];
  if (allowed) and.push({ countryCode: { in: allowed } });
  const country = sp.get("country");
  if (country) and.push({ countryCode: country });
  if (sp.get("region")) and.push({ region: sp.get("region")! });
  if (sp.get("mine") === "1") and.push({ partnerId: partner.id });
  const q = sp.get("q")?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  const where: Prisma.MarketingLeadWhereInput = { AND: and };

  const page = Math.max(1, Number(sp.get("page")) || 1);
  const [total, leads, regions, countries] = await Promise.all([
    prisma.marketingLead.count({ where }),
    prisma.marketingLead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, email: true, otherEmails: true, name: true, countryCode: true, region: true, city: true,
        address: true, website: true, phone: true, category: true, partnerId: true,
        deals: { where: { partnerId: partner.id }, select: { id: true, stage: true }, take: 1 },
      },
    }),
    country
      ? prisma.marketingLead.groupBy({ by: ["region"], where: { countryCode: country, OR: [{ partnerId: null }, { partnerId: partner.id }] }, _count: true, orderBy: { region: "asc" } })
      : Promise.resolve([]),
    prisma.marketingLead.groupBy({ by: ["countryCode"], where: { AND: and.slice(0, allowed ? 3 : 2) }, _count: true, orderBy: { countryCode: "asc" } }),
  ]);

  return NextResponse.json({
    total,
    page,
    pageSize: PAGE_SIZE,
    leads: leads.map(({ deals, ...l }) => ({ ...l, deal: deals[0] ?? null })),
    regions: regions.filter((r) => r.region).map((r) => ({ region: r.region!, count: r._count })),
    countries: countries.map((c) => ({ code: c.countryCode, count: c._count })),
  });
}
