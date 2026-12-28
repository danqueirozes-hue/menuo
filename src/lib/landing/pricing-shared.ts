import type { PriceLabels, SellablePlanKey } from "../plans";
import type { SiteLocale } from "../landing-content";

export type PlanText = {
  name: string;
  tagline: string;
  /** What the plan includes today. */
  features: string[];
  /** Announced, not built yet: shown with the "soon" badge. */
  soon: string[];
};

/** Pricing strings shared by the landing page and the in-app billing screen
 * (BillingPlans), so both always say the same thing. */
export type PricingShared = {
  monthly: string;
  annual: string;
  annualNote: string;
  trialNote: string;
  mostPopular: string;
  soonBadge: string;
  price: PriceLabels;
  /** "Grátis": no subscription, no card. */
  free: PlanText & { price: string; cta: string };
  plans: Record<SellablePlanKey, PlanText>;
};

export const PRICING_SHARED: Record<SiteLocale, PricingShared> = {
  en: {
    monthly: "Monthly",
    annual: "Annual",
    annualNote: "2 months free",
    trialNote: "14-day free trial",
    mostPopular: "Most popular",
    soonBadge: "soon",
    price: { from: "From", perMonth: "/mo", perYear: "/yr", perLocation: " per location" },
    free: {
      name: "Free",
      price: "€0",
      tagline: "1 menu, in its original language",
      features: [
        "1 digital menu with QR code (PNG and SVG)",
        "Translation into 22 languages, AI photos, allergens and PDF in the dashboard",
        "Published in the original language only",
        "1 AI import a month (PDF or up to 5 photos)",
        "No card needed · “Made with MENUO” at the bottom",
      ],
      soon: [],
      cta: "Start free",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Up to 3 menus · 1 establishment",
        features: [
          "Up to 3 digital menus",
          "Published in all 22 languages, with your own corrections",
          "All 14 EU allergens, in every language",
          "AI dish photos and PDF export",
          "No MENUO branding",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Unlimited menus · 1 establishment",
        features: ["Unlimited menus", "Everything in Essential", "Glossary for your own terms", "Call the waiter and ask for the bill", "Table ordering, kitchen display and 1 printer", "Language report and review requests"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hotels and large venues",
        features: ["Unlimited menus", "Everything in Service", "Stations and spaces (bar, terrace, room service)", "Unlimited printers"],
        soon: [],
      },
      groups: {
        name: "Groups",
        tagline: "From 3 establishments",
        features: ["Everything in Service, for each location", "From 3 establishments", "Glossary shared by the group", "Master menu copied to every location", "Prices and sold-out dishes for all locations at once", "One panel with every location"],
        soon: [],
      },
    },
  },
  es: {
    monthly: "Mensual",
    annual: "Anual",
    annualNote: "2 meses gratis",
    trialNote: "Prueba gratis de 14 días",
    mostPopular: "Más popular",
    soonBadge: "pronto",
    price: { locale: "es-ES", from: "Desde", perMonth: "/mes", perYear: "/año", perLocation: " por local" },
    free: {
      name: "Gratis",
      price: "0 €",
      tagline: "1 carta, en su idioma original",
      features: [
        "1 carta digital con código QR (PNG y SVG)",
        "Traducción a 22 idiomas, fotos con IA, alérgenos y PDF en el panel",
        "Publicada solo en el idioma original",
        "1 importación con IA al mes (PDF o hasta 5 fotos)",
        "Sin tarjeta · «Hecho con MENUO» al final",
      ],
      soon: [],
      cta: "Empezar gratis",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Hasta 3 cartas · 1 establecimiento",
        features: [
          "Hasta 3 cartas digitales",
          "Publicada en los 22 idiomas, con tus propias correcciones",
          "Los 14 alérgenos de la UE, en todos los idiomas",
          "Fotos de platos con IA y exportación en PDF",
          "Sin la marca MENUO",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Cartas ilimitadas · 1 establecimiento",
        features: ["Cartas ilimitadas", "Todo lo de Essential", "Glosario con tus propios términos", "Llamar al camarero y pedir la cuenta", "Pedidos en mesa, pantalla de cocina y 1 impresora", "Informe de idiomas y petición de reseñas"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hoteles y locales grandes",
        features: ["Cartas ilimitadas", "Todo lo de Service", "Estaciones y espacios (bar, terraza, room service)", "Impresoras ilimitadas"],
        soon: [],
      },
      groups: {
        name: "Grupos",
        tagline: "Desde 3 establecimientos",
        features: ["Todo lo de Service, en cada local", "Desde 3 establecimientos", "Glosario compartido por el grupo", "Menú maestro copiado a todos los locales", "Precios y agotados de todos los locales a la vez", "Un panel con todos los locales"],
        soon: [],
      },
    },
  },
  pt: {
    monthly: "Mensal",
    annual: "Anual",
    annualNote: "2 meses grátis",
    trialNote: "Teste grátis de 14 dias",
    mostPopular: "Mais popular",
    soonBadge: "em breve",
    price: { locale: "pt-PT", from: "A partir de", perMonth: "/mês", perYear: "/ano", perLocation: " por local" },
    free: {
      name: "Grátis",
      price: "0 €",
      tagline: "1 menu, no idioma original",
      features: [
        "1 menu digital com código QR (PNG e SVG)",
        "Tradução para 22 idiomas, fotografias com IA, alergénios e PDF no painel",
        "Publicado só no idioma original",
        "1 importação com IA por mês (PDF ou até 5 fotografias)",
        "Sem cartão · “Feito com MENUO” no fim",
      ],
      soon: [],
      cta: "Começar grátis",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Até 3 menus · 1 estabelecimento",
        features: [
          "Até 3 menus digitais",
          "Publicado nos 22 idiomas, com as suas correções",
          "Os 14 alergénios da UE, em todos os idiomas",
          "Fotografias dos pratos com IA e exportação em PDF",
          "Sem a marca MENUO",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menus ilimitados · 1 estabelecimento",
        features: ["Menus ilimitados", "Tudo o que o Essential inclui", "Glossário com os seus termos", "Chamar o empregado e pedir a conta", "Pedidos na mesa, ecrã da cozinha e 1 impressora", "Relatório de idiomas e pedido de avaliações"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hotéis e grandes espaços",
        features: ["Menus ilimitados", "Tudo o que o Service inclui", "Estações e espaços (bar, esplanada, room service)", "Impressoras ilimitadas"],
        soon: [],
      },
      groups: {
        name: "Grupos",
        tagline: "A partir de 3 estabelecimentos",
        features: ["Tudo o que o Service inclui, em cada local", "A partir de 3 estabelecimentos", "Glossário partilhado pelo grupo", "Menu mestre copiado para todos os locais", "Preços e esgotados de todos os locais de uma vez", "Um painel com todos os locais"],
        soon: [],
      },
    },
  },
  it: {
    monthly: "Mensile",
    annual: "Annuale",
    annualNote: "2 mesi gratis",
    trialNote: "Prova gratuita di 14 giorni",
    mostPopular: "Il più scelto",
    soonBadge: "in arrivo",
    price: { locale: "it-IT", from: "Da", perMonth: "/mese", perYear: "/anno", perLocation: " per locale" },
    free: {
      name: "Gratuito",
      price: "0 €",
      tagline: "1 menu, nella lingua originale",
      features: [
        "1 menu digitale con codice QR (PNG e SVG)",
        "Traduzione in 22 lingue, foto con IA, allergeni e PDF nel pannello",
        "Pubblicato solo nella lingua originale",
        "1 importazione con IA al mese (PDF o fino a 5 foto)",
        "Nessuna carta · «Fatto con MENUO» in fondo",
      ],
      soon: [],
      cta: "Inizia gratis",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Fino a 3 menu · 1 locale",
        features: [
          "Fino a 3 menu digitali",
          "Pubblicato in tutte le 22 lingue, con le tue correzioni",
          "Tutti i 14 allergeni UE, in ogni lingua",
          "Foto dei piatti con IA ed esportazione in PDF",
          "Senza il marchio MENUO",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menu illimitati · 1 locale",
        features: ["Menu illimitati", "Tutto ciò che include Essential", "Glossario con i tuoi termini", "Chiamare il cameriere e chiedere il conto", "Ordini al tavolo, schermo cucina e 1 stampante", "Report delle lingue e richiesta di recensioni"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hotel e grandi locali",
        features: ["Menu illimitati", "Tutto ciò che include Service", "Postazioni e spazi (bar, terrazza, room service)", "Stampanti illimitate"],
        soon: [],
      },
      groups: {
        name: "Gruppi",
        tagline: "Da 3 locali",
        features: ["Tutto ciò che include Service, per ogni locale", "Da 3 locali", "Glossario condiviso dal gruppo", "Menu master copiato in tutti i locali", "Prezzi ed esauriti di tutti i locali in un colpo", "Un pannello con tutti i locali"],
        soon: [],
      },
    },
  },
  de: {
    monthly: "Monatlich",
    annual: "Jährlich",
    annualNote: "2 Monate gratis",
    trialNote: "14 Tage kostenlos testen",
    mostPopular: "Am beliebtesten",
    soonBadge: "bald",
    price: { locale: "de-DE", from: "Ab", perMonth: "/Monat", perYear: "/Jahr", perLocation: " pro Standort" },
    free: {
      name: "Kostenlos",
      price: "0 €",
      tagline: "1 Speisekarte, in der Originalsprache",
      features: [
        "1 digitale Speisekarte mit QR-Code (PNG und SVG)",
        "Übersetzung in 22 Sprachen, KI-Fotos, Allergene und PDF im Dashboard",
        "Veröffentlicht nur in der Originalsprache",
        "1 KI-Import pro Monat (PDF oder bis zu 5 Fotos)",
        "Keine Karte nötig · „Erstellt mit MENUO“ am Ende",
      ],
      soon: [],
      cta: "Kostenlos starten",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Bis zu 3 Speisekarten · 1 Betrieb",
        features: [
          "Bis zu 3 digitale Speisekarten",
          "Veröffentlicht in allen 22 Sprachen, mit Ihren eigenen Korrekturen",
          "Alle 14 EU-Allergene, in jeder Sprache",
          "KI-Gerichtfotos und PDF-Export",
          "Ohne MENUO-Branding",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Unbegrenzte Speisekarten · 1 Betrieb",
        features: ["Unbegrenzte Speisekarten", "Alles aus Essential", "Glossar mit Ihren eigenen Begriffen", "Kellner rufen und die Rechnung anfordern", "Bestellung am Tisch, Küchendisplay und 1 Drucker", "Sprachbericht und Bewertungsanfragen"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hotels und große Betriebe",
        features: ["Unbegrenzte Speisekarten", "Alles aus Service", "Stationen und Bereiche (Bar, Terrasse, Zimmerservice)", "Unbegrenzte Drucker"],
        soon: [],
      },
      groups: {
        name: "Gruppen",
        tagline: "Ab 3 Betrieben",
        features: ["Alles aus Service, für jeden Standort", "Ab 3 Betrieben", "Gemeinsames Glossar der Gruppe", "Master-Speisekarte für alle Standorte", "Preise und Ausverkauft für alle Standorte auf einmal", "Ein Panel mit allen Standorten"],
        soon: [],
      },
    },
  },
  fr: {
    monthly: "Mensuel",
    annual: "Annuel",
    annualNote: "2 mois offerts",
    trialNote: "Essai gratuit de 14 jours",
    mostPopular: "Le plus populaire",
    soonBadge: "bientôt",
    price: { locale: "fr-FR", from: "À partir de", perMonth: "/mois", perYear: "/an", perLocation: " par établissement" },
    free: {
      name: "Gratuit",
      price: "0 €",
      tagline: "1 menu, dans sa langue d’origine",
      features: [
        "1 menu numérique avec QR code (PNG et SVG)",
        "Traduction en 22 langues, photos par IA, allergènes et PDF dans le tableau de bord",
        "Publié uniquement dans la langue d’origine",
        "1 import par IA par mois (PDF ou jusqu’à 5 photos)",
        "Sans carte · « Fait avec MENUO » en bas de page",
      ],
      soon: [],
      cta: "Commencer gratuitement",
    },
    plans: {
      essential: {
        name: "Essential",
        tagline: "Jusqu’à 3 menus · 1 établissement",
        features: [
          "Jusqu’à 3 menus numériques",
          "Publié dans les 22 langues, avec vos propres corrections",
          "Les 14 allergènes de l’UE, dans toutes les langues",
          "Photos des plats par IA et export PDF",
          "Sans la marque MENUO",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menus illimités · 1 établissement",
        features: ["Menus illimités", "Tout ce qu’inclut Essential", "Glossaire avec vos propres termes", "Appeler le serveur et demander l’addition", "Commande à table, écran cuisine et 1 imprimante", "Rapport des langues et demande d’avis"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hôtels et grands établissements",
        features: ["Menus illimités", "Tout ce qu’inclut Service", "Postes et espaces (bar, terrasse, room service)", "Imprimantes illimitées"],
        soon: [],
      },
      groups: {
        name: "Groupes",
        tagline: "À partir de 3 établissements",
        features: ["Tout ce qu’inclut Service, pour chaque établissement", "À partir de 3 établissements", "Glossaire partagé par le groupe", "Menu maître copié dans tous les établissements", "Prix et ruptures de tous les établissements en une fois", "Un tableau de bord avec tous les établissements"],
        soon: [],
      },
    },
  },
};
