/** Countries offered in the admin lead capture (Email Marketing). `coldEmail`
 * is a reminder for the campaigns step, not legal advice: "consent" =
 * marketing email to businesses needs prior consent; "b2b-ok" = allowed to
 * business addresses with an opt-out; undefined = check before emailing. */
export type MarketingCountry = {
  code: string;
  name: string;
  coldEmail?: "consent" | "b2b-ok";
};

export const MARKETING_COUNTRIES: MarketingCountry[] = [
  { code: "IT", name: "Italy", coldEmail: "consent" },
  { code: "PT", name: "Portugal", coldEmail: "b2b-ok" },
  { code: "ES", name: "Spain", coldEmail: "consent" },
  { code: "FR", name: "France", coldEmail: "b2b-ok" },
  { code: "DE", name: "Germany", coldEmail: "consent" },
  { code: "GB", name: "United Kingdom", coldEmail: "b2b-ok" },
  { code: "IE", name: "Ireland" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "GR", name: "Greece" },
  { code: "HR", name: "Croatia" },
  { code: "MT", name: "Malta" },
  { code: "BR", name: "Brazil" },
  { code: "US", name: "United States" },
];

export function marketingCountry(code: string): MarketingCountry | undefined {
  return MARKETING_COUNTRIES.find((c) => c.code === code);
}

export const LEAD_STATUSES = ["new", "sent", "replied", "unsubscribed", "invalid"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
