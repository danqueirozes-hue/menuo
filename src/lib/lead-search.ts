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
/** Places fetched per area to pick the next block from (blocks skip the
 * places checked by earlier searches). */
const FETCH_CAP = 10000;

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
  /** OSM ids already checked in this country (by earlier searches): skipped,
   * so each search takes the next block of places. */
  knownOsmIds?: string[];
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

export type LeadSearchResult = {
  leads: FoundLead[];
  placesFound: number;
  sitesChecked: number;
  /** Places skipped because an earlier search already checked them. */
  alreadyCaptured: number;
  /** Not-yet-checked places left in the areas after this block. */
  remaining: number;
  /** Places checked in this search (with or without an email found). */
  checkedOsmIds: string[];
  missingAreas: string[];
  /** Areas the OpenStreetMap servers didn't answer for. */
  failedAreas: string[];
  /** True when the time limit stopped the website visits before the end. */
  stoppedEarly: boolean;
};

// Nominatim's usage policy asks for an identifying User-Agent and ≤ 1 request/s.
const UA = "MENUO-LeadCapture/1.0 (+https://menuoglobal.com)";
// The main public instance and its two sibling servers (separate machines,
// so one being "at capacity" doesn't block the others). Other public mirrors
// were tried and were down or answering errors (Dec 2026).
const OVERPASS = [
  process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter",
  "https://z.overpass-api.de/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
];
/** Background functions are stopped at 15 minutes: stop listing places after
 * 8 and visiting websites after 13, and save what was found so far. */
const PLACES_BUDGET_MS = 8 * 60 * 1000;
const TOTAL_BUDGET_MS = 13 * 60 * 1000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type OsmElement = { type: string; id: number; tags?: Record<string, string> };

/** fetch + body read under a hard time limit. Some sites (bot protection)
 * hold the connection open and trickle bytes forever; AbortSignal.timeout
 * didn't stop those reads and its timer doesn't keep Node alive, so a stuck
 * site froze the search and the background function ended with no result.
 * Here a normal timer aborts the request and a race guarantees we move on.
 * `accept` can reject a response from its headers (body not read). */
async function fetchText(
  url: string,
  init: RequestInit,
  ms: number,
  opts: { maxBytes?: number; accept?: (res: Response) => boolean } = {}
): Promise<{ res: Response; text: string | null }> {
  const ac = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ac.abort();
      reject(new Error(`Timed out after ${Math.round(ms / 1000)}s`));
    }, ms);
  });
  const work = (async () => {
    const res = await fetch(url, { ...init, signal: ac.signal });
    if (opts.accept && !opts.accept(res)) {
      await res.body?.cancel().catch(() => {});
      return { res, text: null };
    }
    if (!opts.maxBytes || !res.body) return { res, text: await res.text() };
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < opts.maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    await reader.cancel().catch(() => {});
    return { res, text: Buffer.concat(chunks).toString("utf8") };
  })();
  work.catch(() => {}); // the race may have settled first
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** OSM area id (3600000000 + relation id) for a city (settlement) or a
 * region inside a country. */
async function findArea(query: string, countryCode: string, kind: "city" | "region"): Promise<number | null> {
  const params = new URLSearchParams({ q: query, countrycodes: countryCode.toLowerCase(), format: "jsonv2", limit: "5" });
  if (kind === "city") params.set("featureType", "settlement");
  const url = `https://nominatim.openstreetmap.org/search?${params}`;
  const { res, text } = await fetchText(url, { headers: { "User-Agent": UA, "Accept-Language": "en" } }, 20000);
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  const results = JSON.parse(text ?? "[]") as { osm_type: string; osm_id: number }[];
  const rel = results.find((r) => r.osm_type === "relation");
  return rel ? 3600000000 + rel.osm_id : null;
}

/** Public Overpass servers are often busy (502 "at capacity"): rotate through
 * the servers, waiting a little longer after each full round, until
 * `deadline` (a timestamp). */
async function overpass(query: string, deadline: number): Promise<OsmElement[]> {
  let lastError = "";
  for (let attempt = 0; Date.now() < deadline - 5000; attempt++) {
    if (attempt > 0 && attempt % OVERPASS.length === 0) {
      await sleep(Math.min(5000 * 2 ** (attempt / OVERPASS.length), 40000, Math.max(0, deadline - Date.now() - 5000)));
    }
    const endpoint = OVERPASS[attempt % OVERPASS.length];
    try {
      const { res, text: body } = await fetchText(
        endpoint,
        {
          method: "POST",
          headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ data: query }),
        },
        Math.max(5000, Math.min(190000, deadline - Date.now()))
      );
      const text = body ?? "";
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
  throw new Error(`OpenStreetMap servers busy, try again later (${lastError || "no answer"})`);
}

/** Places of the given types in an area that have a website or an email. */
function placesQuery(area: string, placeTypes: string[]): string {
  const types = placeTypes.map((t) => t.replace(/[^a-z_]/g, "")).join("|");
  return `[out:json][timeout:180];
${area}->.a;
nwr["amenity"~"^(${types})$"]["name"][~"^(website|contact:website|url|email|contact:email)$"~"."](area.a);
out tags ${FETCH_CAP};`;
}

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
  found.push(...emailsAroundAt(text));
  return found;
}

