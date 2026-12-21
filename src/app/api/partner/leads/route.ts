import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner, partnerCountries } from "@/lib/partner-auth";
import { isPortalAdmin } from "@/lib/partner-leads";

const PAGE_SIZE = 50;

/** Leads in the portal.
 * - Users see free leads (within their countries) and their own.
 * - Portal admins see every lead, with who holds it.
 * Filters: country, region, q, holder = free | mine | <partnerId> (admins).
 * No CSV export on purpose: the lead base stays MENUO's. */
export async function GET(req: Request) {
  const partner = await getCurrentPartner();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const admin = isPortalAdmin(partner);
  const sp = new URL(req.url).searchParams;
  const allowed = admin ? null : partnerCountries(partner);

  // Visibility (also used for the country list).
  const scope: Prisma.MarketingLeadWhereInput[] = [{ status: { notIn: ["unsubscribed", "invalid"] } }];
  if (!admin) scope.push({ OR: [{ partnerId: null }, { partnerId: partner.id }] });
  if (allowed) scope.push({ countryCode: { in: allowed } });

  const and = [...scope];
  const country = sp.get("country");
  if (country) and.push({ countryCode: country });
  if (sp.get("region")) and.push({ region: sp.get("region")! });
  const holder = sp.get("holder") ?? (sp.get("mine") === "1" ? "mine" : "");
  if (holder === "free") and.push({ partnerId: null });
  else if (holder === "mine") and.push({ partnerId: partner.id });
  else if (holder && admin) and.push({ partnerId: holder });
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
        partner: { select: { name: true } },
        deals: { select: { id: true, stage: true, partnerId: true } },
      },
    }),
    country
      ? prisma.marketingLead.groupBy({ by: ["region"], where: { AND: [...scope, { countryCode: country }] }, _count: true, orderBy: { region: "asc" } })
      : Promise.resolve([]),
    prisma.marketingLead.groupBy({ by: ["countryCode"], where: { AND: scope }, _count: true, orderBy: { countryCode: "asc" } }),
  ]);

  return NextResponse.json({
    total,
    page,
    pageSize: PAGE_SIZE,
    leads: leads.map(({ deals, partner: holderPartner, ...l }) => {
      const holderDeal = deals.find((d) => d.partnerId === l.partnerId) ?? null;
      return {
        ...l,
        holderName: holderPartner?.name ?? null,
        // Link to the deal only for the partner who owns it.
        deal: holderDeal && holderDeal.partnerId === partner.id ? { id: holderDeal.id, stage: holderDeal.stage } : null,
        holderStage: holderDeal?.stage ?? null,
      };
    }),
    regions: regions.filter((r) => r.region).map((r) => ({ region: r.region!, count: r._count })),
    countries: countries.map((c) => ({ code: c.countryCode, count: c._count })),
  });
}
