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
        "Published in the original language only",
        "Menu import from a PDF or photo",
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
          "Menu translated into 22 languages",
          "All 14 EU allergens, in every language",
          "AI dish photos",
          "PDF export of the menu",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Unlimited menus · 1 establishment",
        features: ["Unlimited menus", "Everything in Essential", "Guests order from their phone at the table, in their own language", "Orders reach the kitchen in your language: kitchen screen and 1 printer", "One tap on the menu calls the waiter or asks for the bill", "Language report and Google review requests", "Glossary for your own terms"],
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
        "Publicada solo en el idioma original",
        "Importación de la carta desde PDF o foto",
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
          "Traducción de la carta a 22 idiomas",
          "Los 14 alérgenos de la UE, en todos los idiomas",
          "Fotos de los platos con IA",
          "Exportación de la carta en PDF",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Cartas ilimitadas · 1 establecimiento",
        features: ["Cartas ilimitadas", "Todo lo de Essential", "El cliente pide desde el móvil en la mesa, en su idioma", "Los pedidos llegan a cocina en tu idioma: pantalla de cocina y 1 impresora", "Un toque en la carta llama al camarero o pide la cuenta", "Informe de idiomas y petición de reseñas en Google", "Glosario con tus propios términos"],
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
        "Publicado só no idioma original",
        "Importação do menu por PDF ou foto",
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
          "Tradução do menu para 22 idiomas",
          "Os 14 alergénios da UE, em todos os idiomas",
          "Fotografias dos pratos com IA",
          "Exportação do menu em PDF",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menus ilimitados · 1 estabelecimento",
        features: ["Menus ilimitados", "Tudo o que o Essential inclui", "O cliente faz o pedido pelo telemóvel na mesa, no idioma dele", "Os pedidos chegam à cozinha no seu idioma: ecrã da cozinha e 1 impressora", "Um toque no menu chama o empregado ou pede a conta", "Relatório de idiomas e pedido de avaliações no Google", "Glossário com os seus termos"],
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
        "Pubblicato solo nella lingua originale",
        "Importazione del menu da PDF o foto",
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
          "Traduzione del menu in 22 lingue",
          "Tutti i 14 allergeni UE, in ogni lingua",
          "Foto dei piatti con IA",
          "Esportazione del menu in PDF",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menu illimitati · 1 locale",
        features: ["Menu illimitati", "Tutto ciò che include Essential", "Il cliente ordina dal telefono al tavolo, nella sua lingua", "Gli ordini arrivano in cucina nella tua lingua: schermo cucina e 1 stampante", "Un tocco sul menu chiama il cameriere o chiede il conto", "Report delle lingue e richiesta di recensioni su Google", "Glossario con i tuoi termini"],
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
        "Veröffentlicht nur in der Originalsprache",
        "Import der Speisekarte aus PDF oder Foto",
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
          "Übersetzung der Speisekarte in 22 Sprachen",
          "Alle 14 EU-Allergene, in jeder Sprache",
          "KI-Fotos der Gerichte",
          "PDF-Export der Speisekarte",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Unbegrenzte Speisekarten · 1 Betrieb",
        features: ["Unbegrenzte Speisekarten", "Alles aus Essential", "Gäste bestellen am Tisch per Handy, in ihrer eigenen Sprache", "Bestellungen kommen in Ihrer Sprache in der Küche an: Küchendisplay und 1 Drucker", "Ein Tipp auf der Speisekarte ruft den Kellner oder fordert die Rechnung an", "Sprachbericht und Google-Bewertungsanfragen", "Glossar mit Ihren eigenen Begriffen"],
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
        "Publié uniquement dans la langue d’origine",
        "Import du menu depuis un PDF ou une photo",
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
          "Traduction du menu en 22 langues",
          "Les 14 allergènes de l’UE, dans toutes les langues",
          "Photos des plats par IA",
          "Export du menu en PDF",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menus illimités · 1 établissement",
        features: ["Menus illimités", "Tout ce qu’inclut Essential", "Le client commande depuis son téléphone à table, dans sa langue", "Les commandes arrivent en cuisine dans votre langue : écran cuisine et 1 imprimante", "Un geste sur le menu appelle le serveur ou demande l’addition", "Rapport des langues et demandes d’avis Google", "Glossaire avec vos propres termes"],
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
  // Brazilian market (/br): prices in reais, no allergens.
  br: {
    monthly: "Mensal",
    annual: "Anual",
    annualNote: "2 meses grátis",
    trialNote: "Teste grátis de 14 dias",
    mostPopular: "Mais popular",
    soonBadge: "em breve",
    price: { locale: "pt-BR", currency: "BRL", from: "A partir de", perMonth: "/mês", perYear: "/ano", perLocation: " por local" },
    free: {
      name: "Grátis",
      price: "R$ 0",
      tagline: "1 menu, no idioma original",
      features: [
        "1 menu digital com QR code (PNG e SVG)",
        "Publicado só no idioma original",
        "Importação do menu por PDF ou foto",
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
          "Tradução do menu para 22 idiomas",
          "Fotos dos pratos com IA",
          "Exportação do menu em PDF",
        ],
        soon: [],
      },
      service: {
        name: "Service",
        tagline: "Menus ilimitados · 1 estabelecimento",
        features: ["Menus ilimitados", "Tudo o que o Essential inclui", "O cliente faz o pedido pelo celular na mesa, no idioma dele", "Os pedidos chegam à cozinha no seu idioma: tela da cozinha e 1 impressora", "Um toque no menu chama o garçom ou pede a conta", "Relatório de idiomas e pedido de avaliações no Google", "Glossário com os seus termos"],
        soon: [],
      },
      "hospitality-v2": {
        name: "Hospitality",
        tagline: "Hotéis e grandes espaços",
        features: ["Menus ilimitados", "Tudo o que o Service inclui", "Estações e espaços (bar, área externa, room service)", "Impressoras ilimitadas"],
        soon: [],
      },
      groups: {
        name: "Grupos",
        tagline: "A partir de 3 estabelecimentos",
        features: ["Tudo o que o Service inclui, em cada local", "A partir de 3 estabelecimentos", "Glossário compartilhado pelo grupo", "Menu mestre copiado para todos os locais", "Preços e esgotados de todos os locais de uma vez", "Um painel com todos os locais"],
        soon: [],
      },
    },
  },
};
