import { prisma } from "@/lib/prisma";
import { EmailMarketingPanel } from "@/components/admin/EmailMarketingPanel";

export default async function AdminLeadsPage() {
  const leadSearches = await prisma.marketingLeadSearch.findMany({ orderBy: { createdAt: "desc" }, take: 8 });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Lead generation</h1>
      <p className="mt-2 text-ink-soft">
        Restaurant leads with email (OpenStreetMap + their websites), by country, region and city.
      </p>
      <div className="mt-6">
        <EmailMarketingPanel
          initialSearches={leadSearches.map((s) => ({
            id: s.id,
            countryCode: s.countryCode,
            region: s.region,
            cities: s.cities,
            placeTypes: s.placeTypes,
            limit: s.limit,
            status: s.status,
            placesFound: s.placesFound,
            sitesChecked: s.sitesChecked,
            alreadyCaptured: s.alreadyCaptured,
            remaining: s.remaining,
            leadsAdded: s.leadsAdded,
            error: s.error,
            createdAt: s.createdAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
