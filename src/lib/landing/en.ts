import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

/** Master copy: every other locale translates these keys. */
export const en: LandingDict = {
  nav: { demo: "Demo", how: "How it works", service: "Table service", hotels: "Hotels", pricing: "Pricing", faq: "FAQ", login: "Log in" },
  cta: "Start free",
  hero: {
    eyebrow: "For restaurants that welcome the world",
    titlePlain: "One menu.",
    titleHighlight: "Every language.",
    subtitle:
      "Upload a photo or PDF of your menu: in minutes it becomes a digital menu in 22 languages, with allergens fully covered. Foreign guests scan one QR code and read everything in their own language, no app needed.",
    cta2: "Try the live demo",
    trust: ["Free plan, no card","14 days free on paid plans","No app for guests"],
    imageAlt: "MENUO table card with a QR code on a restaurant table in the Tuscan countryside",
  },
  demo: {
    title: "See your menu through a tourist's eyes",
    text: "Scan the QR code or tap the button to open a sample trattoria menu, exactly as your guests would see it.",
    bullets: ["Switch language in one tap", "Filter gluten-free, shellfish-free or vegan dishes"],
    namesBullet: "See how dish names stay in the original language",
    button: "Open the sample menu",
    scan: "Scan with your phone",
  },
  benefits: {
    title: "A menu your guests understand is a menu they spend more on",
    items: [
      {
        title: "Higher average ticket",
        description: "Guests who understand the dishes order with confidence: starters, signature dishes, wine.",
      },
      {
        title: "Allergens always compliant",
        description:
          "All 14 allergens required by EU Regulation 1169/2011 are flagged and translated into every language. Guests filter the dishes that suit them.",
      },
      {
        title: "Your staff works better",
        description: "No more explaining every dish in improvised English. Orders move faster and tables turn sooner.",
      },
      {
        title: "Fewer mistakes, better reviews",
        description: "Guests who know what they ordered get no surprises, and say so on Google and TripAdvisor.",
      },
    ],
  },
  how: {
    title: "From paper menu to a 22-language menu in three steps",
    steps: [
      { title: "Upload a photo or PDF", description: "AI recognises sections, dishes and prices." },
      {
        title: "Review and publish",
        description: "Edit anything, add photos and download a print-ready QR code for tables, windows or receipts.",
      },
      { title: "Guests choose their language", description: "They scan the QR, pick one of 22 languages and read the menu." },
    ],
    note: "Prices and daily specials update with one edit, in every language.",
  },
  names: {
    title: "Your dish names stay yours",
    imageAlt: "A plate of cacio e pepe on a blue napkin",
    text: "Carbonara stays carbonara. MENUO keeps the original name and translates the description, so foreign guests understand what they order without losing authenticity. Every translation can be edited.",
    original: "Cacio e pepe",
    translations: [
      { lang: "DE", text: "Tonnarelli mit Pecorino Romano und schwarzem Pfeffer" },
      { lang: "FR", text: "Tonnarelli au pecorino romano et poivre noir" },
      { lang: "ES", text: "Tonnarelli con pecorino romano y pimienta negra" },
    ],
  },
  languagesSection: { title: "22 languages, one menu", note: "More coming soon." },
  social: { title: "Already used by restaurants like yours" },
  service: {
    "eyebrow": "For restaurants with table service",
    "title": "From a translated menu to ordering at the table",
    "subtitle": "On the Service plan, the same QR code connects every table to your staff and your kitchen. Guests order in their language; staff and kitchen get everything in yours.",
    "badge": "Service plan",
    "main": [
      {
        "title": "Guests order in their own language",
        "text": "They pick dishes, quantities and notes on their phone. The order reaches your staff as “to confirm”: accept, adjust or reject it before it goes to the kitchen.",
        "bullets": [
          "Notes translated for the kitchen, with the original alongside",
          "Sold-out dishes switched off in one tap",
          "The bill still closes in your POS: MENUO doesn't take payments or issue invoices"
        ],
        "imageAlt": "Foreign guest ordering on a phone at a restaurant table"
      },
      {
        "title": "Call the waiter and ask for the bill",
        "text": "One QR code per table. With one tap, the alert reaches the staff screen within seconds, with the table number and the guest's language. When staff mark it “done”, the guest sees the confirmation.",
        "bullets": [
          "Buttons in each guest's language",
          "Per-table limits to prevent abuse"
        ],
        "imageAlt": "Waitress seeing a table alert on a tablet"
      },
      {
        "title": "Kitchen screen and printed tickets",
        "text": "Accepted orders appear in order of arrival, with elapsed time and a sound alert, on any tablet or PC, nothing to install. The ticket prints on your thermal printer, already in the kitchen's language.",
        "bullets": [
          "Star (CloudPRNT) and Epson (Server Direct Print) printers, 58 and 80 mm",
          "1 printer included; or print from the browser",
          "On-screen warning if the printer fails"
        ],
        "imageAlt": "Tablet showing the kitchen screen and a ticket coming out of a thermal printer"
      }
    ],
    "more": [
      {
        "title": "Translations that respect your house",
        "text": "Correct any translation: your version is never replaced automatically. In the glossary, choose which names are never translated (“bacalhau à Brás”) or always translated the same way.",
        "imageAlt": "Restaurant owner reviewing the menu translations on a laptop"
      },
      {
        "title": "Language report",
        "text": "Which languages guests open your menu in, by day and by week, and which dishes each language views and orders. Anonymous data, exportable to CSV.",
        "imageAlt": "Report of guests' languages on a screen"
      },
      {
        "title": "More Google reviews",
        "text": "After being served, or when asking for the bill, guests are invited to review you on Google, in their own language.",
        "imageAlt": "Guest leaving a 5-star review on a phone"
      }
    ],
    "note": "Included in the Service, Hospitality and Groups plans. The bill is still closed in the restaurant's certified POS."
  },
  hospitality: {
    "eyebrow": "For hotels and large venues",
    "title": "Restaurant, bar, pool and room service, in one system",
    "subtitle": "The Hospitality plan does everything Service does and organises the different services of a hotel or a large venue.",
    "badge": "Hospitality plan",
    "items": [
      {
        "title": "Separate stations",
        "description": "Each menu section goes to its own station: drinks to the bar, dishes to the kitchen. Every station has its own screen and printer."
      },
      {
        "title": "Several spaces",
        "description": "Tables grouped by space: dining room, terrace, pool or rooms. Staff always know where an order comes from."
      },
      {
        "title": "Unlimited printers",
        "description": "One printer per station, or as many as you need, at no extra cost."
      },
      {
        "title": "Unlimited menus",
        "description": "Breakfast, lunch, dinner, bar and room service, all in 22 languages."
      }
    ],
    "imageAlt": "Hotel guest browsing the menu by the pool",
    "stationsAlt": "Breakfast served in a hotel room, with the menu QR code on the bedside table"
  },
  pricing: {
    ...PRICING_SHARED.en,
    title: "Pick the plan that fits your restaurant",
    subtitle:
      "Start free, no card: translate, add AI photos and allergens, and publish in your menu's language. Paid plans publish in all 22 languages; the 14-day free trial needs a card.",
    planDesc: {
      essential: "E.g. lunch, dinner and wine list",
      service: "Restaurants with table service",
      "hospitality-v2": "Hotels: restaurant, bar, breakfast and room service",
      groups: "For groups with 3 or more venues",
    },
    anchor: "Less than a coffee a week",
    fiscal: "Prices exclude VAT · Invoice issued to your company",
    noCommitment: "No commitment: cancel anytime",
    securePayment: "Secure payment with Stripe",
    noChargeTrial: "Nothing charged for 14 days",
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        q: "Do I need a card?",
        a: "Not for the Free plan: you can upload, translate, add AI photos and publish your menu in its original language without a card. To publish in all 22 languages, start the 14-day free trial of a paid plan: it needs a card, and nothing is charged until it ends. Cancel before and you pay nothing.",
      },
      {
        q: "Do I get an invoice?",
        a: "Yes. Add your company's VAT number when you subscribe and you receive an invoice in your company's name every month or year.",
      },
      {
        q: "Are the translations accurate? Can I edit them?",
        a: "Translations are automatic and you can correct every text, in every language. Translations you edit by hand are never replaced; if the original changes, we flag them for review. On the Service plan you also get a glossary for names that shouldn't be translated.",
      },
      { q: "Do my guests need an app?", a: "No. They scan the QR code with their camera and the menu opens in the browser." },
      {
        q: "How do allergens work?",
        a: "You flag the 14 EU allergens for each dish and MENUO shows them translated in every language. Guests can filter the dishes that suit them. The restaurant remains responsible for the information.",
      },
      {
        q: "If I change a price, do I reprint the QR?",
        a: "No. The QR code always stays the same, and your changes go online in every language.",
      },
      { q: "What counts as a “menu”?", a: "Each separate list: for example lunch, dinner, wine list or desserts." },
      {
        q: "Can I cancel anytime?",
        a: "Yes, no commitment. Cancel from your account at any time and your plan stays active until the end of the paid period.",
      },
      { q: "Can guests order from the menu?", a: "Yes, on the Service, Hospitality and Groups plans. Guests scan the table's QR code, order in their language, and your staff confirm before the order goes to the kitchen. No payment in the app: the bill closes in your POS, as always." },
      { q: "Do I need a special printer?", a: "No. Tickets can be printed from the kitchen screen on any printer connected to the device. To print automatically, it works with Star (CloudPRNT) and Epson (Server Direct Print) thermal printers, 58 or 80 mm." },
      { q: "Does MENUO issue invoices to guests?", a: "No. MENUO doesn't issue invoices or receipts; the printed ticket says “Not a fiscal document”. The bill is still closed in the restaurant's certified POS." },
      { q: "Does it work for a hotel with a bar, pool and room service?", a: "Yes, with the Hospitality plan: each menu section goes to its own station (bar, kitchen), tables are grouped by space, and you can have as many printers as you need." },
      { q: "I have several restaurants. Can I manage them all in one place?", a: "Yes, with the Groups plan. You keep one master menu and copy it to every location; when you change it, the copies are updated with dishes, photos, allergens and translations. Each location keeps its own QR code, its own prices if you want, and can hide dishes it doesn't serve. You can also change prices or mark a dish sold out in every location at once, and follow all of them in one panel." },
    ],
  },
  final: {
    title: "Give every guest your full menu, in their language",
    human: "Rather talk to a person? We reply on WhatsApp.",
    humanEmail: "Rather talk to a person? Write to us:",
    whatsapp: "Message us on WhatsApp",
  },
  footer: { tagline: "One menu. Every language.", cookies: "Cookies" },
  chat: { cta: "Talk to us now", label: "Live chat" },
};
