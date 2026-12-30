import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

export const fr: LandingDict = {
  nav: { demo: "Démo", how: "Comment ça marche", service: "Service à table", hotels: "Hôtels", pricing: "Tarifs", faq: "FAQ", login: "Connexion" },
  cta: "Commencer gratuitement",
  hero: {
    eyebrow: "Pour les restaurants qui accueillent le monde",
    titlePlain: "Un menu.",
    titleHighlight: "Toutes les langues.",
    subtitle:
      "Importez une photo ou le PDF de votre carte : en quelques minutes, elle devient un menu digital en 22 langues, avec des allergènes conformes. Les clients étrangers scannent un QR code et lisent tout dans leur langue, sans télécharger d'application.",
    cta2: "Essayer la démo",
    trust: ["Formule gratuite, sans carte","14 jours gratuits sur les formules payantes","Aucune app pour les clients"],
    imageAlt: "Chevalet MENUO avec QR code sur une table de restaurant dans la campagne toscane",
  },
  demo: {
    title: "Découvrez votre menu avec les yeux d'un touriste",
    text: "Scannez le QR code ou touchez le bouton : le menu d'une trattoria d'exemple s'ouvre, exactement comme vos clients le verraient.",
    bullets: ["Changez de langue d'un seul geste", "Filtrez les plats sans gluten, sans crustacés ou végans"],
    namesBullet: "Voyez comment les noms des plats restent dans la langue d'origine",
    button: "Ouvrir le menu d'exemple",
    scan: "Scannez avec votre téléphone",
  },
  benefits: {
    title: "Un menu que vos clients comprennent est un menu sur lequel ils dépensent plus",
    items: [
      {
        title: "Ticket moyen plus élevé",
        description: "Quand on comprend ce qu'on commande, on ose davantage : entrées, plats signature, vin.",
      },
      {
        title: "Allergènes toujours conformes",
        description:
          "Les 14 allergènes exigés par le règlement (UE) 1169/2011 sont signalés et traduits dans chaque langue. Le client filtre lui-même les plats qui lui conviennent.",
      },
      {
        title: "Votre équipe travaille mieux",
        description:
          "Fini d'expliquer chaque plat dans un anglais improvisé. Les commandes vont plus vite et les tables tournent plus tôt.",
      },
      {
        title: "Moins d'erreurs, de meilleurs avis",
        description:
          "Quand on sait ce qu'on a commandé, on n'a pas de mauvaise surprise, et on le dit sur Google et TripAdvisor.",
      },
    ],
  },
  how: {
    title: "De la carte papier au menu en 22 langues, en trois étapes",
    steps: [
      {
        title: "Importez une photo ou un PDF",
        description: "L'intelligence artificielle reconnaît les rubriques, les plats et les prix.",
      },
      {
        title: "Vérifiez et publiez",
        description:
          "Corrigez ce que vous voulez, ajoutez des photos et téléchargez le QR code prêt à imprimer pour les tables, la vitrine ou les tickets.",
      },
      {
        title: "Le client choisit sa langue",
        description: "Il scanne le QR, choisit l'une des 22 langues et lit le menu.",
      },
    ],
    note: "Prix et plats du jour se mettent à jour en une seule modification, dans toutes les langues.",
  },
  names: {
    title: "Le nom de vos plats reste le vôtre",
    imageAlt: "Une assiette de cacio e pepe sur une serviette bleue",
    text: "La carbonara reste la carbonara. MENUO conserve le nom d'origine et traduit la description : le client étranger comprend ce qu'il commande sans perdre l'authenticité. Chaque traduction est modifiable.",
    original: "Cacio e pepe",
    translations: [
      { lang: "EN", text: "Tonnarelli with Pecorino Romano and black pepper" },
      { lang: "DE", text: "Tonnarelli mit Pecorino Romano und schwarzem Pfeffer" },
      { lang: "ES", text: "Tonnarelli con pecorino romano y pimienta negra" },
    ],
  },
  languagesSection: { title: "22 langues, un seul menu", note: "Et d'autres à venir." },
  social: { title: "Déjà adopté par des restaurants comme le vôtre" },
  service: {
    "eyebrow": "Pour les restaurants avec service à table",
    "title": "Du menu traduit à la commande à table",
    "subtitle": "Avec la formule Service, le même QR code relie chaque table à votre équipe et à votre cuisine. Le client commande dans sa langue ; l'équipe et la cuisine reçoivent tout dans la vôtre.",
    "badge": "Formule Service",
    "main": [
      {
        "title": "Le client commande dans sa langue",
        "text": "Il choisit plats, quantités et remarques sur son téléphone. La commande arrive à l'équipe « à confirmer » : vous l'acceptez, l'ajustez ou la refusez avant qu'elle parte en cuisine.",
        "bullets": [
          "Remarques traduites pour la cuisine, avec l'original à côté",
          "Plats épuisés désactivés en un geste",
          "L'addition se règle toujours sur votre caisse : MENUO n'encaisse pas et n'émet pas de tickets"
        ],
        "imageAlt": "Client étranger qui commande sur son téléphone à une table de restaurant"
      },
      {
        "title": "Appeler le serveur et demander l'addition",
        "text": "Un QR code par table. En un geste, l'alerte arrive en quelques secondes sur l'écran de l'équipe, avec le numéro de table et la langue du client. Quand l'équipe la marque « traitée », le client voit la confirmation.",
        "bullets": [
          "Boutons dans la langue de chaque client",
          "Limites par table contre les abus"
        ],
        "imageAlt": "Serveuse qui voit sur une tablette l'appel d'une table"
      },
      {
        "title": "Écran cuisine et ticket imprimé",
        "text": "Les commandes acceptées s'affichent par ordre d'arrivée, avec le temps écoulé et une alerte sonore, sur une tablette ou un PC, sans rien installer. Le ticket sort de l'imprimante thermique, déjà dans la langue de la cuisine.",
        "bullets": [
          "Imprimantes Star (CloudPRNT) et Epson (Server Direct Print), 58 et 80 mm",
          "1 imprimante incluse ; ou impression depuis le navigateur",
          "Alerte à l'écran si l'imprimante tombe en panne"
        ],
        "imageAlt": "Tablette avec l'écran cuisine et un ticket qui sort de l'imprimante thermique"
      }
    ],
    "more": [
      {
        "title": "Des traductions qui respectent votre maison",
        "text": "Corrigez n'importe quelle traduction : votre version n'est jamais remplacée automatiquement. Dans le glossaire, choisissez les noms qui ne se traduisent pas (« bacalhau à Brás ») ou toujours de la même façon.",
        "imageAlt": "Restaurateur qui relit les traductions du menu sur son ordinateur"
      },
      {
        "title": "Rapport des langues",
        "text": "Dans quelles langues vos clients ouvrent le menu, par jour et par semaine, et quels plats chaque langue consulte et commande. Données anonymes, exportables en CSV.",
        "imageAlt": "Rapport des langues des clients sur un écran"
      },
      {
        "title": "Plus d'avis Google",
        "text": "Après le service, ou quand il demande l'addition, le client est invité à laisser un avis sur Google, dans sa langue.",
        "imageAlt": "Client qui laisse un avis 5 étoiles sur son téléphone"
      }
    ],
    "note": "Inclus dans les formules Service, Hospitality et Groupes. L'addition se règle toujours sur la caisse certifiée du restaurant."
  },
  hospitality: {
    "eyebrow": "Pour les hôtels et les grands établissements",
    "title": "Restaurant, bar, piscine et room service dans un seul système",
    "subtitle": "La formule Hospitality fait tout ce que fait Service et organise les différents services d'un hôtel ou d'un grand établissement.",
    "badge": "Formule Hospitality",
    "items": [
      {
        "title": "Postes séparés",
        "description": "Chaque section du menu va à son poste : boissons au bar, plats en cuisine. Chaque poste a son écran et son imprimante."
      },
      {
        "title": "Plusieurs espaces",
        "description": "Tables organisées par espace : salle, terrasse, piscine ou chambres. L'équipe sait toujours d'où vient chaque commande."
      },
      {
        "title": "Imprimantes illimitées",
        "description": "Une imprimante par poste, ou autant qu'il en faut, sans surcoût."
      },
      {
        "title": "Menus illimités",
        "description": "Petit-déjeuner, déjeuner, dîner, bar et room service, tous en 22 langues."
      }
    ],
    "imageAlt": "Client de l'hôtel qui consulte le menu au bord de la piscine",
    "stationsAlt": "Petit-déjeuner servi en chambre d'hôtel, avec le QR code du menu sur la table de chevet"
  },
  pricing: {
    ...PRICING_SHARED.fr,
    title: "Choisissez la formule adaptée à votre restaurant",
    subtitle:
      "Commencez gratuitement, sans carte : traduisez, ajoutez photos par IA et allergènes, et publiez dans la langue de votre menu. Les formules payantes publient dans les 22 langues ; l'essai gratuit de 14 jours demande une carte.",
    planDesc: {
      essential: "Par ex. déjeuner, dîner et carte des vins",
      service: "Restaurants avec service à table",
      "hospitality-v2": "Hôtels : restaurant, bar, petit-déjeuner et room service",
      groups: "Pour les groupes de 3 établissements ou plus",
    },
    anchor: "Moins de deux cafés par semaine",
    fiscal: "Prix HT · Facture au nom de votre entreprise (n° de TVA)",
    noCommitment: "Sans engagement : résiliable à tout moment",
    securePayment: "Paiement sécurisé par Stripe",
    noChargeTrial: "Aucun prélèvement pendant 14 jours",
  },
  faq: {
    title: "Questions fréquentes",
    items: [
      {
        q: "Faut-il une carte bancaire ?",
        a: "Pas pour la formule Gratuite : vous pouvez importer, traduire, ajouter des photos par IA et publier votre menu dans sa langue d'origine sans carte. Pour publier dans les 22 langues, démarrez l'essai gratuit de 14 jours d'une formule payante : il demande une carte et rien n'est prélevé avant la fin. Si vous résiliez avant, vous ne payez rien.",
      },
      {
        q: "Est-ce que je reçois une facture ?",
        a: "Oui. Indiquez le numéro de TVA de votre entreprise lors de l'abonnement et vous recevez chaque mois (ou chaque année) une facture à son nom.",
      },
      {
        q: "Les traductions sont-elles justes ? Puis-je les modifier ?",
        a: "Les traductions sont automatiques et vous pouvez corriger chaque texte, dans chaque langue. Les traductions modifiées à la main ne sont jamais remplacées ; si l'original change, nous vous le signalons pour relecture. Avec la formule Service, vous avez aussi un glossaire pour les noms à ne pas traduire.",
      },
      {
        q: "Mes clients doivent-ils télécharger une application ?",
        a: "Non. Ils scannent le QR code avec l'appareil photo et le menu s'ouvre dans le navigateur.",
      },
      {
        q: "Comment fonctionnent les allergènes ?",
        a: "Vous indiquez les 14 allergènes UE pour chaque plat et MENUO les affiche traduits dans chaque langue. Le client peut filtrer les plats qui lui conviennent. Les informations restent sous la responsabilité du restaurant.",
      },
      {
        q: "Si je change un prix, dois-je réimprimer le QR ?",
        a: "Non. Le QR code reste toujours le même et vos modifications sont en ligne dans toutes les langues.",
      },
      {
        q: "Qu'est-ce qui compte comme un « menu » ?",
        a: "Chaque carte séparée : par exemple déjeuner, dîner, carte des vins ou desserts.",
      },
      {
        q: "Puis-je résilier quand je veux ?",
        a: "Oui, sans engagement. Résiliez depuis votre compte à tout moment ; votre formule reste active jusqu'à la fin de la période payée.",
      },
      { q: "Les clients peuvent-ils commander depuis le menu ?", a: "Oui, avec les formules Service, Hospitality et Groupes. Le client scanne le QR code de la table, commande dans sa langue, et votre équipe confirme avant que la commande parte en cuisine. Aucun paiement dans l'app : l'addition se règle sur votre caisse, comme d'habitude." },
      { q: "Faut-il une imprimante spéciale ?", a: "Non. Le ticket peut être imprimé depuis l'écran cuisine sur n'importe quelle imprimante reliée à l'appareil. Pour une impression automatique, cela fonctionne avec les imprimantes thermiques Star (CloudPRNT) et Epson (Server Direct Print), 58 ou 80 mm." },
      { q: "MENUO émet-il des factures aux clients ?", a: "Non. MENUO n'émet ni factures ni tickets de caisse ; le ticket imprimé porte la mention « Document non fiscal ». L'addition se règle toujours sur la caisse certifiée du restaurant." },
      { q: "Cela fonctionne-t-il pour un hôtel avec bar, piscine et room service ?", a: "Oui, avec la formule Hospitality : chaque section du menu va à son poste (bar, cuisine), les tables sont organisées par espace et vous pouvez avoir autant d'imprimantes que nécessaire." },
      { q: "J’ai plusieurs restaurants. Puis-je tous les gérer au même endroit ?", a: "Oui, avec le plan Groupes. Vous gardez un menu maître et le copiez dans tous les établissements ; quand vous le modifiez, les copies sont mises à jour avec les plats, photos, allergènes et traductions. Chaque établissement garde son propre QR code, ses propres prix si vous le souhaitez, et peut masquer les plats qu’il ne sert pas. Vous pouvez aussi changer les prix ou marquer un plat en rupture dans tous les établissements en une fois, et les suivre tous dans un seul tableau de bord." },
    ],
  },
  final: {
    title: "Offrez à chaque client votre menu complet, dans sa langue",
    human: "Vous préférez parler à quelqu'un ? Nous répondons sur WhatsApp.",
    humanEmail: "Vous préférez parler à quelqu'un ? Écrivez-nous :",
    whatsapp: "Écrivez-nous sur WhatsApp",
  },
  footer: { tagline: "Un menu. Toutes les langues.", cookies: "Cookies" },
  chat: { cta: "Parlez-nous maintenant", label: "Chat en direct" },
};
