import { builderLocale, BuilderLocale } from "@/lib/builder-content";

/** Onboarding emails. Same language rule as the dashboard: the first menu's
 * source language picks PT-PT / Italian / Spanish, else English.
 * - buildOnboardingEmail: a few hours after signup, account not live yet
 *   ("empty" / "hasDishes" for the old build-first flow, "choosePlan" for
 *   card-required accounts that never finished checkout).
 * - buildTrialWelcomeEmail: the moment the free trial starts.
 * - buildTrialNudgeEmail: 48 h into the trial with no dishes yet. */

type Stage = "empty" | "hasDishes" | "choosePlan";

type Common = {
  greeting: string;
  signoff: string;
  team: string;
  questions: string;
  translations: string;
  dateLocale: string;
};

const TEXT: Record<
  BuilderLocale,
  Common & {
    empty: { subject: string; intro: string; steps: string[]; cta: string };
    hasDishes: { subject: string; intro: string; cta: string };
    choosePlan: { subject: string; intro: string; cta: string };
    welcome: { subject: string; intro: string; steps: string[]; cta: string; billingNote: string };
    nudge: { subject: string; intro: string; cta: string };
    importReady: { subject: string; intro: string; cta: string };
  }
> = {
  en: {
    greeting: "Hi {name},",
    signoff: "See you soon,",
    team: "The MENUO team",
    questions: "Any questions? Just reply to this email — a real person will answer.",
    translations: "The translations into 22 languages are automatic: you write the menu once, in your own language.",
    dateLocale: "en-GB",
    empty: {
      subject: "Your MENUO menu is 5 minutes away",
      intro: "Thanks for creating <strong>{restaurant}</strong> on MENUO! Your menu is still empty — here's how to have it live today:",
      steps: [
        "Create a section (e.g. Starters, Pizzas, Drinks).",
        "Add your dishes: name, price, photo and the 14 EU allergens.",
        "Publish for free in your menu's language and print your QR code — no card needed.",
      ],
      cta: "Build my menu",
    },
    hasDishes: {
      subject: "Your menu is ready to go live",
      intro: "Great start with <strong>{restaurant}</strong> — your menu already has {count} dishes! Publish it for free in its original language and get your QR code, no card needed. To show it in all 22 languages, start the 14-day free trial of a paid plan (card required, nothing charged for 14 days, cancel anytime).",
      cta: "Publish my menu",
    },
    choosePlan: {
      subject: "One step left to activate MENUO",
      intro: "Your <strong>{restaurant}</strong> account is created, but it isn't active yet. Choose a plan and add your card to start the 14-day free trial — nothing is charged today, and you can cancel anytime before it ends.",
      cta: "Choose my plan",
    },
    welcome: {
      subject: "Your 14-day free trial has started",
      intro: "Welcome to MENUO! Your free trial for <strong>{restaurant}</strong> is active until <strong>{date}</strong>. The best way to use it: get your menu live this week and see guests read it in their own language.",
      steps: [
        "Send a photo of your current menu (MENUO fills it in for you) or create your sections (e.g. Starters, Pizzas, Drinks).",
        "Add your dishes: name, price, photo and the 14 EU allergens.",
        "Publish and print your QR code — your table card is ready to download.",
      ],
      cta: "Build my menu",
      billingNote: "Nothing is charged before {date}. You can change plan or cancel anytime from Billing.",
    },
    nudge: {
      subject: "{days} days left in your trial — your menu is still empty",
      intro: "Your free trial for <strong>{restaurant}</strong> ends on <strong>{date}</strong>, and your menu doesn't have any dishes yet. Adding the first ones takes about 5 minutes — a few starters and drinks are a good start; you can fill in the rest later.",
      cta: "Add my first dishes",
    },
    importReady: {
      subject: "Your menu has been read: {count} dishes ready to add",
      intro: "We finished reading the <strong>{restaurant}</strong> menu you sent us and found <strong>{count} dishes</strong>. Review them and add them to your menu with one click — then it's just translating and publishing.",
      cta: "Review imported menu",
    },
  },
  pt: {
    greeting: "Olá {name},",
    signoff: "Até breve,",
    team: "A equipa MENUO",
    questions: "Alguma dúvida? Basta responder a este e-mail — quem responde é uma pessoa.",
    translations: "As traduções para 22 idiomas são automáticas: escreve o menu uma vez, no seu idioma.",
    dateLocale: "pt-PT",
    empty: {
      subject: "O seu menu MENUO está a 5 minutos de ficar pronto",
      intro: "Obrigado por criar <strong>{restaurant}</strong> no MENUO! O seu menu ainda está vazio — veja como o pôr online hoje:",
      steps: [
        "Crie uma secção (ex.: Entradas, Pratos principais, Bebidas).",
        "Adicione os pratos: nome, preço, fotografia e os 14 alergénios da UE.",
        "Publique grátis no idioma do menu e imprima o código QR — sem cartão.",
      ],
      cta: "Criar o meu menu",
    },
    hasDishes: {
      subject: "O seu menu está pronto para ficar online",
      intro: "Bom começo com <strong>{restaurant}</strong> — o seu menu já tem {count} pratos! Publique-o grátis no idioma original e obtenha o código QR, sem cartão. Para o mostrar nos 22 idiomas, comece o teste grátis de 14 dias de um plano pago (pede cartão, nada é cobrado durante 14 dias e pode cancelar quando quiser).",
      cta: "Publicar o meu menu",
    },
    choosePlan: {
      subject: "Falta um passo para ativar o MENUO",
      intro: "A conta de <strong>{restaurant}</strong> está criada, mas ainda não está ativa. Escolha um plano e adicione o seu cartão para começar o teste grátis de 14 dias — hoje não é cobrado nada e pode cancelar a qualquer momento antes do fim.",
      cta: "Escolher o meu plano",
    },
    welcome: {
      subject: "O seu teste grátis de 14 dias começou",
      intro: "Damos-lhe as boas-vindas ao MENUO! O teste grátis de <strong>{restaurant}</strong> está ativo até <strong>{date}</strong>. A melhor forma de o aproveitar: ponha o menu online esta semana e veja os clientes a lê-lo no próprio idioma.",
      steps: [
        "Envie uma fotografia do seu menu atual (o MENUO preenche-o por si) ou crie as secções (ex.: Entradas, Pratos principais, Bebidas).",
        "Adicione os pratos: nome, preço, fotografia e os 14 alergénios da UE.",
        "Publique e imprima o código QR — o cartão de mesa fica pronto a descarregar.",
      ],
      cta: "Criar o meu menu",
      billingNote: "Nada é cobrado antes de {date}. Pode mudar de plano ou cancelar a qualquer momento em Subscrição.",
    },
    nudge: {
      subject: "Faltam {days} dias de teste — o seu menu ainda está vazio",
      intro: "O teste grátis de <strong>{restaurant}</strong> termina a <strong>{date}</strong> e o seu menu ainda não tem pratos. Adicionar os primeiros demora cerca de 5 minutos — algumas entradas e bebidas são um bom começo; o resto pode completar depois.",
      cta: "Adicionar os primeiros pratos",
    },
    importReady: {
      subject: "O seu menu foi lido: {count} pratos prontos a adicionar",
      intro: "Terminámos de ler o menu de <strong>{restaurant}</strong> que nos enviou e encontrámos <strong>{count} pratos</strong>. Reveja-os e junte-os ao seu menu com um clique — depois é só traduzir e publicar.",
      cta: "Rever menu importado",
    },
  },
  br: {
    greeting: "Olá {name},",
    signoff: "Até breve,",
    team: "A equipe MENUO",
    questions: "Alguma dúvida? Basta responder a este e-mail — quem responde é uma pessoa.",
    translations: "As traduções para 22 idiomas são automáticas: você escreve o menu uma vez, no seu idioma.",
    dateLocale: "pt-BR",
    empty: {
      subject: "Seu menu MENUO está a 5 minutos de ficar pronto",
      intro: "Obrigado por criar <strong>{restaurant}</strong> no MENUO! Seu menu ainda está vazio — veja como colocá-lo online hoje:",
      steps: [
        "Crie uma seção (ex.: Entradas, Pratos principais, Bebidas).",
        "Adicione os pratos: nome, preço e foto.",
        "Publique grátis no idioma do menu e imprima o código QR — sem cartão.",
      ],
      cta: "Criar meu menu",
    },
    hasDishes: {
      subject: "Seu menu está pronto para ficar online",
      intro: "Bom começo com <strong>{restaurant}</strong> — seu menu já tem {count} pratos! Publique-o grátis no idioma original e obtenha o código QR, sem cartão. Para mostrá-lo nos 22 idiomas, comece o teste grátis de 14 dias de um plano pago (pede cartão, nada é cobrado durante 14 dias e pode cancelar quando quiser).",
      cta: "Publicar meu menu",
    },
    choosePlan: {
      subject: "Falta um passo para ativar o MENUO",
      intro: "A conta de <strong>{restaurant}</strong> está criada, mas ainda não está ativa. Escolha um plano e adicione seu cartão para começar o teste grátis de 14 dias — hoje nada é cobrado e você pode cancelar a qualquer momento antes do fim.",
      cta: "Escolher meu plano",
    },
    welcome: {
      subject: "Seu teste grátis de 14 dias começou",
      intro: "Boas-vindas ao MENUO! O teste grátis de <strong>{restaurant}</strong> está ativo até <strong>{date}</strong>. A melhor forma de aproveitar: coloque o menu online esta semana e veja os clientes lendo no próprio idioma.",
      steps: [
        "Envie uma foto do seu menu atual (o MENUO preenche tudo para você) ou crie as seções (ex.: Entradas, Pratos principais, Bebidas).",
        "Adicione os pratos: nome, preço e foto.",
        "Publique e imprima o código QR — o cartão de mesa fica pronto para baixar.",
      ],
      cta: "Criar meu menu",
      billingNote: "Nada é cobrado antes de {date}. Você pode mudar de plano ou cancelar a qualquer momento em Faturamento.",
    },
    nudge: {
      subject: "Faltam {days} dias de teste — seu menu ainda está vazio",
      intro: "O teste grátis de <strong>{restaurant}</strong> termina em <strong>{date}</strong> e seu menu ainda não tem pratos. Adicionar os primeiros demora cerca de 5 minutos — algumas entradas e bebidas são um bom começo; o resto você completa depois.",
      cta: "Adicionar os primeiros pratos",
    },
    importReady: {
      subject: "Seu menu foi lido: {count} pratos prontos para adicionar",
      intro: "Terminamos de ler o menu de <strong>{restaurant}</strong> que você nos enviou e encontramos <strong>{count} pratos</strong>. Revise-os e adicione-os ao seu menu com um clique — depois é só traduzir e publicar.",
      cta: "Revisar menu importado",
    },
  },
  it: {
    greeting: "Ciao {name},",
    signoff: "A presto,",
    team: "Il team MENUO",
    questions: "Hai domande? Rispondi pure a questa e-mail: ti risponde una persona vera.",
    translations: "Le traduzioni in 22 lingue sono automatiche: scrivi il menu una sola volta, nella tua lingua.",
    dateLocale: "it-IT",
    empty: {
      subject: "Mancano 5 minuti al tuo menu MENUO",
      intro: "Grazie per aver creato <strong>{restaurant}</strong> su MENUO! Il tuo menu è ancora vuoto: ecco come metterlo online oggi stesso:",
      steps: [
        "Crea una sezione (es.: Antipasti, Pizze, Bevande).",
        "Aggiungi i piatti: nome, prezzo, foto e i 14 allergeni UE.",
        "Pubblica gratis nella lingua del menu e stampa il codice QR, senza carta.",
      ],
      cta: "Crea il mio menu",
    },
    hasDishes: {
      subject: "Il tuo menu è pronto per andare online",
      intro: "Ottimo inizio con <strong>{restaurant}</strong>: il tuo menu ha già {count} piatti! Pubblicalo gratis nella lingua originale e ottieni il codice QR, senza carta. Per mostrarlo in tutte le 22 lingue, inizia la prova gratuita di 14 giorni di un piano a pagamento (serve la carta, nessun addebito per 14 giorni, disdici quando vuoi).",
      cta: "Pubblica il mio menu",
    },
    choosePlan: {
      subject: "Manca un passo per attivare MENUO",
      intro: "L'account di <strong>{restaurant}</strong> è stato creato, ma non è ancora attivo. Scegli un piano e aggiungi la tua carta per iniziare la prova gratuita di 14 giorni: oggi non paghi nulla e puoi disdire in qualsiasi momento prima della fine.",
      cta: "Scegli il mio piano",
    },
    welcome: {
      subject: "La tua prova gratuita di 14 giorni è iniziata",
      intro: "Ti diamo il benvenuto su MENUO! La prova gratuita di <strong>{restaurant}</strong> è attiva fino al <strong>{date}</strong>. Il modo migliore per sfruttarla: metti online il menu questa settimana e guarda i clienti leggerlo nella loro lingua.",
      steps: [
        "Invia una foto del tuo menu attuale (MENUO lo compila per te) oppure crea le sezioni (es.: Antipasti, Pizze, Bevande).",
        "Aggiungi i piatti: nome, prezzo, foto e i 14 allergeni UE.",
        "Pubblica e stampa il codice QR: il segnatavolo è pronto da scaricare.",
      ],
      cta: "Crea il mio menu",
      billingNote: "Nessun addebito prima del {date}. Puoi cambiare piano o disdire in qualsiasi momento da Abbonamento.",
    },
    nudge: {
      subject: "Mancano {days} giorni alla fine della prova: il tuo menu è ancora vuoto",
      intro: "La prova gratuita di <strong>{restaurant}</strong> termina il <strong>{date}</strong> e il tuo menu non ha ancora nessun piatto. Per aggiungere i primi bastano circa 5 minuti: qualche antipasto e le bevande sono un buon inizio, il resto puoi completarlo dopo.",
      cta: "Aggiungi i primi piatti",
    },
    importReady: {
      subject: "Il tuo menu è stato letto: {count} piatti pronti da aggiungere",
      intro: "Abbiamo finito di leggere il menu di <strong>{restaurant}</strong> che ci hai inviato: abbiamo trovato <strong>{count} piatti</strong>. Controllali e aggiungili al tuo menu con un clic: poi bastano la traduzione e la pubblicazione.",
      cta: "Controlla il menu importato",
    },
  },
  es: {
    greeting: "Hola, {name}:",
    signoff: "¡Hasta pronto!",
    team: "El equipo de MENUO",
    questions: "¿Alguna duda? Responde a este e-mail: te contestará una persona.",
    translations: "Las traducciones a 22 idiomas son automáticas: escribes el menú una sola vez, en tu idioma.",
    dateLocale: "es-ES",
    empty: {
      subject: "Tu menú MENUO está a 5 minutos de estar listo",
      intro: "¡Gracias por crear <strong>{restaurant}</strong> en MENUO! Tu menú todavía está vacío. Así puedes tenerlo online hoy mismo:",
      steps: [
        "Crea una sección (p. ej.: Entrantes, Principales, Bebidas).",
        "Añade los platos: nombre, precio, foto y los 14 alérgenos de la UE.",
        "Publica gratis en el idioma de tu carta e imprime el código QR, sin tarjeta.",
      ],
      cta: "Crear mi menú",
    },
    hasDishes: {
      subject: "Tu menú está listo para estar online",
      intro: "Buen comienzo con <strong>{restaurant}</strong>: ¡tu menú ya tiene {count} platos! Publícalo gratis en su idioma original y obtén tu código QR, sin tarjeta. Para mostrarlo en los 22 idiomas, empieza la prueba gratuita de 14 días de un plan de pago (requiere tarjeta, no se cobra nada durante 14 días y puedes cancelar cuando quieras).",
      cta: "Publicar mi menú",
    },
    choosePlan: {
      subject: "Falta un paso para activar MENUO",
      intro: "La cuenta de <strong>{restaurant}</strong> está creada, pero todavía no está activa. Elige un plan y añade tu tarjeta para empezar la prueba gratuita de 14 días: hoy no se cobra nada y puedes cancelar en cualquier momento antes de que termine.",
      cta: "Elegir mi plan",
    },
    welcome: {
      subject: "Tu prueba gratuita de 14 días ha empezado",
      intro: "¡Te damos la bienvenida a MENUO! La prueba gratuita de <strong>{restaurant}</strong> está activa hasta el <strong>{date}</strong>. La mejor forma de aprovecharla: pon el menú online esta semana y mira cómo tus clientes lo leen en su propio idioma.",
      steps: [
        "Envía una foto de tu carta actual (MENUO la rellena por ti) o crea las secciones (p. ej.: Entrantes, Principales, Bebidas).",
        "Añade los platos: nombre, precio, foto y los 14 alérgenos de la UE.",
        "Publica e imprime el código QR: la tarjeta de mesa está lista para descargar.",
      ],
      cta: "Crear mi menú",
      billingNote: "No se cobra nada antes del {date}. Puedes cambiar de plan o cancelar en cualquier momento desde Suscripción.",
    },
    nudge: {
      subject: "Quedan {days} días de prueba: tu menú sigue vacío",
      intro: "La prueba gratuita de <strong>{restaurant}</strong> termina el <strong>{date}</strong> y tu menú todavía no tiene platos. Añadir los primeros lleva unos 5 minutos: algunos entrantes y las bebidas son un buen comienzo; el resto puedes completarlo después.",
      cta: "Añadir los primeros platos",
    },
    importReady: {
      subject: "Hemos leído tu menú: {count} platos listos para añadir",
      intro: "Hemos terminado de leer la carta de <strong>{restaurant}</strong> que nos enviaste y hemos encontrado <strong>{count} platos</strong>. Revísalos y añádelos a tu menú con un clic: después solo queda traducir y publicar.",
      cta: "Revisar menú importado",
    },
  },
};

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function firstName(name: string): string {
  let first = name.trim().split(/\s+/)[0] || name;
  // Signups typed in all caps ("SARTANELLA") read as shouting in a greeting.
  if (first.length > 1 && first === first.toUpperCase()) first = first[0] + first.slice(1).toLowerCase();
  return escapeHtml(first);
}

function formatDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(date);
}

const P = 'style="color:#333; line-height:1.6; margin:0 0 16px;"';

function layout(
  t: Common,
  name: string,
  { intro, steps, extra, cta, url }: { intro: string; steps?: string[]; extra?: string[]; cta: string; url: string }
): string {
  const list = steps
    ? `<ol style="color:#333; line-height:1.7; margin:0 0 16px; padding-left:20px;">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`
    : "";
  return `
    <div style="font-family: -apple-system, Segoe UI, sans-serif; max-width: 520px; margin: 0 auto; padding: 8px;">
      <p ${P}>${t.greeting.replace("{name}", firstName(name))}</p>
      <p ${P}>${intro}</p>
      ${list}
      ${(extra ?? []).map((e) => `<p ${P}>${e}</p>`).join("")}
      <p style="margin: 28px 0;">
        <a href="${url}" style="display:inline-block;background:#ffb020;color:#0b2d5b;padding:12px 28px;border-radius:999px;text-decoration:none;font-weight:600;">
          ${cta}
        </a>
      </p>
      <p ${P}>${t.questions}</p>
      <p style="color:#333; line-height:1.6; margin:0;">${t.signoff}<br />${t.team}</p>
    </div>
  `;
}

export function buildOnboardingEmail({
  menuLanguage,
  name,
  restaurant,
  dishCount,
  cardRequired = false,
  dashboardUrl,
  billingUrl,
}: {
  menuLanguage: string | null | undefined;
  name: string;
  restaurant: string;
  dishCount: number;
  /** Card-required account without a plan: point at checkout instead. */
  cardRequired?: boolean;
  dashboardUrl: string;
  billingUrl: string;
}): { subject: string; html: string } {
  const t = TEXT[builderLocale(menuLanguage)];
  const stage: Stage = cardRequired ? "choosePlan" : dishCount > 0 ? "hasDishes" : "empty";
  const intro = t[stage].intro
    .replace("{restaurant}", escapeHtml(restaurant.trim()))
    .replace("{count}", String(dishCount));
  const html = layout(t, name, {
    intro,
    steps: stage === "empty" ? t.empty.steps : undefined,
    extra: [t.translations],
    cta: t[stage].cta,
    url: stage === "choosePlan" ? billingUrl : dashboardUrl,
  });
  return { subject: t[stage].subject, html };
}

