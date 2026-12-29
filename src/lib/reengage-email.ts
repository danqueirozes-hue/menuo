import { escapeHtml, firstName } from "@/lib/onboarding-email";
import { SITE_LOCALES, SiteLocale } from "@/lib/landing-content";

/** "You're close to more tourists" — sent 24 h after the last sign-in to
 * accounts that still have no plan (api/cron/onboarding-email). Written in
 * the landing language the visitor signed up from. Every claim here must stay
 * true for a new account: 14-day free trial (card required, cancel before it
 * ends), PDF/photo import, 22 languages on the same QR code, allergens. */

type Copy = {
  subject: string;
  greeting: string;
  intro: string;
  listTitle: string;
  bullets: string[];
  closing: string;
  cta: string;
  questions: string;
  signoff: string;
  team: string;
};

const COPY: Record<SiteLocale, Copy> = {
  pt: {
    subject: "Você está perto de atrair mais turistas para o seu restaurante com o MENUO",
    greeting: "Olá {name},",
    intro:
      "A conta do <strong>{restaurant}</strong> já está criada. Em poucos minutos o seu menu pode falar a língua de cada cliente que entra pela porta.",
    listTitle: "Tudo o que tem à sua espera:",
    bullets: [
      "<strong>Só paga se gostar do MENUO ;D</strong> — Use a plataforma 14 dias grátis e cancele quando quiser antes do fim.",
      "<strong>Importe o seu menu automaticamente</strong> a partir de um PDF ou de uma foto.",
      "<strong>Traduza o seu menu para 22 idiomas</strong> sem mudar o código QR.",
      "<strong>Aumente a receita do seu restaurante:</strong> quem entende o menu pede com mais confiança.",
      "<strong>Indique todos os alergénios</strong> em cada prato.",
    ],
    closing: "São muitos benefícios por muito pouco: menos de 35 cêntimos por dia no plano Essential.",
    cta: "Continuar o meu menu",
    questions: "Tem dúvidas? Basta responder a este e-mail: responde-lhe uma pessoa real.",
    signoff: "Até breve,",
    team: "A equipa MENUO",
  },
  br: {
    subject: "Você está perto de atrair mais turistas para seu restaurante com o MENUO",
    greeting: "Olá {name},",
    intro:
      "A conta do <strong>{restaurant}</strong> já está criada. Em poucos minutos seu menu pode falar a língua de cada cliente que entra pela porta.",
    listTitle: "Tudo o que espera por você:",
    bullets: [
      "<strong>Você só paga se gostar do MENUO ;D</strong> — Use a plataforma 14 dias grátis e cancele quando quiser antes do fim.",
      "<strong>Importe seu menu automaticamente</strong> a partir de um PDF ou de uma foto.",
      "<strong>Traduza seu menu para 22 idiomas</strong> sem mudar o código QR.",
      "<strong>Aumente a receita do seu restaurante:</strong> quem entende o menu pede com mais confiança.",
    ],
    closing: "São muitos benefícios por muito pouco: menos de R$ 1,70 por dia no plano Essential.",
    cta: "Continuar meu menu",
    questions: "Tem dúvidas? Basta responder a este e-mail: quem responde é uma pessoa de verdade.",
    signoff: "Até breve,",
    team: "A equipe MENUO",
  },
  it: {
    subject: "Sei vicino ad attirare più turisti nel tuo ristorante con MENUO",
    greeting: "Ciao {name},",
    intro:
      "L'account di <strong>{restaurant}</strong> è già pronto. In pochi minuti il tuo menu può parlare la lingua di ogni cliente che entra dalla porta.",
    listTitle: "Ecco cosa ti aspetta:",
    bullets: [
      "<strong>Paghi solo se MENUO ti piace ;D</strong> — Usa la piattaforma gratis per 14 giorni e disdici quando vuoi prima della fine.",
      "<strong>Importa il tuo menu in automatico</strong> da un PDF o da una foto.",
      "<strong>Traduci il tuo menu in 22 lingue</strong> senza cambiare il codice QR.",
      "<strong>Aumenta gli incassi del tuo ristorante:</strong> chi capisce il menu ordina con più fiducia.",
      "<strong>Indica tutti gli allergeni</strong> di ogni piatto.",
    ],
    closing: "Tanti vantaggi per pochissimo: meno di due caffè a settimana con il piano Essential.",
    cta: "Continua il tuo menu",
    questions: "Hai domande? Rispondi pure a questa e-mail: ti risponde una persona vera.",
    signoff: "A presto,",
    team: "Il team MENUO",
  },
  en: {
    subject: "You're close to attracting more tourists to your restaurant with MENUO",
    greeting: "Hi {name},",
    intro:
      "Your <strong>{restaurant}</strong> account is ready. In a few minutes your menu can speak the language of every guest who walks in.",
    listTitle: "Here's what's waiting for you:",
    bullets: [
      "<strong>You only pay if you like MENUO ;D</strong> — Use the platform free for 14 days and cancel anytime before it ends.",
      "<strong>Import your menu automatically</strong> from a PDF or a photo.",
      "<strong>Translate your menu into 22 languages</strong> without changing your QR code.",
      "<strong>Increase your restaurant's revenue:</strong> guests who understand the menu order with more confidence.",
      "<strong>Show every allergen</strong> on each dish.",
    ],
    closing: "That's a lot of benefits for very little: less than a coffee a week on the Essential plan.",
    cta: "Continue my menu",
    questions: "Any questions? Just reply to this email — a real person will answer.",
    signoff: "See you soon,",
    team: "The MENUO team",
  },
  es: {
    subject: "Estás cerca de atraer más turistas a tu restaurante con MENUO",
    greeting: "Hola {name}:",
    intro:
      "La cuenta de <strong>{restaurant}</strong> ya está creada. En pocos minutos tu carta puede hablar el idioma de cada cliente que entra por la puerta.",
    listTitle: "Esto es lo que te espera:",
    bullets: [
      "<strong>Solo pagas si MENUO te gusta ;D</strong> — Usa la plataforma gratis durante 14 días y cancela cuando quieras antes de que termine.",
      "<strong>Importa tu carta automáticamente</strong> desde un PDF o una foto.",
      "<strong>Traduce tu carta a 22 idiomas</strong> sin cambiar el código QR.",
      "<strong>Aumenta los ingresos de tu restaurante:</strong> quien entiende la carta pide con más confianza.",
      "<strong>Indica todos los alérgenos</strong> de cada plato.",
    ],
    closing: "Muchas ventajas por muy poco: menos que dos cafés a la semana con el plan Essential.",
    cta: "Continuar mi carta",
    questions: "¿Tienes dudas? Responde a este correo: te contestará una persona de verdad.",
    signoff: "¡Hasta pronto!",
    team: "El equipo de MENUO",
  },
  fr: {
    subject: "Vous êtes tout près d'attirer plus de touristes dans votre restaurant avec MENUO",
    greeting: "Bonjour {name},",
    intro:
      "Le compte de <strong>{restaurant}</strong> est déjà créé. En quelques minutes, votre menu peut parler la langue de chaque client qui franchit votre porte.",
    listTitle: "Voici ce qui vous attend :",
    bullets: [
      "<strong>Vous ne payez que si MENUO vous plaît ;D</strong> — Utilisez la plateforme gratuitement pendant 14 jours et résiliez quand vous voulez avant la fin.",
      "<strong>Importez votre menu automatiquement</strong> à partir d'un PDF ou d'une photo.",
      "<strong>Traduisez votre menu en 22 langues</strong> sans changer de QR code.",
      "<strong>Augmentez le chiffre d'affaires de votre restaurant :</strong> un client qui comprend le menu commande avec plus d'assurance.",
      "<strong>Indiquez tous les allergènes</strong> de chaque plat.",
    ],
    closing: "Beaucoup d'avantages pour très peu : moins de deux cafés par semaine avec la formule Essential.",
    cta: "Continuer mon menu",
    questions: "Une question ? Répondez simplement à cet e-mail : une vraie personne vous répondra.",
    signoff: "À bientôt,",
    team: "L'équipe MENUO",
  },
  de: {
    subject: "Sie sind nah dran, mit MENUO mehr Touristen in Ihr Restaurant zu holen",
    greeting: "Hallo {name},",
    intro:
      "Das Konto für <strong>{restaurant}</strong> ist bereits angelegt. In wenigen Minuten spricht Ihre Speisekarte die Sprache jedes Gastes, der zur Tür hereinkommt.",
    listTitle: "Das erwartet Sie:",
    bullets: [
      "<strong>Sie zahlen nur, wenn Ihnen MENUO gefällt ;D</strong> — Nutzen Sie die Plattform 14 Tage kostenlos und kündigen Sie jederzeit vor Ablauf.",
      "<strong>Importieren Sie Ihre Speisekarte automatisch</strong> aus einem PDF oder Foto.",
      "<strong>Übersetzen Sie Ihre Speisekarte in 22 Sprachen</strong>, ohne den QR-Code zu ändern.",
      "<strong>Steigern Sie den Umsatz Ihres Restaurants:</strong> Wer die Karte versteht, bestellt mit mehr Vertrauen.",
      "<strong>Geben Sie alle Allergene an</strong>, bei jedem Gericht.",
    ],
    closing: "Viele Vorteile für sehr wenig Geld: weniger als ein Kaffee pro Woche im Essential-Tarif.",
    cta: "Meine Speisekarte fortsetzen",
    questions: "Fragen? Antworten Sie einfach auf diese E-Mail – ein echter Mensch antwortet Ihnen.",
    signoff: "Bis bald,",
    team: "Ihr MENUO-Team",
  },
};

