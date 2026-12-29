import type { Metadata } from "next";
import { PUBLIC_SITE_LOCALES, localeHref, type SiteLocale } from "./landing-content";

/** Search/ads copy per landing locale (title + meta description, also used for
 * the Open Graph preview WhatsApp shows when a link is shared). */
const SEO: Record<SiteLocale, { title: string; description: string; ogAlt: string; ogLocale: string }> = {
  en: {
    title: "Multilingual QR code digital menu for restaurants · MENUO",
    description:
      "Turn your menu into a digital menu in 22 languages with one QR code. Table ordering, kitchen screen and EU allergens, no app. Start free.",
    ogAlt: "MENUO table card with a QR code on a restaurant table in the Tuscan countryside",
    ogLocale: "en_GB",
  },
  it: {
    title: "Menu digitale multilingue con QR code per ristoranti · MENUO",
    description:
      "Trasforma il tuo menu in un menu digitale in 22 lingue con un solo QR code. Ordini al tavolo, schermo cucina e allergeni UE, senza app. Inizia gratis.",
    ogAlt: "Segnaposto MENUO con QR code sul tavolo di un ristorante nella campagna toscana",
    ogLocale: "it_IT",
  },
  pt: {
    title: "Menu digital multilingue com QR code para restaurantes · MENUO",
    description:
      "Transforme o seu menu num menu digital em 22 idiomas com um só QR code. Pedidos na mesa, ecrã de cozinha e alergénios da UE, sem app. Comece grátis.",
    ogAlt: "Suporte de mesa MENUO com QR code numa mesa de restaurante no campo toscano",
    ogLocale: "pt_PT",
  },
  br: {
    title: "Menu digital multilíngue com QR code para restaurantes · MENUO",
    description:
      "Transforme seu menu em um menu digital em 22 idiomas com um só QR code. Pedidos na mesa, tela da cozinha e chamada do garçom, sem app. Comece grátis.",
    ogAlt: "Suporte de mesa MENUO com QR code em uma mesa de restaurante no campo toscano",
    ogLocale: "pt_BR",
  },
  es: {
    title: "Carta digital multilingüe con código QR para restaurantes · MENUO",
    description:
      "Convierte tu carta en una carta digital en 22 idiomas con un solo código QR. Pedidos en mesa, pantalla de cocina y alérgenos de la UE, sin app. Empieza gratis.",
    ogAlt: "Soporte de mesa MENUO con código QR en la mesa de un restaurante en la campiña toscana",
    ogLocale: "es_ES",
  },
  fr: {
    title: "Menu digital multilingue avec QR code pour restaurants · MENUO",
    description:
      "Transformez votre carte en menu digital en 22 langues avec un seul QR code. Commande à table, écran cuisine et allergènes UE, sans application. Commencez gratuitement.",
    ogAlt: "Chevalet MENUO avec QR code sur une table de restaurant dans la campagne toscane",
    ogLocale: "fr_FR",
  },
  de: {
    title: "Mehrsprachige digitale Speisekarte mit QR-Code für Restaurants · MENUO",
    description:
      "Machen Sie Ihre Speisekarte zur digitalen Karte in 22 Sprachen – mit einem QR-Code. Bestellung am Tisch, Küchenbildschirm und EU-Allergene, ohne App. Kostenlos starten.",
    ogAlt: "MENUO-Tischaufsteller mit QR-Code auf einem Restauranttisch in der toskanischen Landschaft",
    ogLocale: "de_DE",
  },
};

/** Title, description, canonical, hreflang (+ x-default → English) and Open
 * Graph for one landing locale. */
export function landingMetadata(locale: SiteLocale): Metadata {
  const seo = SEO[locale];
  // The Brazilian page only points to itself, and no European page points
  // to it (see PUBLIC_SITE_LOCALES).
  const languages: Record<string, string> =
    locale === "br"
      ? { "pt-BR": localeHref("br") }
      : { ...Object.fromEntries(PUBLIC_SITE_LOCALES.map((l) => [l, localeHref(l)])), "x-default": "/" };
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://menuoglobal.com"),
    title: seo.title,
    description: seo.description,
    alternates: { canonical: localeHref(locale), languages },
    openGraph: {
      type: "website",
      siteName: "MENUO",
      url: localeHref(locale),
      title: seo.title,
      description: seo.description,
      locale: seo.ogLocale,
      images: [{ url: "/images/landing/hero-table.jpg", width: 1264, height: 848, alt: seo.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  };
}

/** Translated alt text for the table-gallery photos (the hero alt lives in each locale file). */
export const LANDING_IMAGE_ALTS: Record<SiteLocale, { tables: [string, string] }> = {
  en: {
    tables: ["MENUO table stand with QR code at a rooftop restaurant overlooking the Eiffel Tower", "MENUO table stand with QR code at a seaside restaurant"],
  },
  it: {
    tables: ["Segnaposto MENUO con QR code su una terrazza con vista sulla Torre Eiffel", "Segnaposto MENUO con QR code in un ristorante sul mare"],
  },
  pt: {
    tables: ["Suporte de mesa MENUO com QR code num terraço com vista para a Torre Eiffel", "Suporte de mesa MENUO com QR code num restaurante à beira-mar"],
  },
  br: {
    tables: ["Suporte de mesa MENUO com QR code em um terraço com vista para a Torre Eiffel", "Suporte de mesa MENUO com QR code em um restaurante à beira-mar"],
  },
  es: {
    tables: ["Soporte de mesa MENUO con código QR en una terraza con vistas a la Torre Eiffel", "Soporte de mesa MENUO con código QR en un restaurante junto al mar"],
  },
  fr: {
    tables: ["Chevalet de table MENUO avec QR code sur un rooftop face à la tour Eiffel", "Chevalet de table MENUO avec QR code dans un restaurant en bord de mer"],
  },
  de: {
    tables: ["MENUO-Tischaufsteller mit QR-Code auf einer Dachterrasse mit Blick auf den Eiffelturm", "MENUO-Tischaufsteller mit QR-Code in einem Restaurant am Meer"],
  },
};
