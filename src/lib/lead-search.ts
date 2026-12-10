/** Admin lead capture, free sources only: places come from OpenStreetMap
 * (Nominatim to find the area, Overpass to list the places in it) and the
 * email is read from the place's OSM tags or found on its own website
 * (home page + a couple of contact pages).
 *
 * Shared with netlify/functions/lead-search-background.mts — no "@/" imports. */

export const LEAD_SEARCH_STORE = "lead-search";
/** Places per area (city/region/country) and per search. */
export const LEAD_SEARCH_MAX_PER_AREA = 500;
export const LEAD_SEARCH_MAX_TOTAL = 1500;

export const PLACE_TYPES = [
  { key: "restaurant", label: "Restaurants" },
  { key: "cafe", label: "Cafés" },
  { key: "bar", label: "Bars" },
  { key: "pub", label: "Pubs" },
  { key: "fast_food", label: "Fast food" },
] as const;

export type LeadSearchJob = {
  searchId: string;
  countryCode: string;
  countryName: string;
  region: string;
  cities: string[];
  placeTypes: string[];
  limit: number;
};

export type FoundLead = {
  email: string;
  otherEmails: string | null;
  name: string;
  region: string | null;
  city: string | null;
  address: string | null;
  website: string | null;
  phone: string | null;
  category: string | null;
  osmId: string;
};

export type LeadSearchProgress = {
  stage: "areas" | "places" | "websites" | "done" | "failed";
  placesFound: number;
  sitesTotal: number;
  sitesChecked: number;
  error?: string;
  /** Areas that could not be found (typos, unknown names). */
  missingAreas?: string[];
};

export type LeadSearchResult = { leads: FoundLead[]; placesFound: number; sitesChecked: number; missingAreas: string[] };

// Nominatim's usage policy asks for an identifying User-Agent and ≤ 1 request/s.
const UA = "MENUO-LeadCapture/1.0 (+https://menuoglobal.com)";
const OVERPASS = [
  process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type OsmElement = { type: string; id: number; tags?: Record<string, string> };

/** OSM area id (3600000000 + relation id) for a city (settlement) or a
 * region inside a country. */
async function findArea(query: string, countryCode: string, kind: "city" | "region"): Promise<number | null> {
  const params = new URLSearchParams({ q: query, countrycodes: countryCode.toLowerCase(), format: "jsonv2", limit: "5" });
  if (kind === "city") params.set("featureType", "settlement");
  const url = `https://nominatim.openstreetmap.org/search?${params}`;
  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "en" }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  const results = (await res.json()) as { osm_type: string; osm_id: number }[];
  const rel = results.find((r) => r.osm_type === "relation");
  return rel ? 3600000000 + rel.osm_id : null;
}

/** Public Overpass servers are often busy (502 "at capacity"): try the
 * servers in turn, waiting longer after each round (≈ 6 minutes in all). */
async function overpass(query: string): Promise<OsmElement[]> {
  let lastError = "";
  const waits = [0, 8000, 20000, 45000, 90000, 180000];
  for (let attempt = 0; attempt < waits.length; attempt++) {
    if (waits[attempt]) await sleep(waits[attempt]);
    // The main server on even attempts, the mirrors in between.
    const endpoint = attempt % 2 === 0 ? OVERPASS[0] : OVERPASS[1 + (((attempt - 1) / 2) % (OVERPASS.length - 1))];
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(200000),
      });
      const text = await res.text();
      if (res.ok && text.trimStart().startsWith("{")) {
        const data = JSON.parse(text) as { elements?: OsmElement[]; remark?: string };
        // A "remark" with no elements is a server-side timeout/error.
        if (data.remark && !data.elements?.length) lastError = `Overpass: ${data.remark}`;
        else return data.elements ?? [];
      } else {
        const msg = text.replace(/<[^>]*>/g, " ").match(/(Error:[^\n]*|at capacity|Gateway Timeout|Too Many Requests)/i)?.[0];
        lastError = `Overpass HTTP ${res.status}${msg ? `: ${msg.trim().slice(0, 120)}` : ""}`;
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }
  throw new Error(lastError || "Overpass failed");
}

