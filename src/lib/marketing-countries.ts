/** Countries offered in the admin lead capture (Email Marketing). `term` is
 * the default Google Maps search term in the local language, `language` the
 * Outscraper result language. `coldEmail` is a reminder for the campaigns
 * step, not legal advice: "consent" = marketing email to businesses needs
 * prior consent; "b2b-ok" = allowed to business addresses with an opt-out;
 * undefined = check before emailing. */
export type MarketingCountry = {
  code: string;
  name: string;
  term: string;
  language: string;
  coldEmail?: "consent" | "b2b-ok";
};

export const MARKETING_COUNTRIES: MarketingCountry[] = [
  { code: "IT", name: "Italy", term: "ristorante", language: "it", coldEmail: "consent" },
  { code: "PT", name: "Portugal", term: "restaurante", language: "pt", coldEmail: "b2b-ok" },
  { code: "ES", name: "Spain", term: "restaurante", language: "es", coldEmail: "consent" },
  { code: "FR", name: "France", term: "restaurant", language: "fr", coldEmail: "b2b-ok" },
  { code: "DE", name: "Germany", term: "Restaurant", language: "de", coldEmail: "consent" },
  { code: "GB", name: "United Kingdom", term: "restaurant", language: "en", coldEmail: "b2b-ok" },
  { code: "IE", name: "Ireland", term: "restaurant", language: "en" },
  { code: "NL", name: "Netherlands", term: "restaurant", language: "nl" },
  { code: "BE", name: "Belgium", term: "restaurant", language: "fr" },
  { code: "AT", name: "Austria", term: "Restaurant", language: "de" },
  { code: "CH", name: "Switzerland", term: "Restaurant", language: "de" },
  { code: "GR", name: "Greece", term: "restaurant", language: "en" },
  { code: "HR", name: "Croatia", term: "restoran", language: "hr" },
  { code: "MT", name: "Malta", term: "restaurant", language: "en" },
  { code: "BR", name: "Brazil", term: "restaurante", language: "pt" },
  { code: "US", name: "United States", term: "restaurant", language: "en" },
];

export function marketingCountry(code: string): MarketingCountry | undefined {
  return MARKETING_COUNTRIES.find((c) => c.code === code);
}

export const LEAD_STATUSES = ["new", "sent", "replied", "unsubscribed", "invalid"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
