
import localFont from "next/font/local";
import { SiteAnalyticsTracker } from "@/components/SiteAnalyticsTracker";
import { CookieConsent } from "@/components/CookieConsent";
import "@/app/globals.css";

// Self-hosted (latin, variable weight) instead of next/font/google, so the
// build never depends on downloading fonts from Google — a failed download
// there broke a Netlify deploy (2026-12-19). Same files Google serves.
const manrope = localFont({
  src: "../fonts/manrope-latin.woff2",
  variable: "--font-manrope",
  weight: "400 700",
  display: "swap",
});

const montserrat = localFont({
  src: "../fonts/montserrat-latin.woff2",
  variable: "--font-montserrat",
  weight: "400 500",
  display: "swap",
});

// Used only for the restaurant name on the printable table-card QR design —
// an elegant serif reads as more "restaurant menu" than MENUO's own
// geometric sans, matching the table-card mockup in public/images.
const playfair = localFont({
  src: "../fonts/playfair-display-latin.woff2",
  variable: "--font-playfair",
  weight: "700 900",
  display: "swap",
});

/** The <html> shell shared by the two root layouts: "(main)" (English site,
 * app, admin) and "[locale]" (localized landing pages, which need their own
 * <html lang>). */
export function RootDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html
      lang={lang}
      className={`${manrope.variable} ${montserrat.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {children}
        <SiteAnalyticsTracker />
        {/* Google Tag Manager (all Google Ads / analytics tags and conversions,
            e.g. URL contains /billing/confirmado) loads only after cookie
            consent — see CookieConsent. */}
        <CookieConsent />
      </body>
    </html>
  );
}