/** Places of the given types in an area that have a website or an email. */
function placesQuery(area: string, placeTypes: string[], limit: number): string {
  const types = placeTypes.map((t) => t.replace(/[^a-z_]/g, "")).join("|");
  return `[out:json][timeout:180];
${area}->.a;
nwr["amenity"~"^(${types})$"]["name"][~"^(website|contact:website|url|email|contact:email)$"~"."](area.a);
out tags ${limit};`;
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}/gi;
const VALID_EMAIL = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;
// Addresses from site builders, tracking scripts, placeholders, file names and
// the consumer-arbitration centres Portuguese sites must list.
const JUNK =
  /(sentry|wixpress|wix\.com|squarespace|godaddy|example\.|domain\.(com|it|pt|es)|yourdomain|email\.com|@sample|@test\.|\.(png|jpe?g|gif|webp|svg|css|js)$|@2x|noreply|no-reply|donotreply|privacy@|gdpr@|dpo@|webmaster@|consumo|arbitra|cimaal|reclama|telepac)/;

export function cleanEmails(list: string[]): string[] {
  const out = list
    .map((e) => e.trim().toLowerCase().replace(/^mailto:/, "").replace(/[.,;:]+$/, ""))
    .filter((e) => VALID_EMAIL.test(e) && !JUNK.test(e));
  return [...new Set(out)];
}