const LOCAL_CHAR = /[a-z0-9._%+-]/i;
const DOMAIN_CHAR = /[a-z0-9.-]/i;

/** Plain-text emails, found by looking around each "@" (at most 64 chars
 * before, 253 after). A regex like /[a-z0-9._%+-]+@…/ over a page with long
 * runs of letters (minified scripts, base64 images) backtracks quadratically
 * and could block the process for minutes — no timer can fire meanwhile. */
function emailsAroundAt(text: string): string[] {
  const out: string[] = [];
  for (let at = text.indexOf("@"); at !== -1 && out.length < 200; at = text.indexOf("@", at + 1)) {
    let a = at;
    while (a > 0 && at - a < 64 && LOCAL_CHAR.test(text[a - 1])) a--;
    let b = at + 1;
    while (b < text.length && b - at < 253 && DOMAIN_CHAR.test(text[b])) b++;
    if (a < at && b > at + 3) out.push(text.slice(a, b));
  }
  return out;
}

// Pages that usually carry the email address.
const CONTACT_HINT = /(contact|contatt|contacto|contato|kontakt|impressum|imprint|chi-siamo|about|quem-somos|sobre|info|reserv|prenot|mentions)/i;
// Links to files, not pages (a theme's "contact.css" matches CONTACT_HINT).
const ASSET = /\.(css|js|json|xml|png|jpe?g|gif|svg|webp|ico|pdf|woff2?|ttf)(\?|$)/i;
// Websites we can't read (social profiles, booking portals).
const SKIP_HOSTS = /(facebook\.com|instagram\.com|tripadvisor\.|thefork\.|google\.|linktr\.ee|ubereats|deliveroo|glovo|justeat|booking\.com|wa\.me|whatsapp)/i;

async function fetchHtml(url: string): Promise<{ html: string; finalUrl: string } | null> {
  try {
    const { res, text } = await fetchText(
      url,
      { headers: { "User-Agent": `Mozilla/5.0 (compatible; ${UA})`, Accept: "text/html" }, redirect: "follow" },
      10000,
      { maxBytes: 1_500_000, accept: (r) => r.ok && (r.headers.get("content-type") ?? "").includes("html") }
    );
    return text == null ? null : { html: text, finalUrl: res.url || url };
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
      if (!CONTACT_HINT.test(m[1]) || ASSET.test(m[1])) continue;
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
  const start = Date.now();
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
  const known = new Set(job.knownOsmIds ?? []);
  const failedAreas: string[] = [];
  let alreadyCaptured = 0;
  let remaining = 0;
  let lastError = "";
  for (const a of areas) {
    if (places.size >= LEAD_SEARCH_MAX_TOTAL) break;
    let elements: OsmElement[];
    try {
      elements = await overpass(placesQuery(a.area, job.placeTypes), start + PLACES_BUDGET_MS);
    } catch (e) {
      failedAreas.push(a.label);
      lastError = e instanceof Error ? e.message : String(e);
      continue;
    }
    // The next block: the first `limit` places not checked before.
    const perArea = Math.min(job.limit, LEAD_SEARCH_MAX_PER_AREA);
    let taken = 0;
    for (const el of elements) {
      if (!el.tags) continue;
      const id = `${el.type}/${el.id}`;
      if (known.has(id)) {
        alreadyCaptured++;
        continue;
      }
      if (places.has(id)) continue;
      if (taken < perArea && places.size < LEAD_SEARCH_MAX_TOTAL) {
        places.set(id, { tags: el.tags, city: a.city });
        taken++;
      } else remaining++;
    }
    progress.placesFound = places.size;
    await onProgress(progress);
  }
  if (failedAreas.length && failedAreas.length === areas.length) throw new Error(lastError);

  // 3. Emails: from the tags, else from the website (8 sites at a time).
  progress.stage = "websites";
  const entries = [...places.entries()];
  const needSite = entries.filter(([, p]) => cleanEmails([p.tags.email ?? "", p.tags["contact:email"] ?? ""]).length === 0);
  progress.sitesTotal = needSite.length;
  await onProgress(progress);

  const found = new Map<string, string[]>();
  const checked = new Set<string>();
  for (const [id, p] of entries) {
    const tagged = cleanEmails([...(p.tags.email ?? "").split(";"), ...(p.tags["contact:email"] ?? "").split(";")]);
    if (tagged.length) {
      found.set(id, tagged);
      checked.add(id);
    }
  }
  let next = 0;
  let stoppedEarly = false;
  async function worker() {
    while (next < needSite.length) {
      if (Date.now() - start > TOTAL_BUDGET_MS) {
        stoppedEarly = true;
        return;
      }
      const [id, p] = needSite[next++];
      const site = normalizeUrl(p.tags.website ?? p.tags["contact:website"] ?? p.tags.url ?? "");
      if (site) {
        const emails = await emailsFromWebsite(site);
        if (emails.length) found.set(id, emails);
      }
      checked.add(id);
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
  // Places left unvisited by the time limit go back to the pool.
  const unvisited = entries.length - checked.size;
  return {
    leads,
    placesFound: places.size,
    sitesChecked: progress.sitesChecked,
    alreadyCaptured,
    remaining: remaining + unvisited,
    checkedOsmIds: [...checked],
    missingAreas,
    failedAreas,
    stoppedEarly,
  };
}
