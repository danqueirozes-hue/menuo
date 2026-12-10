/** Outscraper (Google Maps search + emails & contacts enrichment), used by the
 * admin lead capture. Requests run asynchronously: start one, then poll its
 * results until Outscraper has finished (usually 1–3 minutes). */

const API = process.env.OUTSCRAPER_API_URL || "https://api.outscraper.cloud";
/** Enrichment that finds emails on each place's website. */
const ENRICHMENT = process.env.OUTSCRAPER_ENRICHMENT || "domains_service";

export function outscraperConfigured(): boolean {
  return Boolean(process.env.OUTSCRAPER_API_KEY);
}

function headers() {
  return { "X-API-KEY": process.env.OUTSCRAPER_API_KEY ?? "" };
}

async function errorText(res: Response): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.errorMessage || data?.error || `Outscraper HTTP ${res.status}`;
}

/** Starts a Google Maps search (one query per entry) and returns the request id. */
export async function startMapsSearch(opts: {
  queries: string[];
  limit: number;
  language: string;
  region: string;
}): Promise<string> {
  const params = new URLSearchParams();
  for (const q of opts.queries) params.append("query", q);
  params.set("limit", String(opts.limit));
  params.set("language", opts.language);
  params.set("region", opts.region);
  params.set("dropDuplicates", "true");
  params.set("enrichment", ENRICHMENT);
  params.set("async", "true");
  const res = await fetch(`${API}/google-maps-search?${params}`, { headers: headers(), signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(await errorText(res));
  const data = await res.json();
  if (!data?.id) throw new Error("Outscraper did not return a request id");
  return data.id as string;
}

export type OutscraperPlace = Record<string, unknown>;

/** Polls a request: "pending" while running, then the places (flattened). */
export async function getRequestResult(
  requestId: string
): Promise<{ status: "pending" } | { status: "done"; places: OutscraperPlace[] } | { status: "failed"; error: string }> {
  const res = await fetch(`${API}/requests/${encodeURIComponent(requestId)}`, { headers: headers(), signal: AbortSignal.timeout(30000) });
  if (res.status === 204) return { status: "failed", error: "Outscraper request failed" };
  if (!res.ok) return { status: "failed", error: await errorText(res) };
  const data = await res.json();
  const status = String(data?.status ?? "").toLowerCase();
  if (status === "pending" || status === "in progress" || status === "running") return { status: "pending" };
  if (status !== "success") return { status: "failed", error: `Outscraper status: ${data?.status ?? "unknown"}` };
  // data is a flat array with dropDuplicates, else one array per query.
  const raw: unknown[] = Array.isArray(data.data) ? data.data : [];
  const places = raw.flatMap((x) => (Array.isArray(x) ? x : [x])).filter((p): p is OutscraperPlace => !!p && typeof p === "object");
  return { status: "done", places };
}

const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
// Addresses scraped from site builders, tracking scripts and image names.
const JUNK = /(sentry|wixpress|example\.|domain\.com|email\.com|\.png$|\.jpe?g$|\.gif$|\.webp$|@2x|noreply|no-reply)/;

/** Every usable email of a place (email_1, email_2… or an "emails" array). */
export function placeEmails(place: OutscraperPlace): string[] {
  const found: string[] = [];
  for (const [key, value] of Object.entries(place)) {
    if (/^email(_\d+)?$/.test(key) && typeof value === "string") found.push(value);
    if (key === "emails" && Array.isArray(value)) {
      for (const v of value) {
        if (typeof v === "string") found.push(v);
        else if (v && typeof v === "object" && typeof (v as { value?: unknown }).value === "string") found.push((v as { value: string }).value);
      }
    }
  }
  const clean = found.map((e) => e.trim().toLowerCase()).filter((e) => EMAIL_RE.test(e) && !JUNK.test(e));
  return [...new Set(clean)];
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** The fields kept for a lead. */
export function placeFields(place: OutscraperPlace) {
  return {
    name: str(place.name) ?? "—",
    city: str(place.city),
    region: str(place.state) ?? str(place.us_state) ?? str(place.county),
    address: str(place.full_address),
    website: str(place.site),
    phone: str(place.phone),
    category: str(place.category) ?? str(place.type),
    rating: num(place.rating),
    reviews: num(place.reviews) != null ? Math.round(num(place.reviews)!) : null,
    placeId: str(place.place_id),
    countryCode: str(place.country_code)?.toUpperCase() ?? null,
  };
}