/** Cloudflare "email protection" hides addresses as hex in data-cfemail. */
function decodeCfEmail(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

function emailsInHtml(html: string): string[] {
  const text = html
    .replace(/&#64;|&#x40;|&commat;/gi, "@")
    .replace(/&#46;|&#x2e;/gi, ".")
    .replace(/\s*(\[at\]|\(at\))\s*/gi, "@");
  const found: string[] = [];
  for (const m of text.matchAll(/mailto:([^"'?>\s]+)/gi)) {
    try {
      found.push(decodeURIComponent(m[1]));
    } catch {
      found.push(m[1]);
    }
  }
  for (const m of text.matchAll(/data-cfemail="([0-9a-f]+)"/gi)) found.push(decodeCfEmail(m[1]));
  for (const m of text.matchAll(EMAIL_RE)) found.push(m[0]);
  return found;
}

// Pages that usually carry the email address.
const CONTACT_HINT = /(contact|contatt|contacto|contato|kontakt|impressum|imprint|chi-siamo|about|quem-somos|sobre|info|reserv|prenot|mentions)/i;
// Websites we can't read (social profiles, booking portals).
const SKIP_HOSTS = /(facebook\.com|instagram\.com|tripadvisor\.|thefork\.|google\.|linktr\.ee|ubereats|deliveroo|glovo|justeat|booking\.com|wa\.me|whatsapp)/i;

async function fetchHtml(url: string): Promise<{ html: string; finalUrl: string } | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": `Mozilla/5.0 (compatible; ${UA})`, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) return null;
    const html = (await res.text()).slice(0, 1_500_000);
    return { html, finalUrl: res.url || url };
  } catch {
    return null;
  }
}

function normalizeUrl(raw: string): string | null {
  const s = raw.trim().split(/[;\s]/)[0];
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return SKIP_HOSTS.test(u.hostname) ? null : u.toString();
  } catch {
    return null;
  }
}

/** Emails found on a website: the home page, then up to two contact pages.
 * Addresses on the site's own domain come first. */
export async function emailsFromWebsite(website: string): Promise<string[]> {
  const home = await fetchHtml(website);
  if (!home) return [];
  let host = "";
  try {
    host = new URL(home.finalUrl).hostname.replace(/^www\./, "");
  } catch {
    return [];
  }
  let emails = cleanEmails(emailsInHtml(home.html));
  if (!emails.some((e) => e.endsWith(`@${host}`))) {
    const links = new Set<string>();
    for (const m of home.html.matchAll(/href=["']([^"'#]+)["']/gi)) {
      if (!CONTACT_HINT.test(m[1])) continue;
      try {
        const u = new URL(m[1], home.finalUrl);
        if (u.hostname.replace(/^www\./, "") === host) links.add(u.toString());
      } catch {}
      if (links.size >= 2) break;
    }
    for (const link of links) {
      const page = await fetchHtml(link);
      if (page) emails = cleanEmails([...emails, ...emailsInHtml(page.html)]);
    }
  }
  return emails.sort((a, b) => Number(b.endsWith(`@${host}`)) - Number(a.endsWith(`@${host}`))).slice(0, 4);
}

function address(tags: Record<string, string>): string | null {
  const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
  const parts = [street, [tags["addr:postcode"], tags["addr:city"]].filter(Boolean).join(" ")].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/** Runs a whole search. `onProgress` is called now and then (throttled by the caller). */
export async function runLeadSearch(job: LeadSearchJob, onProgress: (p: LeadSearchProgress) => Promise<void> | void): Promise<LeadSearchResult> {
  const progress: LeadSearchProgress = { stage: "areas", placesFound: 0, sitesTotal: 0, sitesChecked: 0 };
  await onProgress(progress);

  // 1. Areas: each city (inside the region, if given), else the region, else the country.
  const areas: { label: string; city: string | null; area: string }[] = [];
  const missingAreas: string[] = [];
  if (job.cities.length === 0 && !job.region) {
    areas.push({ label: job.countryName, city: null, area: `area["ISO3166-1"="${job.countryCode}"][admin_level=2]` });
  } else {
    const names = job.cities.length ? job.cities : [job.region];
    for (const name of names) {
      const q = job.cities.length && job.region ? `${name}, ${job.region}` : name;
      const kind = job.cities.length ? "city" : "region";
      let id = await findArea(q, job.countryCode, kind);
      if (!id && q !== name) {
        await sleep(1100);
        id = await findArea(name, job.countryCode, kind);
      }
      if (id) areas.push({ label: name, city: job.cities.length ? name : null, area: `area(id:${id})` });
      else missingAreas.push(name);
      await sleep(1100);
    }
  }
  progress.missingAreas = missingAreas;

  // 2. Places with a website or an email.
  progress.stage = "places";
  await onProgress(progress);
  const places = new Map<string, { tags: Record<string, string>; city: string | null }>();
  for (const a of areas) {
    if (places.size >= LEAD_SEARCH_MAX_TOTAL) break;
    const elements = await overpass(placesQuery(a.area, job.placeTypes, Math.min(job.limit, LEAD_SEARCH_MAX_PER_AREA)));
    for (const el of elements) {
      if (!el.tags || places.size >= LEAD_SEARCH_MAX_TOTAL) continue;
      places.set(`${el.type}/${el.id}`, { tags: el.tags, city: a.city });
    }
    progress.placesFound = places.size;
    await onProgress(progress);
  }

  // 3. Emails: from the tags, else from the website (8 sites at a time).
  progress.stage = "websites";
  const entries = [...places.entries()];
  const needSite = entries.filter(([, p]) => cleanEmails([p.tags.email ?? "", p.tags["contact:email"] ?? ""]).length === 0);
  progress.sitesTotal = needSite.length;
  await onProgress(progress);

  const found = new Map<string, string[]>();
  for (const [id, p] of entries) {
    const tagged = cleanEmails([...(p.tags.email ?? "").split(";"), ...(p.tags["contact:email"] ?? "").split(";")]);
    if (tagged.length) found.set(id, tagged);
  }
  let next = 0;
  async function worker() {
    while (next < needSite.length) {
      const [id, p] = needSite[next++];
      const site = normalizeUrl(p.tags.website ?? p.tags["contact:website"] ?? p.tags.url ?? "");
      if (site) {
        const emails = await emailsFromWebsite(site);
        if (emails.length) found.set(id, emails);
      }
      progress.sitesChecked++;
      if (progress.sitesChecked % 10 === 0) await onProgress(progress);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));

  const leads: FoundLead[] = [];
  const seen = new Set<string>();
  for (const [id, p] of entries) {
    const emails = (found.get(id) ?? []).filter((e) => !seen.has(e));
    if (!emails.length) continue;
    emails.forEach((e) => seen.add(e));
    const t = p.tags;
    leads.push({
      email: emails[0],
      otherEmails: emails.length > 1 ? emails.slice(1).join(", ") : null,
      name: t.name,
      region: job.region || null,
      city: t["addr:city"] ?? p.city,
      address: address(t),
      website: t.website ?? t["contact:website"] ?? t.url ?? null,
      phone: t.phone ?? t["contact:phone"] ?? null,
      category: [t.amenity, t.cuisine?.replace(/;/g, ", ")].filter(Boolean).join(" · ") || null,
      osmId: id,
    });
  }
  return { leads, placesFound: places.size, sitesChecked: progress.sitesChecked, missingAreas };
}
