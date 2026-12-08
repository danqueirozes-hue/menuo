/** Funnel events — the same names in every locale:
 * demo_open, video_play, pricing_view, faq_open, whatsapp_click,
 * cta_click (with its position: nav | hero | plan | final), signup_start,
 * signup_complete.
 *
 * Each one goes to two places:
 *  - window.dataLayer, for GTM/Google Ads. GTM only loads after cookie
 *    consent, so without consent these never leave the browser.
 *  - MENUO's own anonymous analytics (no cookies, no visitor id), so the
 *    admin funnel works for every visitor. */
export type FunnelEvent =
  | "demo_open"
  | "video_play"
  | "pricing_view"
  | "faq_open"
  | "whatsapp_click"
  | "chat_open"
  | "cta_click"
  | "signup_start"
  | "signup_complete";

export const FUNNEL_EVENTS: FunnelEvent[] = [
  "demo_open",
  "video_play",
  "pricing_view",
  "faq_open",
  "whatsapp_click",
  "chat_open",
  "cta_click",
  "signup_start",
  "signup_complete",
];

const LAB_UA = /Lighthouse|Speed Insights|HeadlessChrome|PTST|bot|crawler|spider/i;

export function trackFunnel(name: FunnelEvent, detail?: string) {
  if (typeof window === "undefined") return;
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: name, ...(detail ? { position: detail } : {}) });

  if (navigator.webdriver || LAB_UA.test(navigator.userAgent)) return;
  const body = JSON.stringify({
    type: "event",
    path: location.pathname,
    metricName: name,
    linkLabel: detail,
    source: visitSource(),
  });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
  else fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

/** Where the visit came from, for the admin funnel filters. */
export type VisitSource = "facebook" | "instagram" | "google" | "other";
export const VISIT_SOURCES: VisitSource[] = ["facebook", "instagram", "google", "other"];
const SOURCE_STORAGE = "menuo_source";

/** Reads the current page: utm_source wins, then the referring site, then the
 * ad click ids. Null when the page itself says nothing (internal navigation,
 * direct visit). */
function sourceFromPage(): VisitSource | null {
  const q = new URLSearchParams(location.search);
  const utm = (q.get("utm_source") ?? "").toLowerCase();
  if (utm) {
    if (/insta|^ig$/.test(utm)) return "instagram";
    if (/facebook|^fb$|meta/.test(utm)) return "facebook";
    if (/google|adwords/.test(utm)) return "google";
    return "other";
  }
  let host = "";
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.hostname !== location.hostname) host = ref.hostname.toLowerCase();
  } catch {}
  // Instagram's in-app browser also adds fbclid, so its referrer goes first.
  if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
  if (q.has("fbclid") || /(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(host)) return "facebook";
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid") || /(^|\.)google\.[a-z.]+$/.test(host)) return "google";
  return host ? "other" : null;
}

/** The visit's origin, kept for the whole tab session so the signup page
 * (reached internally) still credits the ad or post that brought the visitor.
 * Direct visits count as "other". */
export function visitSource(): VisitSource {
  const fresh = sourceFromPage();
  try {
    if (fresh) {
      sessionStorage.setItem(SOURCE_STORAGE, fresh);
      return fresh;
    }
    const kept = sessionStorage.getItem(SOURCE_STORAGE) as VisitSource | null;
    if (kept && VISIT_SOURCES.includes(kept)) return kept;
  } catch {}
  return "other";
}

/** Campaign parameters carried from the landing page to signup. */
const CAMPAIGN_KEYS = /^(utm_[a-z]+|gclid|gbraid|wbraid|fbclid)$/;
const CAMPAIGN_STORAGE = "menuo_campaign";

export function rememberCampaign(): string {
  let params = "";
  try {
    const current = new URLSearchParams(location.search);
    const kept = new URLSearchParams();
    current.forEach((v, k) => CAMPAIGN_KEYS.test(k) && kept.set(k, v));
    params = kept.toString();
    if (params) sessionStorage.setItem(CAMPAIGN_STORAGE, params);
    else params = sessionStorage.getItem(CAMPAIGN_STORAGE) ?? "";
  } catch {}
  return params;
}
