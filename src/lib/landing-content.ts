import type { SellablePlanKey } from "./plans";
import type { PricingShared } from "./landing/pricing-shared";
import { en } from "./landing/en";
import { it } from "./landing/it";
import { pt } from "./landing/pt";
import { es } from "./landing/es";
import { fr } from "./landing/fr";
import { de } from "./landing/de";
import { br } from "./landing/br";

export const SITE_LOCALES = ["en", "es", "pt", "it", "de", "fr", "br"] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

/** The European site. "br" (Brazilian Portuguese, /br) is never listed here:
 * the Brazilian operation is invisible from Europe (no language switcher,
 * footer link or hreflang points to it; see netlify/edge-functions/geo.ts). */
export const PUBLIC_SITE_LOCALES = ["en", "es", "pt", "it", "de", "fr"] as const satisfies readonly SiteLocale[];

/** Languages offered by the switchers on a page in `current`. */
export function switcherLocales(current: SiteLocale): readonly SiteLocale[] {
  return current === "br" ? ["br", ...PUBLIC_SITE_LOCALES] : PUBLIC_SITE_LOCALES;
}

/** <html lang> / Intl tag of a site locale. */
export function localeTag(locale: SiteLocale): string {
  return locale === "br" ? "pt-BR" : locale;
}

export const LOCALE_LABELS: Record<SiteLocale, string> = {
  en: "English",
  es: "Español",
  pt: "Português",
  it: "Italiano",
  de: "Deutsch",
  fr: "Français",
  br: "Português (Brasil)",
};

export function isSiteLocale(value: string): value is SiteLocale {
  return (SITE_LOCALES as readonly string[]).includes(value);
}

/** Preference cookie holding the site language the visitor last viewed, so
 * signed-in screens (e.g. billing) can follow it. */
export const SITE_LOCALE_COOKIE = "site_locale";

/** Signup link carrying the landing language (and an optional plan). */
export function signupHref(locale: SiteLocale, extra = ""): string {
  return `/signup?lang=${locale}${extra ? `&${extra}` : ""}`;
}

export function localeHref(locale: SiteLocale): string {
  return locale === "en" ? "/" : `/${locale}`;
}

type Item = { title: string; description: string };
type Feature = { title: string; text: string; bullets?: string[]; imageAlt: string };

/** Every landing locale has exactly these keys (one file per locale in
 * ./landing/). Same sections, same order, same components in every language:
 * only the words change. English is the master copy. */
export type LandingDict = {
  nav: { demo: string; how: string; service: string; hotels: string; pricing: string; faq: string; login: string };
  /** The one call-to-action label used everywhere (navbar, hero, plans, final). */
  cta: string;
  hero: {
    eyebrow: string;
    titlePlain: string;
    titleHighlight: string;
    subtitle: string;
    cta2: string;
    /** The three micro-guarantees under the buttons. */
    trust: string[];
    imageAlt: string;
  };
  demo: {
    title: string;
    text: string;
    bullets: string[];
    /** Shown only once dish names stay in the original language (see landing config). */
    namesBullet: string;
    button: string;
    scan: string;
  };
  benefits: { title: string; items: Item[] };
  how: { title: string; steps: Item[]; note: string };
  names: {
    title: string;
    imageAlt: string;
    text: string;
    original: string;
    translations: { lang: string; text: string }[];
  };
  languagesSection: { title: string; note: string };
  social: { title: string };
  /** Service plan section: ordering, calls, kitchen (main rows), then
   * glossary, report and reviews (cards). Same order as the images. */
  service: {
    eyebrow: string;
    title: string;
    subtitle: string;
    badge: string;
    main: [Feature, Feature, Feature];
    more: [Feature, Feature, Feature];
    note: string;
  };
  /** Hospitality plan section (hotels and large venues). */
  hospitality: { eyebrow: string; title: string; subtitle: string; badge: string; items: Item[]; imageAlt: string; stationsAlt: string };
  pricing: PricingShared & {
    title: string;
    subtitle: string;
    planDesc: Record<SellablePlanKey, string>;
    /** Price anchor under the Essential plan (checked per market). */
    anchor: string;
    fiscal: string;
    noCommitment: string;
    securePayment: string;
    noChargeTrial: string;
  };
  faq: { title: string; items: { q: string; a: string }[] };
  final: { title: string; human: string; humanEmail: string; whatsapp: string };
  footer: { tagline: string; cookies: string };
  /** Floating live-chat button (Crisp). */
  chat: { cta: string; label: string };
};

export const LANDING_CONTENT: Record<SiteLocale, LandingDict> = { en, it, pt, es, fr, de, br };
