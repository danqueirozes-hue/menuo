import type { Context } from "@netlify/edge-functions";

// Brazilian operation (hidden pt-BR site at /br). Kept out of sight of
// European visitors so the EU site reads as a 100% European operation:
//  - "/" from Brazil goes to /br (unless the visitor already picked another
//    site language);
//  - "/br" from outside Brazil goes to /pt.
// Search-engine crawlers are never redirected (they index /br through its
// own hreflang only). `?preview=br` sets a cookie that lets the team open
// /br from anywhere; `?preview=off` clears it.
const CRAWLER = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|linkedin|embedly|preview/i;
const PREVIEW_COOKIE = "br_preview";

export default async (req: Request, context: Context) => {
  if (req.method !== "GET") return context.next();
  const url = new URL(req.url);
  const ua = req.headers.get("user-agent") ?? "";
  if (CRAWLER.test(ua)) return context.next();

  const preview = url.searchParams.get("preview");
  if (preview === "br" || preview === "off") {
    url.searchParams.delete("preview");
    const res = new Response(null, { status: 302, headers: { Location: url.pathname + url.search } });
    res.headers.append(
      "Set-Cookie",
      preview === "br"
        ? `${PREVIEW_COOKIE}=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure`
        : `${PREVIEW_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure`
    );
    return res;
  }

  const isBrazil = context.geo?.country?.code === "BR";
  const hasPreview = context.cookies.get(PREVIEW_COOKIE) === "1";
  const siteLocale = context.cookies.get("site_locale");

  if (url.pathname === "/") {
    if (isBrazil && (!siteLocale || siteLocale === "br")) {
      return Response.redirect(new URL("/br" + url.search, url), 302);
    }
    return context.next();
  }

  // /br and anything under it.
  if (!isBrazil && !hasPreview) {
    return Response.redirect(new URL("/pt" + url.search, url), 302);
  }
  return context.next();
};
