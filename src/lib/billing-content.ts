import { LANDING_CONTENT, LandingDict, SiteLocale } from "@/lib/landing-content";

/** Strings the client-side BillingPlans component needs. Plan taglines,
 * features, price labels and the interval toggle are shared with the
 * landing page's pricing section so both screens always say the same thing. */
export type BillingPlansDict = Pick<
  LandingDict["pricing"],
  "monthly" | "annual" | "annualNote" | "trialNote" | "mostPopular" | "price" | "plans" | "free" | "soonBadge"
> & {
  /** BCP 47 locale for the "plan ends on" date. */
  dateLocale: string;
  subscribe: string;
  switchPlan: string;
  redirecting: string;
  currentPlan: string;
  endingSoon: string;
  cancel: string;
  cancelling: string;
  resume: string;
  resuming: string;
  cancelConfirm: string;
  activeThroughPrefix: string;
  activeThroughSuffix: string;
  noticeActivated: string;
  noticePaid: string;
  noticeCanceled: string;
  checkoutError: string;
  /** Grupos: number of locations. */
  locations: string;
  /** "{name}" = old plan name. */
  legacyCurrent: string;
  upgradeNow: string;
  downgradeLater: string;
  /** "{plan}" / "{date}": a downgrade waiting for the period end. */
  scheduledChange: string;
};

type BillingPageDict = {
  title: string;
  back: string;
  /** Banner when the owner arrives from "Publish" (payment happens at publish time). */
  welcomeTitle: string;
  welcomeBody: string;
  /** Same banner for returning customers, who get no new free trial. */
  welcomeNoTrial: string;
  /** Highlight above the plans for first-time customers (who get the free trial). */
  trialHighlight: string;
  /** Smaller line under the highlight. */
  trialCancelNote: string;
  usage: (establishments: number, maxEstablishments: number, menus: number, maxMenus: number | string) => string;
};

/** Page Stripe Checkout returns to after the card is added. */
export type BillingConfirmedDict = { title: string; body: string; primary: string; secondary: string; publishNow: string };

type BillingText = Omit<BillingPlansDict, keyof LandingDict["pricing"]> & {
  page: BillingPageDict;
  confirmed: BillingConfirmedDict;
};