/** Signup language when we have it; older accounts fall back to their first
 * menu's language when it is one of the landing languages, else English. */
export function reengageLocale(signupLocale: string | null | undefined, menuLanguage: string | null | undefined): SiteLocale {
  const pick = (v: string | null | undefined) => SITE_LOCALES.find((l) => l === v?.slice(0, 2).toLowerCase());
  return pick(signupLocale) ?? pick(menuLanguage) ?? "en";
}

const P = 'style="color:#333; line-height:1.6; margin:0 0 16px;"';

export function buildReengageEmail({
  locale,
  name,
  restaurant,
  dashboardUrl,
}: {
  locale: SiteLocale;
  name: string;
  restaurant: string;
  /** The account's dashboard: building is free, the card comes at publish. */
  dashboardUrl: string;
}): { subject: string; html: string } {
  const t = COPY[locale];
  const html = `
    <div style="font-family: -apple-system, Segoe UI, sans-serif; max-width: 520px; margin: 0 auto; padding: 8px;">
      <p ${P}>${t.greeting.replace("{name}", firstName(name))}</p>
      <p style="color:#0b2d5b; font-size:20px; line-height:1.35; font-weight:600; margin:0 0 16px;">${t.subject}</p>
      <p ${P}>${t.intro.replace("{restaurant}", escapeHtml(restaurant.trim()))}</p>
      <p style="color:#333; line-height:1.6; margin:0 0 8px;">${t.listTitle}</p>
      <ul style="color:#333; line-height:1.6; margin:0 0 16px; padding-left:20px;">
        ${t.bullets.map((b) => `<li style="margin:0 0 8px;">${b}</li>`).join("")}
      </ul>
      <p ${P}>${t.closing}</p>
      <p style="margin: 28px 0;">
        <a href="${dashboardUrl}" style="display:inline-block;background:#ffb020;color:#0b2d5b;padding:12px 28px;border-radius:999px;text-decoration:none;font-weight:600;">
          ${t.cta}
        </a>
      </p>
      <p ${P}>${t.questions}</p>
      <p style="color:#333; line-height:1.6; margin:0;">${t.signoff}<br />${t.team}</p>
    </div>
  `;
  return { subject: t.subject, html };
}