export function buildTrialWelcomeEmail({
  menuLanguage,
  name,
  restaurant,
  trialEnd,
  dashboardUrl,
}: {
  menuLanguage: string | null | undefined;
  name: string;
  restaurant: string;
  trialEnd: Date;
  dashboardUrl: string;
}): { subject: string; html: string } {
  const t = TEXT[builderLocale(menuLanguage)];
  const date = formatDate(trialEnd, t.dateLocale);
  const html = layout(t, name, {
    intro: t.welcome.intro.replace("{restaurant}", escapeHtml(restaurant.trim())).replace("{date}", date),
    steps: t.welcome.steps,
    extra: [t.translations, t.welcome.billingNote.replace("{date}", date)],
    cta: t.welcome.cta,
    url: dashboardUrl,
  });
  return { subject: t.welcome.subject, html };
}

export function buildTrialNudgeEmail({
  menuLanguage,
  name,
  restaurant,
  trialEnd,
  dashboardUrl,
}: {
  menuLanguage: string | null | undefined;
  name: string;
  restaurant: string;
  trialEnd: Date;
  dashboardUrl: string;
}): { subject: string; html: string } {
  const t = TEXT[builderLocale(menuLanguage)];
  const days = Math.max(1, Math.ceil((trialEnd.getTime() - Date.now()) / 86_400_000));
  const html = layout(t, name, {
    intro: t.nudge.intro
      .replace("{restaurant}", escapeHtml(restaurant.trim()))
      .replace("{date}", formatDate(trialEnd, t.dateLocale)),
    extra: [t.translations],
    cta: t.nudge.cta,
    url: dashboardUrl,
  });
  return { subject: t.nudge.subject.replace("{days}", String(days)), html };
}

/** Sent once when an AI import finished but the owner left before applying it. */
export function buildImportReadyEmail({
  menuLanguage,
  name,
  restaurant,
  dishCount,
  url,
}: {
  menuLanguage: string | null | undefined;
  name: string;
  restaurant: string;
  dishCount: number;
  url: string;
}): { subject: string; html: string } {
  const t = TEXT[builderLocale(menuLanguage)];
  const html = layout(t, name, {
    intro: t.importReady.intro.replace("{restaurant}", escapeHtml(restaurant.trim())).replace("{count}", String(dishCount)),
    extra: [t.translations],
    cta: t.importReady.cta,
    url,
  });
  return { subject: t.importReady.subject.replace("{count}", String(dishCount)), html };
}