const BILLING_TEXT: Record<SiteLocale, BillingText> = {
  en: {
    page: {
      title: "Billing",
      back: "← Back to dashboard",
      welcomeTitle: "One step left to publish your menu in 22 languages",
      welcomeBody: "Pick a plan and add your card to start your 14-day free trial. Right after, guests see your menu in all 22 languages.",
      welcomeNoTrial: "Pick a plan to publish your menu.",
      trialHighlight: "You're only charged after your 14-day free trial",
      trialCancelNote: "Cancel anytime.",
      usage: (e, maxE, m, maxM) =>
        `${e} of ${maxE} establishment${maxE === 1 ? "" : "s"} · ${m} of ${maxM} menus used.`,
    },
    confirmed: {
      title: "You're all set!",
      body: "Your subscription is confirmed. If you started the 14-day free trial, you won't be charged until it ends — and you can cancel anytime.",
      primary: "Go to dashboard",
      secondary: "View subscription",
      publishNow: "Publish my menu now",
    },
    dateLocale: "en-GB",
    subscribe: "Subscribe",
    switchPlan: "Switch plan",
    redirecting: "Redirecting…",
    currentPlan: "Current plan",
    endingSoon: "Ending soon",
    cancel: "Cancel",
    cancelling: "Cancelling…",
    resume: "Resume subscription",
    resuming: "Resuming…",
    cancelConfirm:
      "Cancel your subscription? You'll keep full access until the end of your current billing period — it won't renew after that.",
    activeThroughPrefix: "Your plan stays fully active through",
    activeThroughSuffix: ", then it won't renew.",
    noticeActivated: "Your subscription is now active — you can publish your menus.",
    noticePaid: "Payment received — your subscription is now active.",
    noticeCanceled: "Checkout was canceled — no changes were made.",
    checkoutError: "Could not start checkout.",
    locations: "Locations",
    legacyCurrent: "Your current plan: {name}. It's no longer sold, and you keep its price.",
    upgradeNow: "Upgrades apply right away; you only pay the difference for the rest of the period.",
    downgradeLater: "A smaller plan starts at the end of the period you've paid for. Nothing is deleted.",
    scheduledChange: "Changes to {plan} on {date}.",
  },
  es: {
    page: {
      title: "Suscripción",
      back: "← Volver al panel",
      welcomeTitle: "Solo falta un paso para publicar tu carta en 22 idiomas",
      welcomeBody: "Elige un plan y añade tu tarjeta para empezar la prueba gratuita de 14 días. Justo después, tus clientes ven la carta en los 22 idiomas.",
      welcomeNoTrial: "Elige un plan para publicar tu carta.",
      trialHighlight: "Solo se cobra cuando terminan los 14 días de prueba gratuita",
      trialCancelNote: "Puedes cancelar cuando quieras.",
      usage: (e, maxE, m, maxM) =>
        `${e} de ${maxE} establecimiento${maxE === 1 ? "" : "s"} · ${m} de ${maxM} menús usados.`,
    },
    confirmed: {
      title: "¡Todo listo!",
      body: "Tu suscripción está confirmada. Si has iniciado la prueba gratis de 14 días, no se te cobrará hasta que termine y puedes cancelar cuando quieras.",
      primary: "Ir al panel",
      secondary: "Ver suscripción",
      publishNow: "Publicar mi carta ahora",
    },
    dateLocale: "es-ES",
    subscribe: "Suscribirse",
    switchPlan: "Cambiar de plan",
    redirecting: "Redirigiendo…",
    currentPlan: "Plan actual",
    endingSoon: "Finaliza pronto",
    cancel: "Cancelar",
    cancelling: "Cancelando…",
    resume: "Reactivar suscripción",
    resuming: "Reactivando…",
    cancelConfirm:
      "¿Cancelar tu suscripción? Mantendrás el acceso completo hasta el final del período de facturación actual; después no se renovará.",
    activeThroughPrefix: "Tu plan sigue totalmente activo hasta el",
    activeThroughSuffix: "; después no se renovará.",
    noticeActivated: "Tu suscripción ya está activa: puedes publicar tus menús.",
    noticePaid: "Pago recibido: tu suscripción ya está activa.",
    noticeCanceled: "Se canceló el pago: no se ha realizado ningún cambio.",
    checkoutError: "No se pudo iniciar el pago.",
    locations: "Locales",
    legacyCurrent: "Tu plan actual: {name}. Ya no se vende y mantienes su precio.",
    upgradeNow: "Las mejoras se aplican al momento; solo pagas la diferencia del resto del período.",
    downgradeLater: "Un plan menor empieza al final del período ya pagado. No se borra nada.",
    scheduledChange: "Cambia a {plan} el {date}.",
  },
  pt: {
    page: {
      title: "Subscrição",
      back: "← Voltar ao painel",
      welcomeTitle: "Falta só um passo para publicar o seu menu em 22 idiomas",
      welcomeBody: "Escolha um plano e adicione o seu cartão para começar o teste grátis de 14 dias. Logo a seguir, os clientes veem o menu nos 22 idiomas.",
      welcomeNoTrial: "Escolha um plano para publicar o seu menu.",
      trialHighlight: "A cobrança só começa depois dos 14 dias de teste grátis",
      trialCancelNote: "Pode cancelar a qualquer momento.",
      usage: (e, maxE, m, maxM) =>
        `${e} de ${maxE} estabelecimento${maxE === 1 ? "" : "s"} · ${m} de ${maxM} menus utilizados.`,
    },
    confirmed: {
      title: "Tudo pronto!",
      body: "A sua subscrição está confirmada. Se iniciou o teste grátis de 14 dias, não será cobrado até ao fim do teste e pode cancelar quando quiser.",
      primary: "Ir para o painel",
      secondary: "Ver subscrição",
      publishNow: "Publicar o meu menu agora",
    },
    dateLocale: "pt-PT",
    subscribe: "Assinar",
    switchPlan: "Mudar de plano",
    redirecting: "A redirecionar…",
    currentPlan: "Plano atual",
    endingSoon: "Termina em breve",
    cancel: "Cancelar",
    cancelling: "A cancelar…",
    resume: "Retomar subscrição",
    resuming: "A retomar…",
    cancelConfirm:
      "Cancelar a sua subscrição? Mantém o acesso completo até ao fim do período de faturação atual; depois disso não será renovada.",
    activeThroughPrefix: "O seu plano continua totalmente ativo até",
    activeThroughSuffix: "; depois disso não será renovado.",
    noticeActivated: "A sua subscrição está ativa: já pode publicar os seus menus.",
    noticePaid: "Pagamento recebido: a sua subscrição está ativa.",
    noticeCanceled: "O pagamento foi cancelado: não foi feita nenhuma alteração.",
    checkoutError: "Não foi possível iniciar o pagamento.",
    locations: "Locais",
    legacyCurrent: "O seu plano atual: {name}. Já não é vendido e mantém o seu preço.",
    upgradeNow: "Os upgrades aplicam-se de imediato; só paga a diferença do resto do período.",
    downgradeLater: "Um plano menor começa no fim do período já pago. Nada é apagado.",
    scheduledChange: "Muda para {plan} a {date}.",
  },
  br: {
    page: {
      title: "Assinatura",
      back: "← Voltar ao painel",
      welcomeTitle: "Falta só um passo para publicar seu menu em 22 idiomas",
      welcomeBody: "Escolha um plano e adicione seu cartão para começar o teste grátis de 14 dias. Logo depois, os clientes veem o menu nos 22 idiomas.",
      welcomeNoTrial: "Escolha um plano para publicar seu menu.",
      trialHighlight: "A cobrança só começa depois dos 14 dias de teste grátis",
      trialCancelNote: "Você pode cancelar a qualquer momento.",
      usage: (e, maxE, m, maxM) =>
        `${e} de ${maxE} estabelecimento${maxE === 1 ? "" : "s"} · ${m} de ${maxM} menus usados.`,
    },
    confirmed: {
      title: "Tudo pronto!",
      body: "Sua assinatura está confirmada. Se você iniciou o teste grátis de 14 dias, não será cobrado até o fim do teste e pode cancelar quando quiser.",
      primary: "Ir para o painel",
      secondary: "Ver assinatura",
      publishNow: "Publicar meu menu agora",
    },
    dateLocale: "pt-BR",
    subscribe: "Assinar",
    switchPlan: "Mudar de plano",
    redirecting: "Redirecionando…",
    currentPlan: "Plano atual",
    endingSoon: "Termina em breve",
    cancel: "Cancelar",
    cancelling: "Cancelando…",
    resume: "Retomar assinatura",
    resuming: "Retomando…",
    cancelConfirm:
      "Cancelar sua assinatura? Você mantém o acesso completo até o fim do período de faturamento atual; depois disso não será renovada.",
    activeThroughPrefix: "Seu plano continua totalmente ativo até",
    activeThroughSuffix: "; depois disso não será renovado.",
    noticeActivated: "Sua assinatura está ativa: você já pode publicar seus menus.",
    noticePaid: "Pagamento recebido: sua assinatura está ativa.",
    noticeCanceled: "O pagamento foi cancelado: não foi feita nenhuma alteração.",
    checkoutError: "Não foi possível iniciar o pagamento.",
    locations: "Locais",
    legacyCurrent: "Seu plano atual: {name}. Não é mais vendido e mantém seu preço.",
    upgradeNow: "Os upgrades valem na hora; você só paga a diferença do resto do período.",
    downgradeLater: "Um plano menor começa no fim do período já pago. Nada é apagado.",
    scheduledChange: "Muda para {plan} em {date}.",
  },
  it: {
    page: {
      title: "Abbonamento",
      back: "← Torna alla dashboard",
      welcomeTitle: "Manca un solo passo per pubblicare il tuo menu in 22 lingue",
      welcomeBody: "Scegli un piano e aggiungi la tua carta per iniziare la prova gratuita di 14 giorni. Subito dopo, i clienti vedono il menu in tutte le 22 lingue.",
      welcomeNoTrial: "Scegli un piano per pubblicare il tuo menu.",
      trialHighlight: "L'addebito parte solo dopo i 14 giorni di prova gratuita",
      trialCancelNote: "Puoi disdire in qualsiasi momento.",
      usage: (e, maxE, m, maxM) => `${e} di ${maxE} local${maxE === 1 ? "e" : "i"} · ${m} di ${maxM} menu utilizzati.`,
    },
    confirmed: {
      title: "Tutto pronto!",
      body: "Il tuo abbonamento è confermato. Se hai iniziato la prova gratuita di 14 giorni, non ti verrà addebitato nulla fino alla fine della prova e puoi annullare quando vuoi.",
      primary: "Vai alla dashboard",
      secondary: "Vedi abbonamento",
      publishNow: "Pubblica il mio menu ora",
    },
    dateLocale: "it-IT",
    subscribe: "Abbonati",
    switchPlan: "Cambia piano",
    redirecting: "Reindirizzamento…",
    currentPlan: "Piano attuale",
    endingSoon: "In scadenza",
    cancel: "Annulla",
    cancelling: "Annullamento…",
    resume: "Riattiva abbonamento",
    resuming: "Riattivazione…",
    cancelConfirm:
      "Annullare l'abbonamento? Manterrai l'accesso completo fino alla fine del periodo di fatturazione in corso; dopo non verrà rinnovato.",
    activeThroughPrefix: "Il tuo piano resta pienamente attivo fino al",
    activeThroughSuffix: ", poi non verrà rinnovato.",
    noticeActivated: "Il tuo abbonamento è attivo: puoi pubblicare i tuoi menu.",
    noticePaid: "Pagamento ricevuto: il tuo abbonamento è attivo.",
    noticeCanceled: "Pagamento annullato: non è stata apportata alcuna modifica.",
    checkoutError: "Impossibile avviare il pagamento.",
    locations: "Locali",
    legacyCurrent: "Il tuo piano attuale: {name}. Non è più in vendita e mantieni il suo prezzo.",
    upgradeNow: "I passaggi a un piano superiore valgono subito; paghi solo la differenza per il resto del periodo.",
    downgradeLater: "Un piano inferiore parte alla fine del periodo già pagato. Non si cancella nulla.",
    scheduledChange: "Passa a {plan} il {date}.",
  },
  de: {
    page: {
      title: "Abonnement",
      back: "← Zurück zum Dashboard",
      welcomeTitle: "Nur noch ein Schritt bis zu Ihrer Speisekarte in 22 Sprachen",
      welcomeBody: "Wählen Sie einen Plan und hinterlegen Sie Ihre Karte, um die 14-tägige kostenlose Testphase zu starten. Direkt danach sehen Ihre Gäste die Karte in allen 22 Sprachen.",
      welcomeNoTrial: "Wählen Sie einen Plan, um Ihre Speisekarte zu veröffentlichen.",
      trialHighlight: "Abgerechnet wird erst nach der 14-tägigen kostenlosen Testphase",
      trialCancelNote: "Jederzeit kündbar.",
      usage: (e, maxE, m, maxM) => `${e} von ${maxE} Betrieb${maxE === 1 ? "" : "en"} · ${m} von ${maxM} Speisekarten genutzt.`,
    },
    confirmed: {
      title: "Alles bereit!",
      body: "Ihr Abonnement ist bestätigt. Wenn Sie die 14-tägige Testphase gestartet haben, wird Ihnen bis zu deren Ende nichts berechnet – und Sie können jederzeit kündigen.",
      primary: "Zum Dashboard",
      secondary: "Abonnement ansehen",
      publishNow: "Speisekarte jetzt veröffentlichen",
    },
    dateLocale: "de-DE",
    subscribe: "Abonnieren",
    switchPlan: "Plan wechseln",
    redirecting: "Weiterleitung…",
    currentPlan: "Aktueller Plan",
    endingSoon: "Endet bald",
    cancel: "Kündigen",
    cancelling: "Wird gekündigt…",
    resume: "Abo fortsetzen",
    resuming: "Wird fortgesetzt…",
    cancelConfirm:
      "Abonnement kündigen? Sie behalten vollen Zugriff bis zum Ende des aktuellen Abrechnungszeitraums; danach wird es nicht verlängert.",
    activeThroughPrefix: "Ihr Plan bleibt vollständig aktiv bis zum",
    activeThroughSuffix: " und wird danach nicht verlängert.",
    noticeActivated: "Ihr Abonnement ist jetzt aktiv: Sie können Ihre Speisekarten veröffentlichen.",
    noticePaid: "Zahlung erhalten: Ihr Abonnement ist jetzt aktiv.",
    noticeCanceled: "Der Bezahlvorgang wurde abgebrochen: Es wurde nichts geändert.",
    checkoutError: "Der Bezahlvorgang konnte nicht gestartet werden.",
    locations: "Standorte",
    legacyCurrent: "Ihr aktueller Tarif: {name}. Er wird nicht mehr verkauft, und Sie behalten seinen Preis.",
    upgradeNow: "Upgrades gelten sofort; Sie zahlen nur die Differenz für den Rest des Zeitraums.",
    downgradeLater: "Ein kleinerer Tarif beginnt am Ende des bezahlten Zeitraums. Es wird nichts gelöscht.",
    scheduledChange: "Wechselt am {date} zu {plan}.",
  },
  fr: {
    page: {
      title: "Abonnement",
      back: "← Retour au tableau de bord",
      welcomeTitle: "Plus qu'une étape pour publier votre menu en 22 langues",
      welcomeBody: "Choisissez une formule et ajoutez votre carte pour démarrer l'essai gratuit de 14 jours. Juste après, vos clients voient le menu dans les 22 langues.",
      welcomeNoTrial: "Choisissez une formule pour publier votre menu.",
      trialHighlight: "Vous n'êtes débité qu'après les 14 jours d'essai gratuit",
      trialCancelNote: "Résiliable à tout moment.",
      usage: (e, maxE, m, maxM) =>
        `${e} sur ${maxE} établissement${maxE === 1 ? "" : "s"} · ${m} sur ${maxM} menus utilisés.`,
    },
    confirmed: {
      title: "Tout est prêt !",
      body: "Votre abonnement est confirmé. Si vous avez commencé l'essai gratuit de 14 jours, vous ne serez pas débité avant la fin de l'essai et vous pouvez résilier à tout moment.",
      primary: "Aller au tableau de bord",
      secondary: "Voir l'abonnement",
      publishNow: "Publier mon menu maintenant",
    },
    dateLocale: "fr-FR",
    subscribe: "S'abonner",
    switchPlan: "Changer de formule",
    redirecting: "Redirection…",
    currentPlan: "Formule actuelle",
    endingSoon: "Se termine bientôt",
    cancel: "Résilier",
    cancelling: "Résiliation…",
    resume: "Réactiver l'abonnement",
    resuming: "Réactivation…",
    cancelConfirm:
      "Résilier votre abonnement ? Vous gardez un accès complet jusqu'à la fin de la période de facturation en cours ; il ne sera pas renouvelé ensuite.",
    activeThroughPrefix: "Votre formule reste pleinement active jusqu'au",
    activeThroughSuffix: ", puis elle ne sera pas renouvelée.",
    noticeActivated: "Votre abonnement est actif : vous pouvez publier vos menus.",
    noticePaid: "Paiement reçu : votre abonnement est actif.",
    noticeCanceled: "Le paiement a été annulé : aucune modification n'a été effectuée.",
    checkoutError: "Impossible de lancer le paiement.",
    locations: "Établissements",
    legacyCurrent: "Votre formule actuelle : {name}. Elle n'est plus vendue et vous gardez son prix.",
    upgradeNow: "Une formule supérieure s'applique tout de suite ; vous ne payez que la différence pour le reste de la période.",
    downgradeLater: "Une formule inférieure commence à la fin de la période déjà payée. Rien n'est supprimé.",
    scheduledChange: "Passe à {plan} le {date}.",
  },
};

export function getBillingContent(locale: SiteLocale): {
  page: BillingPageDict;
  plans: BillingPlansDict;
  confirmed: BillingConfirmedDict;
} {
  const { page, confirmed, ...text } = BILLING_TEXT[locale];
  const { monthly, annual, annualNote, trialNote, mostPopular, price, plans, free, soonBadge } = LANDING_CONTENT[locale].pricing;
  return { page, confirmed, plans: { monthly, annual, annualNote, trialNote, mostPopular, price, plans, free, soonBadge, ...text } };
}
