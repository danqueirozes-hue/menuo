import { BuilderLocale, builderLocale, localizedLanguageOptions } from "@/lib/builder-content";

/** UI strings for the establishment dashboard shell (sidebar, menus list).
 * Like the menu builder, it follows the language the establishment's menu is
 * written in: Portuguese (PT-PT) and Italian have their own copy, every other
 * language uses English.
 * Plain strings only (with {placeholders}) because parts of this dict cross
 * the server → client component boundary. */
export type OnboardingStep = "import" | "review" | "translate" | "preview" | "publish";

export type DashboardDict = {
  nav: {
    menus: string;
    publish: string;
    settings: string;
    billing: string;
    /** "{plan}" is replaced with the plan name. */
    activePlan: string;
    activeFallback: string;
    noPlan: string;
    logout: string;
    openMenu: string;
    closeMenu: string;
    addEstablishment: string;
    upgradeEstablishments: string;
  };
  menus: {
    /** "{name}" is replaced with the establishment name. */
    title: string;
    /** "{used}" / "{max}" are replaced with menu counts. */
    usedOne: string;
    usedOther: string;
    live: string;
    draft: string;
    publish: string;
    limitReached: string;
    upgradeMenus: string;
    rename: string;
    saving: string;
    duplicate: string;
    duplicating: string;
    duplicateTitle: string;
    duplicateDisabledTitle: string;
    duplicateError: string;
    delete: string;
    deleting: string;
    deleteTitle: string;
    /** "{name}" is replaced with the menu name. */
    deleteConfirm: string;
  };
  newMenu: {
    cta: string;
    name: string;
    namePlaceholder: string;
    language: string;
    selectLanguage: string;
    languageOptions: { code: string; label: string }[];
    creating: string;
    create: string;
    cancel: string;
    error: string;
  };
  /** The 5 onboarding steps shown until the menu is live. "{done}" = completed steps. */
  onboarding: {
    title: string;
    subtitle: string;
    progress: string;
    done: string;
    stepLabel: string;
    steps: Record<OnboardingStep, { title: string; hint: string; cta: string }>;
  };
  /** Step 3 screen. */
  translateStep: {
    title: string;
    intro: string;
    /** "{count}" = texts still to translate. */
    pending: string;
    start: string;
    resume: string;
    doneTitle: string;
    doneBody: string;
    review: string;
    next: string;
    empty: string;
    emptyCta: string;
    snag: string;
  };
  /** Step 4 screen and the temporary preview page. "{time}" = expiry time. */
  previewStep: {
    title: string;
    intro: string;
    open: string;
    copy: string;
    copied: string;
    expires: string;
    note: string;
    refresh: string;
    next: string;
    empty: string;
    banner: string;
  };
  publish: {
    /** Step 5 before payment: the free-trial reminder. */
    trialTitle: string;
    trialBody: string;
    noTrialBody: string;
    trialCta: string;
    confirming: string;
    title: string;
    chooseMenu: string;
    noMenu: string;
    createFirst: string;
    /** "{name}" is replaced with the menu name. */
    intro: string;
    paidPlan: string;
    subscribe: string;
    draftNote: string;
    publishing: string;
    publishCta: string;
    isLive: string;
    /** "{name}" is replaced with the restaurant name. */
    cardAria: string;
    cardNote: string;
    downloadCard: string;
    publicLink: string;
    copyLink: string;
    translationsTitle: string;
    translationsHint: string;
    updating: string;
    updateTranslations: string;
    translationsUpdated: string;
    translateSnag: string;
    progress: string;
    printTitle: string;
    printHint: string;
    generating: string;
    downloadPdf: string;
    pdfError: string;
    unpublishing: string;
    unpublish: string;
    genericError: string;
  };
  settings: {
    title: string;
    subtitle: string;
    name: string;
    logo: string;
    uploading: string;
    address: string;
    city: string;
    country: string;
    currency: string;
    accent: string;
    saving: string;
    save: string;
    saved: string;
  };
  /** "My account" page. "{date}" placeholders get a formatted date. */
  account: {
    navLabel: string;
    title: string;
    back: string;
    profile: string;
    name: string;
    email: string;
    memberSince: string;
    plan: string;
    noPlan: string;
    choosePlan: string;
    trialing: string;
    active: string;
    trialCancelPending: string;
    cancelPending: string;
    pastDue: string;
    canceled: string;
    changePlan: string;
    invoices: string;
    invoicesHint: string;
    opening: string;
    cancelTitle: string;
    cancelTrialHint: string;
    cancelHint: string;
    cancelCta: string;
    cancelConfirm: string;
    cancelling: string;
    resumeCta: string;
    deleteTitle: string;
    deleteHint: string;
    deletePrompt: string;
    deleteCta: string;
    deleting: string;
    error: string;
  };
  /** AI import of an existing menu (PDF/photos → reviewed draft). */
  menuImport: {
    entry: string;
    /** Short tag on the import button. */
    badge: string;
    /** Highlight card shown in the builder while the menu has no dishes. */
    heroTitle: string;
    heroBody: string;
    /** Heading over the manual builder, below the highlight card. */
    manualTitle: string;
    title: string;
    back: string;
    intro: string;
    pick: string;
    hint: string;
    /** "{count}" = number of files. */
    selected: string;
    start: string;
    reading: string;
    readingStay: string;
    /** Under the spinner: leaving is fine, the result is kept. */
    readingCanLeave: string;
    /** Builder banner for an import started earlier and not applied yet. */
    pendingTitle: string;
    pendingBody: string;
    pendingCta: string;
    /** "{count}" = imports left this month. */
    remaining: string;
    limitReached: string;
    unavailable: string;
    reviewTitle: string;
    reviewHint: string;
    /** "{count}" = dishes in a section. */
    dishesCount: string;
    noPrice: string;
    allergensToConfirm: string;
    apply: string;
    applying: string;
    retry: string;
    empty: string;
    failed: string;
    tooLarge: string;
    tooLong: string;
    /** Free plan: PDF has too many pages. */
    tooManyPages: string;
    /** Free plan: menu has too many dishes. */
    tooManyDishes: string;
    upgrade: string;
  };
  /** Plans and locked features. "{plan}" = plan name. */
  plan: {
    upgrade: string;
    lockedTitle: string;
    translationLocked: string;
    allergensLocked: string;
    aiPhotosLocked: string;
    pdfLocked: string;
    translateFreeNote: string;
    /** "{language}" = the menu's own language. */
    freeNotTranslated: string;
    /** "{plan}" = current plan name. */
    current: string;
    /** "{used}" / "{max}". */
    usageMenus: string;
    usageEstablishments: string;
    usageImports: string;
    unlimited: string;
    freePublishNote: string;
    trialUpsellTitle: string;
    trialUpsellBody: string;
    trialUpsellCta: string;
    qrPng: string;
    qrSvg: string;
    /** Menu past the plan's limit (kept, not shown to guests). */
    hiddenByPlan: string;
  };
  contact: {
    email: string;
    instagram: string;
    help: string;
    supportSubject: string;
  };
  /** Review/edit screen for a menu's translations. */
  translations: {
    link: string;
    title: string;
    intro: string;
    back: string;
    language: string;
    keepNames: string;
    keepNamesHint: string;
    sections: string;
    original: string;
    name: string;
    description: string;
    nameHint: string;
    empty: string;
    save: string;
    saving: string;
    saved: string;
    error: string;
    resetHint: string;
    /** E3: a translation the owner edited (never replaced automatically). */
    manualBadge: string;
    outdatedBadge: string;
    glossaryLink: string;
  };
};

const TEXT: Record<BuilderLocale, Omit<DashboardDict, "newMenu"> & { newMenu: Omit<DashboardDict["newMenu"], "languageOptions"> }> = {
  en: {
    nav: {
      menus: "Menus",
      publish: "Publish & QR code",
      settings: "Establishment settings",
      billing: "Billing",
      activePlan: "{plan} plan",
      activeFallback: "Active plan",
      noPlan: "Free plan",
      logout: "Log out",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      addEstablishment: "Add establishment",
      upgradeEstablishments: "Upgrade to add more establishments",
    },
    menus: {
      title: "{name} — Menus",
      usedOne: "{used} of {max} menu used on your current plan.",
      usedOther: "{used} of {max} menus used on your current plan.",
      live: "Live",
      draft: "Draft",
      publish: "Publish",
      limitReached: "You've reached the menu limit for your current plan.",
      upgradeMenus: "Upgrade to add more menus",
      rename: "Rename menu",
      saving: "Saving…",
      duplicate: "Duplicate",
      duplicating: "Duplicating…",
      duplicateTitle: "Duplicate this menu",
      duplicateDisabledTitle: "Upgrade your plan to duplicate menus",
      duplicateError: "Could not duplicate the menu.",
      delete: "Delete",
      deleting: "Deleting…",
      deleteTitle: "Delete menu",
      deleteConfirm:
        'Delete "{name}"? This permanently removes its sections, dishes and QR code. This cannot be undone.',
    },
    newMenu: {
      cta: "+ New menu",
      name: "Menu name",
      namePlaceholder: "Lunch Menu",
      language: "Language it's written in",
      selectLanguage: "Select a language",
      creating: "Creating…",
      create: "Create menu",
      cancel: "Cancel",
      error: "Could not create the menu.",
    },
    onboarding: {
      title: "Your MENUO in 5 steps",
      subtitle: "About 10 minutes. On the Free plan you can publish right away in your original language; translations go live on a paid plan.",
      progress: "{done} of 5",
      done: "Done",
      stepLabel: "Step",
      steps: {
        import: { title: "Upload your menu", hint: "Send a PDF or a photo of your current menu and MENUO fills it in for you.", cta: "Upload PDF or photo" },
        review: { title: "Review and add dish photos", hint: "Check names, prices and allergens, and add a photo to your best dishes.", cta: "Review menu" },
        translate: { title: "Translate into 22 languages", hint: "One click: MENUO translates every dish. You can edit any translation.", cta: "Translate menu" },
        preview: { title: "Preview your MENUO", hint: "See your menu exactly as guests will, on your phone.", cta: "Open preview" },
        publish: { title: "Publish", hint: "Put your menu online and get the QR code for your tables.", cta: "Publish menu" },
      },
    },
    translateStep: {
      title: "Translate into 22 languages",
      intro: "MENUO translates every section and dish of “{name}” into 22 languages. Dish names stay as you wrote them; descriptions are translated.",
      pending: "{count} texts to translate.",
      start: "Translate into 22 languages",
      resume: "Continue translating",
      doneTitle: "Your menu is translated into 22 languages",
      doneBody: "You can review and edit any translation. Next, see how guests will read it.",
      review: "Review translations",
      next: "Next: preview",
      empty: "Add some dishes first (step 1), then come back to translate them.",
      emptyCta: "Upload my menu",
      snag: "Translating stopped for a moment. Click “Continue translating” to pick up where it left off.",
    },
    previewStep: {
      title: "Preview your MENUO",
      intro: "This is how guests will see “{name}”. Open it on your phone, switch languages and check every dish.",
      open: "Open in a new tab",
      copy: "Copy link",
      copied: "Copied",
      expires: "This temporary link expires at {time} and stops working after that.",
      note: "It's only for you to check the menu — it can't be used on the tables. The permanent link and QR code are created when you publish.",
      refresh: "New link",
      next: "Next: publish",
      empty: "Your menu has no dishes yet. Upload it first (step 1).",
      banner: "Preview — not published · link expires at {time}",
    },
    publish: {
      trialTitle: "One step left: publish",
      trialBody: "Publishing starts your 14-day free trial: nothing is charged today and you can cancel anytime before it ends. On the next screen, choose a plan to continue with your free period and publish your menu.",
      noTrialBody: "Choose a plan on the next screen to publish your menu.",
      trialCta: "Publish — 14 days free",
      confirming: "Confirming your payment…",
      title: "Publish & QR code",
      chooseMenu: "Choose which menu to publish and get its QR code.",
      noMenu: "You don't have a menu yet.",
      createFirst: "Create your first menu",
      intro: "Publishing translates “{name}” into 22 languages and makes it available at the link and QR code below.",
      paidPlan: "Publishing is part of a paid plan.",
      subscribe: "Subscribe to go live",
      draftNote: "Your menu is currently a draft — only visible to you. Publish it to generate your QR code and make it live for guests.",
      publishing: "Publishing…",
      publishCta: "Publish menu",
      isLive: "Your menu is live",
      cardAria: "Table card with QR code for {name}",
      cardNote: "A print-ready table card — not just the raw QR code.",
      downloadCard: "Download table card",
      publicLink: "Public menu link",
      copyLink: "Copy link",
      translationsTitle: "Menu translations",
      translationsHint: "Use “Update translations” after editing a dish, adding a translation provider, or changing your menu — it fills in whatever is missing without taking your menu offline.",
      updating: "Updating…",
      updateTranslations: "Update translations",
      translationsUpdated: "Translations updated.",
      translateSnag: "Translating hit a snag. Click “Update translations” to pick up where it left off.",
      progress: "Bringing your menu to the table…",
      printTitle: "Print menu / PDF",
      printHint: "Choose a language and download a print-ready PDF — handy for printing physical menus or emailing to guests.",
      generating: "Generating…",
      downloadPdf: "Download PDF",
      pdfError: "Could not generate the PDF. Please try again.",
      unpublishing: "Unpublishing…",
      unpublish: "Unpublish menu",
      genericError: "Something went wrong. Please try again.",
    },
    settings: {
      title: "Restaurant settings",
      subtitle: "This information appears on every menu published under this establishment.",
      name: "Restaurant name",
      logo: "Logo",
      uploading: "Uploading…",
      address: "Address",
      city: "City",
      country: "Country",
      currency: "Currency (ISO code)",
      accent: "Accent color",
      saving: "Saving…",
      save: "Save changes",
      saved: "Saved",
    },
    account: {
      navLabel: "My account",
      title: "My account",
      back: "← Back to dashboard",
      profile: "Account",
      name: "Name",
      email: "Email",
      memberSince: "Customer since",
      plan: "Plan",
      noPlan: "No active plan",
      choosePlan: "Choose a plan",
      trialing: "Free trial until {date}",
      active: "Active — renews on {date}",
      trialCancelPending: "Trial cancelled — access until {date}. You won't be charged.",
      cancelPending: "Cancelled — access until {date}. You won't be charged again.",
      pastDue: "Payment pending — please update your card.",
      canceled: "Cancelled",
      changePlan: "Change plan",
      invoices: "Invoices & payment method",
      invoicesHint: "Download your invoices and update your card on Stripe's secure page.",
      opening: "Opening…",
      cancelTitle: "Cancel subscription",
      cancelTrialHint: "Cancel now and you won't be charged: you keep access until {date}, when the trial ends.",
      cancelHint: "Your access continues until {date}, with no further charges.",
      cancelCta: "Cancel subscription",
      cancelConfirm: "Cancel your subscription? You keep access until {date}.",
      cancelling: "Cancelling…",
      resumeCta: "Keep my subscription",
      deleteTitle: "Delete account",
      deleteHint: "Permanently deletes your account, establishments, menus and QR codes, and immediately cancels any subscription. This cannot be undone.",
      deletePrompt: "To confirm, type your email:",
      deleteCta: "Delete my account",
      deleting: "Deleting…",
      error: "Something went wrong. Please try again.",
    },
    menuImport: {
      entry: "Import from PDF or photo",
      badge: "AI",
      manualTitle: "Create your menu manually",
      heroTitle: "Already have a printed menu?",
      heroBody: "Send a photo or the PDF and MENUO fills in the sections, dishes and prices for you to review. It takes about a minute.",
      title: "Import your menu",
      back: "← Back to the menu",
      intro: "Upload a PDF or photos of your current menu. MENUO reads it and prepares a draft for you to review — nothing is added until you confirm.",
      pick: "Choose PDF or photos",
      hint: "One PDF (up to {mb} MB) or up to {photos} photos (JPG, PNG). Clear, straight photos work best.",
      selected: "{count} file(s) selected",
      start: "Read my menu",
      reading: "Keep this window open — your menu is being imported.",
      readingStay: "In about a minute you'll review the dishes right here.",
      readingCanLeave: "If you need to leave, nothing is lost: the result is saved and we'll email you.",
      pendingTitle: "Your imported menu is waiting for you",
      pendingBody: "We read the menu you sent. Review the dishes and add them to your menu with one click.",
      pendingCta: "Review imported menu",
      remaining: "{count} imports left this month",
      limitReached: "You've used this month's imports. Add the dishes manually, upgrade your plan, or wait until next month.",
      unavailable: "Import isn't available right now. Please add the dishes manually.",
      reviewTitle: "Review the draft",
      reviewHint: "Untick any section you don't want. Allergens found on your menu come in as “to confirm” — check each dish in the editor.",
      dishesCount: "{count} dishes",
      noPrice: "no price",
      allergensToConfirm: "Allergens to confirm",
      apply: "Add to my menu",
      applying: "Adding…",
      retry: "Try other files",
      empty: "We couldn't find dishes in these files. Try a clearer photo or the PDF.",
      failed: "We couldn't read the menu. Please try again.",
      tooLarge: "The files are too large (a PDF up to {mb} MB, or photos up to 5 MB in total).",
      tooLong: "This menu is too long to import in one go. Try one page at a time.",
      tooManyPages: "This PDF has more than 20 pages. On the Free plan, import a shorter PDF or upgrade.",
      tooManyDishes: "This menu has more than 300 dishes, above the Free plan limit. Upgrade to import it whole.",
      upgrade: "Upgrade plan",
    },
    plan: {"upgrade":"Upgrade","lockedTitle":"Available from the {plan} plan","translationLocked":"Your guests won't see these translations on the Free plan: the published menu only shows the original language. Upgrade to show them.","translateFreeNote":"On the Free plan you can translate and review everything; guests only see the translations once you're on a paid plan.","freeNotTranslated":"Important: on the Free plan your guests won't see the translated menu. The published menu only shows {language}. Your translations stay saved and go live as soon as you upgrade.","allergensLocked":"Show allergens to guests and let them filter the menu.","aiPhotosLocked":"Create dish photos with AI.","pdfLocked":"Download a print-ready PDF of your menu in any language.","current":"Plan: {plan}","usageMenus":"{used} of {max} menus","usageEstablishments":"{used} of {max} establishments","usageImports":"{used} of {max} imports this month","unlimited":"unlimited","freePublishNote":"On the Free plan your menu goes online in its original language, with “Made with MENUO” at the bottom. No card needed.","trialUpsellTitle":"Want your menu in 22 languages?","trialUpsellBody":"Paid plans publish the menu in all 22 languages and remove the MENUO branding. New customers get 14 days free (a card is needed to start the trial).","trialUpsellCta":"See plans","qrPng":"QR code (PNG)","qrSvg":"QR code (SVG)","hiddenByPlan":"Hidden: above your plan's limit"},
    contact: { email: "Email us", instagram: "MENUO on Instagram", help: "Help", supportSubject: "MENUO Support" },
    translations: {"link":"Review translations","title":"Translations","intro":"Check and correct how your menu reads in each language. Your edits are kept until you change the dish itself.","back":"Back to the menu","language":"Language","keepNames":"Keep dish names in the original language","keepNamesHint":"Guests see “Carbonara” as you wrote it, with the description translated underneath. Turn off to translate the names too.","sections":"Sections","original":"Original","name":"Name","description":"Description","nameHint":"Shown only for dishes without a description (or when names are translated).","empty":"No translations yet. Use “Translate into 22 languages” (step 3) and MENUO will translate the menu into every language.","save":"Save translations","saving":"Saving…","saved":"Saved. Your guests see the new text right away.","error":"Could not save. Please try again.","resetHint":"Leave a field empty to let MENUO translate it again at the next publish.","manualBadge":"Edited by you","outdatedBadge":"Original changed: check this translation","glossaryLink":"Glossary"},
  },
  pt: {
    nav: {
      menus: "Menus",
      publish: "Publicar e código QR",
      settings: "Definições do estabelecimento",
      billing: "Faturação",
      activePlan: "Plano {plan}",
      activeFallback: "Plano ativo",
      noPlan: "Plano Grátis",
      logout: "Terminar sessão",
      openMenu: "Abrir menu",
      closeMenu: "Fechar menu",
      addEstablishment: "Adicionar estabelecimento",
      upgradeEstablishments: "Mude de plano para adicionar mais estabelecimentos",
    },
    menus: {
      title: "{name} — Menus",
      usedOne: "{used} de {max} menu utilizado no seu plano atual.",
      usedOther: "{used} de {max} menus utilizados no seu plano atual.",
      live: "Publicado",
      draft: "Rascunho",
      publish: "Publicar",
      limitReached: "Atingiu o limite de menus do seu plano atual.",
      upgradeMenus: "Mude de plano para adicionar mais menus",
      rename: "Mudar o nome do menu",
      saving: "A guardar…",
      duplicate: "Duplicar",
      duplicating: "A duplicar…",
      duplicateTitle: "Duplicar este menu",
      duplicateDisabledTitle: "Mude de plano para duplicar menus",
      duplicateError: "Não foi possível duplicar o menu.",
      delete: "Eliminar",
      deleting: "A eliminar…",
      deleteTitle: "Eliminar menu",
      deleteConfirm:
        "Eliminar «{name}»? Esta ação remove definitivamente as secções, os pratos e o código QR. Não pode ser anulada.",
    },
    newMenu: {
      cta: "+ Novo menu",
      name: "Nome do menu",
      namePlaceholder: "Menu de almoço",
      language: "Idioma em que está escrito",
      selectLanguage: "Selecione um idioma",
      creating: "A criar…",
      create: "Criar menu",
      cancel: "Cancelar",
      error: "Não foi possível criar o menu.",
    },
    onboarding: {
      title: "O seu MENUO em 5 passos",
      subtitle: "Cerca de 10 minutos. No plano Grátis pode publicar já, no idioma original; as traduções ficam visíveis num plano pago.",
      progress: "{done} de 5",
      done: "Concluído",
      stepLabel: "Passo",
      steps: {
        import: { title: "Carregue o seu menu", hint: "Envie um PDF ou uma fotografia do menu atual e o MENUO preenche tudo por si.", cta: "Enviar PDF ou foto" },
        review: { title: "Reveja e adicione as fotos dos pratos", hint: "Confira nomes, preços e alergénios e coloque uma fotografia nos seus melhores pratos.", cta: "Rever menu" },
        translate: { title: "Traduza para 22 idiomas", hint: "Um clique: o MENUO traduz todos os pratos. Pode editar qualquer tradução.", cta: "Traduzir menu" },
        preview: { title: "Veja a pré-visualização do seu MENUO", hint: "Veja o menu exatamente como os clientes o vão ver, no seu telemóvel.", cta: "Abrir pré-visualização" },
        publish: { title: "Publique", hint: "Coloque o menu online e receba o código QR para as mesas.", cta: "Publicar menu" },
      },
    },
    translateStep: {
      title: "Traduza para 22 idiomas",
      intro: "O MENUO traduz todas as secções e pratos de “{name}” para 22 idiomas. Os nomes dos pratos ficam como os escreveu; as descrições são traduzidas.",
      pending: "{count} textos por traduzir.",
      start: "Traduzir para 22 idiomas",
      resume: "Continuar a traduzir",
      doneTitle: "O seu menu está traduzido em 22 idiomas",
      doneBody: "Pode rever e editar qualquer tradução. A seguir, veja como os clientes o vão ler.",
      review: "Rever traduções",
      next: "Seguinte: pré-visualização",
      empty: "Adicione primeiro alguns pratos (passo 1) e depois volte para os traduzir.",
      emptyCta: "Carregar o meu menu",
      snag: "A tradução parou por um momento. Clique em “Continuar a traduzir” para retomar de onde parou.",
    },
    previewStep: {
      title: "Veja a pré-visualização do seu MENUO",
      intro: "É assim que os clientes vão ver “{name}”. Abra no telemóvel, mude de idioma e confira cada prato.",
      open: "Abrir num novo separador",
      copy: "Copiar link",
      copied: "Copiado",
      expires: "Este link provisório expira às {time} e deixa de funcionar a seguir.",
      note: "Serve apenas para conferir o menu — não pode ser usado nas mesas. O link definitivo e o código QR são criados quando publicar.",
      refresh: "Novo link",
      next: "Seguinte: publicar",
      empty: "O seu menu ainda não tem pratos. Carregue-o primeiro (passo 1).",
      banner: "Pré-visualização — não publicado · o link expira às {time}",
    },
    publish: {
      trialTitle: "Falta só um passo: publicar",
      trialBody: "Ao publicar, começa o seu teste grátis de 14 dias: hoje não paga nada e pode cancelar quando quiser antes do fim. Na próxima tela, escolha um plano para seguir com o seu período gratuito e publicar o seu cardápio.",
      noTrialBody: "Escolha um plano no ecrã seguinte para publicar o seu menu.",
      trialCta: "Publicar — 14 dias grátis",
      confirming: "A confirmar o pagamento…",
      title: "Publicar e código QR",
      chooseMenu: "Escolha o menu a publicar e obtenha o respetivo código QR.",
      noMenu: "Ainda não tem nenhum menu.",
      createFirst: "Crie o seu primeiro menu",
      intro: "Ao publicar, «{name}» é traduzido para 22 idiomas e fica disponível no link e no código QR abaixo.",
      paidPlan: "A publicação faz parte de um plano pago.",
      subscribe: "Subscreva um plano para ficar online",
      draftNote: "O seu menu ainda é um rascunho, visível apenas para si. Publique-o para gerar o código QR e disponibilizá-lo aos clientes.",
      publishing: "A publicar…",
      publishCta: "Publicar menu",
      isLive: "O seu menu está online",
      cardAria: "Cartão de mesa com o código QR de {name}",
      cardNote: "Um cartão de mesa pronto a imprimir — não apenas o código QR.",
      downloadCard: "Descarregar cartão de mesa",
      publicLink: "Link público do menu",
      copyLink: "Copiar link",
      translationsTitle: "Traduções do menu",
      translationsHint: "Use «Atualizar traduções» depois de editar um prato ou alterar o menu — completa o que faltar sem colocar o menu offline.",
      updating: "A atualizar…",
      updateTranslations: "Atualizar traduções",
      translationsUpdated: "Traduções atualizadas.",
      translateSnag: "A tradução foi interrompida. Clique em «Atualizar traduções» para continuar de onde parou.",
      progress: "A levar o seu menu à mesa…",
      printTitle: "Imprimir menu / PDF",
      printHint: "Escolha um idioma e descarregue um PDF pronto a imprimir — útil para menus em papel ou para enviar por e-mail aos clientes.",
      generating: "A gerar…",
      downloadPdf: "Descarregar PDF",
      pdfError: "Não foi possível gerar o PDF. Tente novamente.",
      unpublishing: "A anular a publicação…",
      unpublish: "Anular publicação",
      genericError: "Ocorreu um erro. Tente novamente.",
    },
    settings: {
      title: "Definições do restaurante",
      subtitle: "Estas informações aparecem em todos os menus publicados por este estabelecimento.",
      name: "Nome do restaurante",
      logo: "Logótipo",
      uploading: "A carregar…",
      address: "Morada",
      city: "Cidade",
      country: "País",
      currency: "Moeda (código ISO)",
      accent: "Cor de destaque",
      saving: "A guardar…",
      save: "Guardar alterações",
      saved: "Guardado",
    },
    account: {
      navLabel: "A minha conta",
      title: "A minha conta",
      back: "← Voltar ao painel",
      profile: "Conta",
      name: "Nome",
      email: "E-mail",
      memberSince: "Cliente desde",
      plan: "Plano",
      noPlan: "Sem plano ativo",
      choosePlan: "Escolher plano",
      trialing: "Teste grátis até {date}",
      active: "Ativo — renova a {date}",
      trialCancelPending: "Teste cancelado — acesso até {date}. Não será cobrado.",
      cancelPending: "Cancelado — acesso até {date}. Não será cobrado novamente.",
      pastDue: "Pagamento pendente — atualize o seu cartão.",
      canceled: "Cancelado",
      changePlan: "Mudar de plano",
      invoices: "Faturas e método de pagamento",
      invoicesHint: "Descarregue as faturas e atualize o cartão na página segura da Stripe.",
      opening: "A abrir…",
      cancelTitle: "Cancelar subscrição",
      cancelTrialHint: "Se cancelar agora, não será cobrado: mantém o acesso até {date}, quando o teste termina.",
      cancelHint: "O acesso continua até {date}, sem novas cobranças.",
      cancelCta: "Cancelar subscrição",
      cancelConfirm: "Cancelar a subscrição? Mantém o acesso até {date}.",
      cancelling: "A cancelar…",
      resumeCta: "Manter a subscrição",
      deleteTitle: "Eliminar conta",
      deleteHint: "Elimina definitivamente a sua conta, estabelecimentos, menus e códigos QR, e cancela de imediato qualquer subscrição. Não pode ser anulado.",
      deletePrompt: "Para confirmar, escreva o seu e-mail:",
      deleteCta: "Eliminar a minha conta",
      deleting: "A eliminar…",
      error: "Ocorreu um erro. Tente novamente.",
    },
    menuImport: {
      entry: "Importar de PDF ou fotografia",
      badge: "IA",
      manualTitle: "Criação manual do menu",
      heroTitle: "Já tem um menu impresso?",
      heroBody: "Envie uma fotografia ou o PDF e o MENUO preenche as secções, os pratos e os preços para rever. Demora cerca de um minuto.",
      title: "Importar o seu menu",
      back: "← Voltar ao menu",
      intro: "Envie um PDF ou fotografias do seu menu atual. O MENUO lê-o e prepara um rascunho para rever — nada é adicionado sem a sua confirmação.",
      pick: "Escolher PDF ou fotografias",
      hint: "Um PDF (até {mb} MB) ou até {photos} fotografias (JPG, PNG). Fotografias nítidas e direitas dão melhor resultado.",
      selected: "{count} ficheiro(s) selecionado(s)",
      start: "Ler o meu menu",
      reading: "Mantenha esta janela aberta — o seu menu está a ser importado.",
      readingStay: "Em cerca de um minuto já revê os pratos aqui mesmo.",
      readingCanLeave: "Se precisar de sair, não se perde nada: o resultado fica guardado e avisamos por e-mail.",
      pendingTitle: "O seu menu importado está à sua espera",
      pendingBody: "Lemos o menu que enviou. Reveja os pratos e junte-os ao seu menu com um clique.",
      pendingCta: "Rever menu importado",
      remaining: "Restam {count} importações este mês",
      limitReached: "Já usou as importações deste mês. Adicione os pratos manualmente, faça upgrade do plano ou aguarde o próximo mês.",
      unavailable: "A importação não está disponível de momento. Adicione os pratos manualmente.",
      reviewTitle: "Reveja o rascunho",
      reviewHint: "Desmarque as secções que não quer. Os alergénios encontrados no menu entram como «a confirmar» — verifique cada prato no editor.",
      dishesCount: "{count} pratos",
      noPrice: "sem preço",
      allergensToConfirm: "Alergénios a confirmar",
      apply: "Adicionar ao meu menu",
      applying: "A adicionar…",
      retry: "Tentar outros ficheiros",
      empty: "Não encontrámos pratos nestes ficheiros. Tente uma fotografia mais nítida ou o PDF.",
      failed: "Não foi possível ler o menu. Tente novamente.",
      tooLarge: "Os ficheiros são demasiado grandes (um PDF até {mb} MB, ou fotografias até 5 MB no total).",
      tooLong: "Este menu é demasiado longo para importar de uma vez. Tente uma página de cada vez.",
      tooManyPages: "Este PDF tem mais de 20 páginas. No plano Grátis, importe um PDF mais curto ou faça upgrade.",
      tooManyDishes: "Este menu tem mais de 300 pratos, acima do limite do plano Grátis. Faça upgrade para o importar inteiro.",
      upgrade: "Fazer upgrade",
    },
    plan: {"upgrade":"Fazer upgrade","lockedTitle":"Disponível a partir do plano {plan}","translationLocked":"No plano Grátis os seus clientes não veem estas traduções: o menu publicado mostra só o idioma original. Faça upgrade para as mostrar.","translateFreeNote":"No plano Grátis pode traduzir e rever tudo; os clientes só veem as traduções quando tiver um plano pago.","freeNotTranslated":"Atenção: no plano Grátis os seus clientes não veem o menu traduzido. O menu publicado mostra só {language}. As traduções ficam guardadas e passam a aparecer assim que fizer upgrade.","allergensLocked":"Mostre os alergénios aos clientes e deixe-os filtrar o menu.","aiPhotosLocked":"Crie fotografias dos pratos com IA.","pdfLocked":"Descarregue um PDF do menu pronto a imprimir, em qualquer idioma.","current":"Plano: {plan}","usageMenus":"{used} de {max} menus","usageEstablishments":"{used} de {max} estabelecimentos","usageImports":"{used} de {max} importações este mês","unlimited":"ilimitado","freePublishNote":"No plano Grátis o menu fica online no idioma original, com “Feito com MENUO” no fim. Não precisa de cartão.","trialUpsellTitle":"Quer o menu em 22 idiomas?","trialUpsellBody":"Os planos pagos publicam o menu nos 22 idiomas e retiram a marca MENUO. Novos clientes têm 14 dias grátis (é preciso indicar o cartão para começar o teste).","trialUpsellCta":"Ver planos","qrPng":"Código QR (PNG)","qrSvg":"Código QR (SVG)","hiddenByPlan":"Oculto: acima do limite do plano"},
    contact: { email: "Enviar e-mail", instagram: "MENUO no Instagram", help: "Ajuda", supportSubject: "Suporte MENUO" },
    translations: {"link":"Rever traduções","title":"Traduções","intro":"Confira e corrija como o seu menu aparece em cada idioma. As suas alterações ficam guardadas até mudar o próprio prato.","back":"Voltar ao menu","language":"Idioma","keepNames":"Manter o nome dos pratos no idioma original","keepNamesHint":"O cliente vê «Bacalhau à Brás» como escreveu, com a descrição traduzida por baixo. Desative para traduzir também os nomes.","sections":"Secções","original":"Original","name":"Nome","description":"Descrição","nameHint":"Aparece só nos pratos sem descrição (ou quando os nomes são traduzidos).","empty":"Ainda não há traduções. Use “Traduzir para 22 idiomas” (passo 3) e o MENUO traduz o menu para todos os idiomas.","save":"Guardar traduções","saving":"A guardar…","saved":"Guardado. Os clientes já veem o novo texto.","error":"Não foi possível guardar. Tente novamente.","resetHint":"Deixe um campo vazio para o MENUO voltar a traduzi-lo na próxima publicação.","manualBadge":"Editada por si","outdatedBadge":"O original mudou: reveja esta tradução","glossaryLink":"Glossário"},
  },
  br: {
    nav: {
      menus: "Menus",
      publish: "Publicar e código QR",
      settings: "Configurações do estabelecimento",
      billing: "Faturamento",
      activePlan: "Plano {plan}",
      activeFallback: "Plano ativo",
      noPlan: "Plano Grátis",
      logout: "Sair",
      openMenu: "Abrir menu",
      closeMenu: "Fechar menu",
      addEstablishment: "Adicionar estabelecimento",
      upgradeEstablishments: "Mude de plano para adicionar mais estabelecimentos",
    },
    menus: {
      title: "{name} — Menus",
      usedOne: "{used} de {max} menu usado no seu plano atual.",
      usedOther: "{used} de {max} menus usados no seu plano atual.",
      live: "Publicado",
      draft: "Rascunho",
      publish: "Publicar",
      limitReached: "Você atingiu o limite de menus do seu plano atual.",
      upgradeMenus: "Mude de plano para adicionar mais menus",
      rename: "Renomear do menu",
      saving: "Salvando…",
      duplicate: "Duplicar",
      duplicating: "Duplicando…",
      duplicateTitle: "Duplicar este menu",
      duplicateDisabledTitle: "Mude de plano para duplicar menus",
      duplicateError: "Não foi possível duplicar o menu.",
      delete: "Excluir",
      deleting: "Excluindo…",
      deleteTitle: "Excluir menu",
      deleteConfirm:
        "Excluir “{name}”? Esta ação remove definitivamente as seções, os pratos e o código QR. Não pode ser desfeita.",
    },
    newMenu: {
      cta: "+ Novo menu",
      name: "Nome do menu",
      namePlaceholder: "Menu de almoço",
      language: "Idioma em que está escrito",
      selectLanguage: "Selecione um idioma",
      creating: "Criando…",
      create: "Criar menu",
      cancel: "Cancelar",
      error: "Não foi possível criar o menu.",
    },
    onboarding: {
      title: "Seu MENUO em 5 passos",
      subtitle: "Cerca de 10 minutos. No plano Grátis você pode publicar agora, no idioma original; as traduções ficam visíveis em um plano pago.",
      progress: "{done} de 5",
      done: "Concluído",
      stepLabel: "Passo",
      steps: {
        import: { title: "Envie seu menu", hint: "Envie um PDF ou uma foto do menu atual e o MENUO preenche tudo por você.", cta: "Enviar PDF ou foto" },
        review: { title: "Revise e adicione as fotos dos pratos", hint: "Confira nomes e preços e coloque uma foto nos seus melhores pratos.", cta: "Revisar menu" },
        translate: { title: "Traduza para 22 idiomas", hint: "Um clique: o MENUO traduz todos os pratos. Você pode editar qualquer tradução.", cta: "Traduzir menu" },
        preview: { title: "Veja a pré-visualização do seu MENUO", hint: "Veja o menu exatamente como os clientes vão ver, no seu celular.", cta: "Abrir pré-visualização" },
        publish: { title: "Publique", hint: "Coloque o menu online e receba o código QR para as mesas.", cta: "Publicar menu" },
      },
    },
    translateStep: {
      title: "Traduza para 22 idiomas",
      intro: "O MENUO traduz todas as seções e pratos de “{name}” para 22 idiomas. Os nomes dos pratos ficam como você escreveu; as descrições são traduzidas.",
      pending: "{count} textos para traduzir.",
      start: "Traduzir para 22 idiomas",
      resume: "Continuar traduzindo",
      doneTitle: "Seu menu está traduzido em 22 idiomas",
      doneBody: "Você pode revisar e editar qualquer tradução. Depois, veja como os clientes vão ler.",
      review: "Revisar traduções",
      next: "Próximo: pré-visualização",
      empty: "Adicione primeiro alguns pratos (passo 1) e depois volte para traduzi-los.",
      emptyCta: "Enviar meu menu",
      snag: "A tradução parou por um momento. Clique em “Continuar traduzindo” para retomar de onde parou.",
    },
    previewStep: {
      title: "Veja a pré-visualização do seu MENUO",
      intro: "É assim que os clientes vão ver “{name}”. Abra no celular, mude de idioma e confira cada prato.",
      open: "Abrir em uma nova aba",
      copy: "Copiar link",
      copied: "Copiado",
      expires: "Este link provisório expira às {time} e deixa de funcionar depois.",
      note: "Serve apenas para conferir o menu — não pode ser usado nas mesas. O link definitivo e o código QR são criados quando publicar.",
      refresh: "Novo link",
      next: "Próximo: publicar",
      empty: "Seu menu ainda não tem pratos. Envie-o primeiro (passo 1).",
      banner: "Pré-visualização — não publicado · o link expira às {time}",
    },
    publish: {
      trialTitle: "Falta só um passo: publicar",
      trialBody: "Ao publicar, seu teste grátis de 14 dias começa: hoje você não paga nada e pode cancelar quando quiser antes do fim. Na próxima tela, escolha um plano para seguir com seu período gratuito e publicar seu menu.",
      noTrialBody: "Escolha um plano na tela seguinte para publicar seu menu.",
      trialCta: "Publicar — 14 dias grátis",
      confirming: "Confirmando o pagamento…",
      title: "Publicar e código QR",
      chooseMenu: "Escolha o menu a publicar e receba o código QR dele.",
      noMenu: "Você ainda não tem nenhum menu.",
      createFirst: "Crie seu primeiro menu",
      intro: "Ao publicar, “{name}” é traduzido para 22 idiomas e fica disponível no link e no código QR abaixo.",
      paidPlan: "A publicação faz parte de um plano pago.",
      subscribe: "Assine um plano para ficar online",
      draftNote: "Seu menu ainda é um rascunho, visível apenas para você. Publique-o para gerar o código QR e disponibilizá-lo aos clientes.",
      publishing: "Publicando…",
      publishCta: "Publicar menu",
      isLive: "Seu menu está online",
      cardAria: "Cartão de mesa com o código QR de {name}",
      cardNote: "Um cartão de mesa pronto para imprimir — não apenas o código QR.",
      downloadCard: "Baixar cartão de mesa",
      publicLink: "Link público do menu",
      copyLink: "Copiar link",
      translationsTitle: "Traduções do menu",
      translationsHint: "Use “Atualizar traduções” depois de editar um prato ou alterar o menu — completa o que faltar sem colocar o menu offline.",
      updating: "Atualizando…",
      updateTranslations: "Atualizar traduções",
      translationsUpdated: "Traduções atualizadas.",
      translateSnag: "A tradução foi interrompida. Clique em “Atualizar traduções” para continuar de onde parou.",
      progress: "Levando seu menu à mesa…",
      printTitle: "Imprimir menu / PDF",
      printHint: "Escolha um idioma e baixe um PDF pronto para imprimir — útil para menus em papel ou para enviar por e-mail aos clientes.",
      generating: "Gerando…",
      downloadPdf: "Baixar PDF",
      pdfError: "Não foi possível gerar o PDF. Tente novamente.",
      unpublishing: "Despublicando…",
      unpublish: "Despublicar",
      genericError: "Ocorreu um erro. Tente novamente.",
    },
    settings: {
      title: "Configurações do restaurante",
      subtitle: "Estas informações aparecem em todos os menus publicados por este estabelecimento.",
      name: "Nome do restaurante",
      logo: "Logotipo",
      uploading: "Enviando…",
      address: "Endereço",
      city: "Cidade",
      country: "País",
      currency: "Moeda (código ISO)",
      accent: "Cor de destaque",
      saving: "Salvando…",
      save: "Salvar alterações",
      saved: "Salvo",
    },
    account: {
      navLabel: "Minha conta",
      title: "Minha conta",
      back: "← Voltar ao painel",
      profile: "Conta",
      name: "Nome",
      email: "E-mail",
      memberSince: "Cliente desde",
      plan: "Plano",
      noPlan: "Sem plano ativo",
      choosePlan: "Escolher plano",
      trialing: "Teste grátis até {date}",
      active: "Ativo — renova em {date}",
      trialCancelPending: "Teste cancelado — acesso até {date}. Não será cobrado.",
      cancelPending: "Cancelado — acesso até {date}. Não será cobrado novamente.",
      pastDue: "Pagamento pendente — atualize seu cartão.",
      canceled: "Cancelado",
      changePlan: "Mudar de plano",
      invoices: "Faturas e método de pagamento",
      invoicesHint: "Baixe as faturas e atualize o cartão na página segura da Stripe.",
      opening: "Abrindo…",
      cancelTitle: "Cancelar assinatura",
      cancelTrialHint: "Se cancelar agora, você não será cobrado e mantém o acesso até {date}, quando o teste termina.",
      cancelHint: "O acesso continua até {date}, sem novas cobranças.",
      cancelCta: "Cancelar assinatura",
      cancelConfirm: "Cancelar a assinatura? Você mantém o acesso até {date}.",
      cancelling: "Cancelando…",
      resumeCta: "Manter a assinatura",
      deleteTitle: "Excluir conta",
      deleteHint: "Exclui definitivamente sua conta, estabelecimentos, menus e códigos QR, e cancela de imediato qualquer assinatura. Não pode ser desfeito.",
      deletePrompt: "Para confirmar, digite seu e-mail:",
      deleteCta: "Excluir minha conta",
      deleting: "Excluindo…",
      error: "Ocorreu um erro. Tente novamente.",
    },
    menuImport: {
      entry: "Importar de PDF ou foto",
      badge: "IA",
      manualTitle: "Criação manual do menu",
      heroTitle: "Você já tem um menu impresso?",
      heroBody: "Envie uma foto ou o PDF e o MENUO preenche as seções, os pratos e os preços para revisar. Demora cerca de um minuto.",
      title: "Importar seu menu",
      back: "← Voltar ao menu",
      intro: "Envie um PDF ou fotos do seu menu atual. O MENUO lê o menu e prepara um rascunho para revisar — nada é adicionado sem sua confirmação.",
      pick: "Escolher PDF ou fotos",
      hint: "Um PDF (até {mb} MB) ou até {photos} fotos (JPG, PNG). Fotos nítidas e retas dão melhor resultado.",
      selected: "{count} arquivo(s) selecionado(s)",
      start: "Ler meu menu",
      reading: "Mantenha esta janela aberta — seu menu está sendo importado.",
      readingStay: "Em cerca de um minuto você já revisa os pratos aqui mesmo.",
      readingCanLeave: "Se precisar sair, não se perde nada: o resultado fica salvo e avisamos por e-mail.",
      pendingTitle: "Seu menu importado está esperando por você",
      pendingBody: "Lemos o menu que você enviou. Revise os pratos e adicione-os ao seu menu com um clique.",
      pendingCta: "Revisar menu importado",
      remaining: "Restam {count} importações este mês",
      limitReached: "Você já usou as importações deste mês. Adicione os pratos manualmente, faça upgrade do plano ou aguarde o próximo mês.",
      unavailable: "A importação não está disponível no momento. Adicione os pratos manualmente.",
      reviewTitle: "Revise o rascunho",
      reviewHint: "Desmarque as seções que não quer importar.",
      dishesCount: "{count} pratos",
      noPrice: "sem preço",
      allergensToConfirm: "Alergênios a confirmar",
      apply: "Adicionar ao meu menu",
      applying: "Adicionando…",
      retry: "Tentar outros arquivos",
      empty: "Não encontramos pratos nestes arquivos. Tente uma foto mais nítida ou o PDF.",
      failed: "Não foi possível ler o menu. Tente novamente.",
      tooLarge: "Os arquivos são muito grandes (um PDF até {mb} MB, ou fotos até 5 MB no total).",
      tooLong: "Este menu é muito longo para importar de uma vez. Tente uma página de cada vez.",
      tooManyPages: "Este PDF tem mais de 20 páginas. No plano Grátis, importe um PDF mais curto ou faça upgrade.",
      tooManyDishes: "Este menu tem mais de 300 pratos, acima do limite do plano Grátis. Faça upgrade para importá-lo inteiro.",
      upgrade: "Fazer upgrade",
    },
    plan: {"upgrade":"Fazer upgrade","lockedTitle":"Disponível a partir do plano {plan}","translationLocked":"No plano Grátis seus clientes não veem estas traduções: o menu publicado mostra só o idioma original. Faça upgrade para mostrá-las.","translateFreeNote":"No plano Grátis você pode traduzir e revisar tudo; os clientes só veem as traduções quando você tiver um plano pago.","freeNotTranslated":"Atenção: no plano Grátis seus clientes não veem o menu traduzido. O menu publicado mostra só {language}. As traduções ficam salvas e passam a aparecer assim que você fizer upgrade.","allergensLocked":"Mostre os alergênios aos clientes e deixe-os filtrar o menu.","aiPhotosLocked":"Crie fotos dos pratos com IA.","pdfLocked":"Baixe um PDF do menu pronto para imprimir, em qualquer idioma.","current":"Plano: {plan}","usageMenus":"{used} de {max} menus","usageEstablishments":"{used} de {max} estabelecimentos","usageImports":"{used} de {max} importações este mês","unlimited":"ilimitado","freePublishNote":"No plano Grátis o menu fica online no idioma original, com “Feito com MENUO” no fim. Não precisa de cartão.","trialUpsellTitle":"Quer o menu em 22 idiomas?","trialUpsellBody":"Os planos pagos publicam o menu nos 22 idiomas e retiram a marca MENUO. Novos clientes têm 14 dias grátis (é preciso informar o cartão para começar o teste).","trialUpsellCta":"Ver planos","qrPng":"Código QR (PNG)","qrSvg":"Código QR (SVG)","hiddenByPlan":"Oculto: acima do limite do plano"},
    contact: { email: "Enviar e-mail", instagram: "MENUO no Instagram", help: "Ajuda", supportSubject: "Suporte MENUO" },
    translations: {"link":"Revisar traduções","title":"Traduções","intro":"Confira e corrija como seu menu aparece em cada idioma. Suas alterações ficam salvas até você mudar o próprio prato.","back":"Voltar ao menu","language":"Idioma","keepNames":"Manter o nome dos pratos no idioma original","keepNamesHint":"O cliente vê “Baião de dois” como você escreveu, com a descrição traduzida embaixo. Desative para traduzir também os nomes.","sections":"Seções","original":"Original","name":"Nome","description":"Descrição","nameHint":"Aparece só nos pratos sem descrição (ou quando os nomes são traduzidos).","empty":"Ainda não há traduções. Use “Traduzir para 22 idiomas” (passo 3) e o MENUO traduz o menu para todos os idiomas.","save":"Salvar traduções","saving":"Salvando…","saved":"Salvo. Os clientes já veem o novo texto.","error":"Não foi possível salvar. Tente novamente.","resetHint":"Deixe um campo vazio para o MENUO voltar a traduzi-lo na próxima publicação.","manualBadge":"Editada por você","outdatedBadge":"O original mudou: revise esta tradução","glossaryLink":"Glossário"},
  },
  it: {
    nav: {
      menus: "Menu",
      publish: "Pubblica e codice QR",
      settings: "Impostazioni del locale",
      billing: "Abbonamento",
      activePlan: "Piano {plan}",
      activeFallback: "Piano attivo",
      noPlan: "Piano Gratuito",
      logout: "Esci",
      openMenu: "Apri menu",
      closeMenu: "Chiudi menu",
      addEstablishment: "Aggiungi locale",
      upgradeEstablishments: "Passa a un piano superiore per aggiungere altri locali",
    },
    menus: {
      title: "{name} — Menu",
      usedOne: "{used} di {max} menu utilizzato con il tuo piano attuale.",
      usedOther: "{used} di {max} menu utilizzati con il tuo piano attuale.",
      live: "Online",
      draft: "Bozza",
      publish: "Pubblica",
      limitReached: "Hai raggiunto il limite di menu del tuo piano attuale.",
      upgradeMenus: "Passa a un piano superiore per aggiungere altri menu",
      rename: "Rinomina menu",
      saving: "Salvataggio…",
      duplicate: "Duplica",
      duplicating: "Duplicazione…",
      duplicateTitle: "Duplica questo menu",
      duplicateDisabledTitle: "Passa a un piano superiore per duplicare i menu",
      duplicateError: "Impossibile duplicare il menu.",
      delete: "Elimina",
      deleting: "Eliminazione…",
      deleteTitle: "Elimina menu",
      deleteConfirm:
        "Eliminare «{name}»? Verranno rimossi definitivamente sezioni, piatti e codice QR. L'operazione non può essere annullata.",
    },
    newMenu: {
      cta: "+ Nuovo menu",
      name: "Nome del menu",
      namePlaceholder: "Menu pranzo",
      language: "Lingua in cui è scritto",
      selectLanguage: "Seleziona una lingua",
      creating: "Creazione…",
      create: "Crea menu",
      cancel: "Annulla",
      error: "Impossibile creare il menu.",
    },
    onboarding: {
      title: "Il tuo MENUO in 5 passi",
      subtitle: "Circa 10 minuti. Con il piano Gratis puoi pubblicare subito nella lingua originale; le traduzioni sono visibili con un piano a pagamento.",
      progress: "{done} di 5",
      done: "Fatto",
      stepLabel: "Passo",
      steps: {
        import: { title: "Carica il tuo menu", hint: "Invia un PDF o una foto del menu attuale e MENUO lo compila per te.", cta: "Carica PDF o foto" },
        review: { title: "Rivedi e aggiungi le foto dei piatti", hint: "Controlla nomi, prezzi e allergeni e aggiungi una foto ai piatti migliori.", cta: "Rivedi il menu" },
        translate: { title: "Traduci in 22 lingue", hint: "Un clic: MENUO traduce tutti i piatti. Puoi modificare ogni traduzione.", cta: "Traduci il menu" },
        preview: { title: "Guarda l'anteprima del tuo MENUO", hint: "Vedi il menu esattamente come lo vedranno i clienti, sul tuo telefono.", cta: "Apri l'anteprima" },
        publish: { title: "Pubblica", hint: "Metti online il menu e ricevi il codice QR per i tavoli.", cta: "Pubblica il menu" },
      },
    },
    translateStep: {
      title: "Traduci in 22 lingue",
      intro: "MENUO traduce tutte le sezioni e i piatti di “{name}” in 22 lingue. I nomi dei piatti restano come li hai scritti; le descrizioni vengono tradotte.",
      pending: "{count} testi da tradurre.",
      start: "Traduci in 22 lingue",
      resume: "Continua a tradurre",
      doneTitle: "Il tuo menu è tradotto in 22 lingue",
      doneBody: "Puoi rivedere e modificare ogni traduzione. Ora guarda come lo leggeranno i clienti.",
      review: "Rivedi le traduzioni",
      next: "Avanti: anteprima",
      empty: "Aggiungi prima qualche piatto (passo 1), poi torna qui per tradurlo.",
      emptyCta: "Carica il mio menu",
      snag: "La traduzione si è fermata un attimo. Clicca su “Continua a tradurre” per riprendere da dove si era interrotta.",
    },
    previewStep: {
      title: "Guarda l'anteprima del tuo MENUO",
      intro: "Ecco come i clienti vedranno “{name}”. Aprilo sul telefono, cambia lingua e controlla ogni piatto.",
      open: "Apri in una nuova scheda",
      copy: "Copia link",
      copied: "Copiato",
      expires: "Questo link provvisorio scade alle {time} e poi non funziona più.",
      note: "Serve solo a te per controllare il menu: non si può usare ai tavoli. Il link definitivo e il codice QR vengono creati quando pubblichi.",
      refresh: "Nuovo link",
      next: "Avanti: pubblica",
      empty: "Il tuo menu non ha ancora piatti. Caricalo prima (passo 1).",
      banner: "Anteprima — non pubblicato · il link scade alle {time}",
    },
    publish: {
      trialTitle: "Manca un solo passo: pubblicare",
      trialBody: "Pubblicando inizia la tua prova gratuita di 14 giorni: oggi non paghi nulla e puoi disdire quando vuoi prima della fine. Nella prossima schermata, scegli un piano per proseguire con il tuo periodo gratuito e pubblicare il tuo menu.",
      noTrialBody: "Scegli un piano nella schermata successiva per pubblicare il tuo menu.",
      trialCta: "Pubblica — 14 giorni gratis",
      confirming: "Conferma del pagamento in corso…",
      title: "Pubblica e codice QR",
      chooseMenu: "Scegli quale menu pubblicare e ottieni il suo codice QR.",
      noMenu: "Non hai ancora nessun menu.",
      createFirst: "Crea il tuo primo menu",
      intro: "Pubblicando, «{name}» viene tradotto in 22 lingue e reso disponibile al link e al codice QR qui sotto.",
      paidPlan: "La pubblicazione è inclusa nei piani a pagamento.",
      subscribe: "Abbonati per andare online",
      draftNote: "Il tuo menu è ancora una bozza, visibile solo a te. Pubblicalo per generare il codice QR e renderlo disponibile ai clienti.",
      publishing: "Pubblicazione…",
      publishCta: "Pubblica menu",
      isLive: "Il tuo menu è online",
      cardAria: "Segnatavolo con il codice QR di {name}",
      cardNote: "Un segnatavolo pronto da stampare, non solo il codice QR.",
      downloadCard: "Scarica il segnatavolo",
      publicLink: "Link pubblico del menu",
      copyLink: "Copia link",
      translationsTitle: "Traduzioni del menu",
      translationsHint: "Usa «Aggiorna traduzioni» dopo aver modificato un piatto o il menu: completa ciò che manca senza mettere offline il menu.",
      updating: "Aggiornamento…",
      updateTranslations: "Aggiorna traduzioni",
      translationsUpdated: "Traduzioni aggiornate.",
      translateSnag: "La traduzione si è interrotta. Fai clic su «Aggiorna traduzioni» per riprendere da dove si era fermata.",
      progress: "Stiamo portando il tuo menu in tavola…",
      printTitle: "Stampa menu / PDF",
      printHint: "Scegli una lingua e scarica un PDF pronto per la stampa: utile per i menu cartacei o da inviare via e-mail ai clienti.",
      generating: "Generazione…",
      downloadPdf: "Scarica PDF",
      pdfError: "Impossibile generare il PDF. Riprova.",
      unpublishing: "Annullamento…",
      unpublish: "Annulla pubblicazione",
      genericError: "Si è verificato un errore. Riprova.",
    },
    settings: {
      title: "Impostazioni del ristorante",
      subtitle: "Queste informazioni compaiono in tutti i menu pubblicati da questo locale.",
      name: "Nome del ristorante",
      logo: "Logo",
      uploading: "Caricamento…",
      address: "Indirizzo",
      city: "Città",
      country: "Paese",
      currency: "Valuta (codice ISO)",
      accent: "Colore d'accento",
      saving: "Salvataggio…",
      save: "Salva modifiche",
      saved: "Salvato",
    },
    account: {
      navLabel: "Il mio account",
      title: "Il mio account",
      back: "← Torna alla dashboard",
      profile: "Account",
      name: "Nome",
      email: "E-mail",
      memberSince: "Cliente dal",
      plan: "Piano",
      noPlan: "Nessun piano attivo",
      choosePlan: "Scegli un piano",
      trialing: "Prova gratuita fino al {date}",
      active: "Attivo — si rinnova il {date}",
      trialCancelPending: "Prova annullata — accesso fino al {date}. Non ti verrà addebitato nulla.",
      cancelPending: "Annullato — accesso fino al {date}. Non riceverai altri addebiti.",
      pastDue: "Pagamento in sospeso — aggiorna la tua carta.",
      canceled: "Annullato",
      changePlan: "Cambia piano",
      invoices: "Fatture e metodo di pagamento",
      invoicesHint: "Scarica le fatture e aggiorna la carta sulla pagina sicura di Stripe.",
      opening: "Apertura…",
      cancelTitle: "Disdici l'abbonamento",
      cancelTrialHint: "Se disdici ora non ti verrà addebitato nulla: mantieni l'accesso fino al {date}, quando finisce la prova.",
      cancelHint: "L'accesso continua fino al {date}, senza ulteriori addebiti.",
      cancelCta: "Disdici l'abbonamento",
      cancelConfirm: "Disdire l'abbonamento? Mantieni l'accesso fino al {date}.",
      cancelling: "Annullamento…",
      resumeCta: "Mantieni l'abbonamento",
      deleteTitle: "Elimina account",
      deleteHint: "Elimina definitivamente account, locali, menu e codici QR, e annulla subito qualsiasi abbonamento. L'operazione non può essere annullata.",
      deletePrompt: "Per confermare, scrivi la tua e-mail:",
      deleteCta: "Elimina il mio account",
      deleting: "Eliminazione…",
      error: "Si è verificato un errore. Riprova.",
    },
    menuImport: {
      entry: "Importa da PDF o foto",
      badge: "IA",
      manualTitle: "Creazione manuale del menu",
      heroTitle: "Hai già un menu stampato?",
      heroBody: "Invia una foto o il PDF e MENUO compila sezioni, piatti e prezzi da rivedere. Ci vuole circa un minuto.",
      title: "Importa il tuo menu",
      back: "← Torna al menu",
      intro: "Carica un PDF o le foto del tuo menu attuale. MENUO lo legge e prepara una bozza da rivedere: nulla viene aggiunto finché non confermi.",
      pick: "Scegli PDF o foto",
      hint: "Un PDF (fino a {mb} MB) o fino a {photos} foto (JPG, PNG). Foto nitide e dritte danno risultati migliori.",
      selected: "{count} file selezionati",
      start: "Leggi il mio menu",
      reading: "Tieni aperta questa finestra — il tuo menu è in fase di importazione.",
      readingStay: "Tra circa un minuto potrai rivedere i piatti proprio qui.",
      readingCanLeave: "Se devi uscire, non si perde nulla: il risultato resta salvato e ti avvisiamo via email.",
      pendingTitle: "Il tuo menu importato ti aspetta",
      pendingBody: "Abbiamo letto il menu che ci hai inviato. Controlla i piatti e aggiungili al tuo menu con un clic.",
      pendingCta: "Controlla il menu importato",
      remaining: "Ti restano {count} importazioni questo mese",
      limitReached: "Hai usato le importazioni di questo mese. Aggiungi i piatti a mano, passa a un piano superiore o attendi il mese prossimo.",
      unavailable: "L'importazione non è disponibile al momento. Aggiungi i piatti a mano.",
      reviewTitle: "Rivedi la bozza",
      reviewHint: "Deseleziona le sezioni che non vuoi. Gli allergeni trovati nel menu vengono importati come «da confermare»: controlla ogni piatto nell'editor.",
      dishesCount: "{count} piatti",
      noPrice: "senza prezzo",
      allergensToConfirm: "Allergeni da confermare",
      apply: "Aggiungi al mio menu",
      applying: "Aggiunta in corso…",
      retry: "Prova altri file",
      empty: "Non abbiamo trovato piatti in questi file. Prova con una foto più nitida o con il PDF.",
      failed: "Impossibile leggere il menu. Riprova.",
      tooLarge: "I file sono troppo grandi (un PDF fino a {mb} MB, o foto fino a 5 MB in totale).",
      tooLong: "Questo menu è troppo lungo da importare in una volta. Prova una pagina alla volta.",
      tooManyPages: "Questo PDF ha più di 20 pagine. Con il piano Gratuito, importa un PDF più corto o passa a un piano superiore.",
      tooManyDishes: "Questo menu ha più di 300 piatti, oltre il limite del piano Gratuito. Passa a un piano superiore per importarlo intero.",
      upgrade: "Passa a un piano superiore",
    },
    plan: {"upgrade":"Passa a un piano superiore","lockedTitle":"Disponibile dal piano {plan}","translationLocked":"Con il piano Gratuito i tuoi clienti non vedono queste traduzioni: il menu pubblicato mostra solo la lingua originale. Passa a un piano superiore per mostrarle.","translateFreeNote":"Con il piano Gratuito puoi tradurre e rivedere tutto; i clienti vedono le traduzioni solo con un piano a pagamento.","freeNotTranslated":"Attenzione: con il piano Gratuito i tuoi clienti non vedono il menu tradotto. Il menu pubblicato mostra solo {language}. Le traduzioni restano salvate e compaiono appena passi a un piano superiore.","allergensLocked":"Mostra gli allergeni ai clienti e lascia che filtrino il menu.","aiPhotosLocked":"Crea le foto dei piatti con l'IA.","pdfLocked":"Scarica un PDF del menu pronto da stampare, in qualsiasi lingua.","current":"Piano: {plan}","usageMenus":"{used} di {max} menu","usageEstablishments":"{used} di {max} locali","usageImports":"{used} di {max} importazioni questo mese","unlimited":"illimitati","freePublishNote":"Con il piano Gratuito il menu va online nella lingua originale, con “Fatto con MENUO” in fondo. Nessuna carta richiesta.","trialUpsellTitle":"Vuoi il menu in 22 lingue?","trialUpsellBody":"I piani a pagamento pubblicano il menu in tutte le 22 lingue e tolgono il marchio MENUO. I nuovi clienti hanno 14 giorni gratis (per iniziare la prova serve la carta).","trialUpsellCta":"Vedi i piani","qrPng":"Codice QR (PNG)","qrSvg":"Codice QR (SVG)","hiddenByPlan":"Nascosto: oltre il limite del piano"},
    contact: { email: "Scrivici", instagram: "MENUO su Instagram", help: "Aiuto", supportSubject: "Assistenza MENUO" },
    translations: {"link":"Rivedi le traduzioni","title":"Traduzioni","intro":"Controlla e correggi come si legge il tuo menu in ogni lingua. Le tue modifiche restano finché non cambi il piatto.","back":"Torna al menu","language":"Lingua","keepNames":"Mantieni i nomi dei piatti in lingua originale","keepNamesHint":"Il cliente vede “Carbonara” come l’hai scritto, con la descrizione tradotta sotto. Disattiva per tradurre anche i nomi.","sections":"Sezioni","original":"Originale","name":"Nome","description":"Descrizione","nameHint":"Compare solo per i piatti senza descrizione (o se i nomi vengono tradotti).","empty":"Ancora nessuna traduzione. Usa “Traduci in 22 lingue” (passo 3) e MENUO tradurrà il menu in tutte le lingue.","save":"Salva le traduzioni","saving":"Salvataggio…","saved":"Salvato. I tuoi clienti vedono subito il nuovo testo.","error":"Impossibile salvare. Riprova.","resetHint":"Lascia un campo vuoto perché MENUO lo traduca di nuovo alla prossima pubblicazione.","manualBadge":"Modificata da te","outdatedBadge":"L'originale è cambiato: controlla questa traduzione","glossaryLink":"Glossario"},
  },
  es: {
    nav: {
      menus: "Menús",
      publish: "Publicar y código QR",
      settings: "Ajustes del establecimiento",
      billing: "Facturación",
      activePlan: "Plan {plan}",
      activeFallback: "Plan activo",
      noPlan: "Plan Gratis",
      logout: "Cerrar sesión",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      addEstablishment: "Añadir establecimiento",
      upgradeEstablishments: "Cambia de plan para añadir más establecimientos",
    },
    menus: {
      title: "{name} — Menús",
      usedOne: "{used} de {max} menú usado en tu plan actual.",
      usedOther: "{used} de {max} menús usados en tu plan actual.",
      live: "Publicado",
      draft: "Borrador",
      publish: "Publicar",
      limitReached: "Has alcanzado el límite de menús de tu plan actual.",
      upgradeMenus: "Cambia de plan para añadir más menús",
      rename: "Cambiar el nombre del menú",
      saving: "Guardando…",
      duplicate: "Duplicar",
      duplicating: "Duplicando…",
      duplicateTitle: "Duplicar este menú",
      duplicateDisabledTitle: "Cambia de plan para duplicar menús",
      duplicateError: "No se pudo duplicar el menú.",
      delete: "Eliminar",
      deleting: "Eliminando…",
      deleteTitle: "Eliminar menú",
      deleteConfirm:
        "¿Eliminar «{name}»? Esta acción borra definitivamente las secciones, los platos y el código QR. No se puede deshacer.",
    },
    newMenu: {
      cta: "+ Nuevo menú",
      name: "Nombre del menú",
      namePlaceholder: "Menú del día",
      language: "Idioma en el que está escrito",
      selectLanguage: "Selecciona un idioma",
      creating: "Creando…",
      create: "Crear menú",
      cancel: "Cancelar",
      error: "No se pudo crear el menú.",
    },
    onboarding: {
      title: "Tu MENUO en 5 pasos",
      subtitle: "Unos 10 minutos. Con el plan Gratis puedes publicar ya en el idioma original; las traducciones se ven con un plan de pago.",
      progress: "{done} de 5",
      done: "Completado",
      stepLabel: "Paso",
      steps: {
        import: { title: "Sube tu menú", hint: "Envía un PDF o una foto de tu menú actual y MENUO lo rellena todo por ti.", cta: "Enviar PDF o foto" },
        review: { title: "Revisa y añade fotos de los platos", hint: "Comprueba nombres, precios y alérgenos y pon una foto en tus mejores platos.", cta: "Revisar menú" },
        translate: { title: "Tradúcelo a 22 idiomas", hint: "Un clic: MENUO traduce todos los platos. Puedes editar cualquier traducción.", cta: "Traducir menú" },
        preview: { title: "Mira la vista previa de tu MENUO", hint: "Mira el menú exactamente como lo verán tus clientes, en tu móvil.", cta: "Abrir vista previa" },
        publish: { title: "Publica", hint: "Pon el menú en línea y recibe el código QR para las mesas.", cta: "Publicar menú" },
      },
    },
    translateStep: {
      title: "Tradúcelo a 22 idiomas",
      intro: "MENUO traduce todas las secciones y platos de “{name}” a 22 idiomas. Los nombres de los platos se quedan como los escribiste; las descripciones se traducen.",
      pending: "{count} textos por traducir.",
      start: "Traducir a 22 idiomas",
      resume: "Seguir traduciendo",
      doneTitle: "Tu menú está traducido a 22 idiomas",
      doneBody: "Puedes revisar y editar cualquier traducción. Después, mira cómo lo leerán tus clientes.",
      review: "Revisar traducciones",
      next: "Siguiente: vista previa",
      empty: "Primero añade algunos platos (paso 1) y luego vuelve para traducirlos.",
      emptyCta: "Subir mi menú",
      snag: "La traducción se ha detenido un momento. Haz clic en “Seguir traduciendo” para continuar donde se quedó.",
    },
    previewStep: {
      title: "Mira la vista previa de tu MENUO",
      intro: "Así verán tus clientes “{name}”. Ábrelo en el móvil, cambia de idioma y revisa cada plato.",
      open: "Abrir en una pestaña nueva",
      copy: "Copiar enlace",
      copied: "Copiado",
      expires: "Este enlace provisional caduca a las {time} y después deja de funcionar.",
      note: "Sirve solo para revisar el menú: no se puede usar en las mesas. El enlace definitivo y el código QR se crean al publicar.",
      refresh: "Nuevo enlace",
      next: "Siguiente: publicar",
      empty: "Tu menú todavía no tiene platos. Súbelo primero (paso 1).",
      banner: "Vista previa — sin publicar · el enlace caduca a las {time}",
    },
    publish: {
      trialTitle: "Solo falta un paso: publicar",
      trialBody: "Al publicar empieza tu prueba gratuita de 14 días: hoy no pagas nada y puedes cancelar cuando quieras antes de que termine. En la siguiente pantalla, elige un plan para seguir con tu periodo gratuito y publicar tu carta.",
      noTrialBody: "Elige un plan en la siguiente pantalla para publicar tu menú.",
      trialCta: "Publicar — 14 días gratis",
      confirming: "Confirmando el pago…",
      title: "Publicar y código QR",
      chooseMenu: "Elige el menú que quieres publicar y obtén su código QR.",
      noMenu: "Todavía no tienes ningún menú.",
      createFirst: "Crea tu primer menú",
      intro: "Al publicar, «{name}» se traduce a 22 idiomas y queda disponible en el enlace y el código QR de abajo.",
      paidPlan: "La publicación forma parte de un plan de pago.",
      subscribe: "Suscríbete a un plan para estar online",
      draftNote: "Tu menú todavía es un borrador, visible solo para ti. Publícalo para generar el código QR y ponerlo a disposición de tus clientes.",
      publishing: "Publicando…",
      publishCta: "Publicar menú",
      isLive: "Tu menú está online",
      cardAria: "Tarjeta de mesa con el código QR de {name}",
      cardNote: "Una tarjeta de mesa lista para imprimir, no solo el código QR.",
      downloadCard: "Descargar tarjeta de mesa",
      publicLink: "Enlace público del menú",
      copyLink: "Copiar enlace",
      translationsTitle: "Traducciones del menú",
      translationsHint: "Usa «Actualizar traducciones» después de editar un plato o cambiar el menú: completa lo que falte sin desconectar el menú.",
      updating: "Actualizando…",
      updateTranslations: "Actualizar traducciones",
      translationsUpdated: "Traducciones actualizadas.",
      translateSnag: "La traducción se ha interrumpido. Haz clic en «Actualizar traducciones» para continuar donde se quedó.",
      progress: "Llevando tu menú a la mesa…",
      printTitle: "Imprimir menú / PDF",
      printHint: "Elige un idioma y descarga un PDF listo para imprimir: útil para cartas en papel o para enviarlo por e-mail a tus clientes.",
      generating: "Generando…",
      downloadPdf: "Descargar PDF",
      pdfError: "No se pudo generar el PDF. Inténtalo de nuevo.",
      unpublishing: "Despublicando…",
      unpublish: "Despublicar",
      genericError: "Se ha producido un error. Inténtalo de nuevo.",
    },
    settings: {
      title: "Ajustes del restaurante",
      subtitle: "Esta información aparece en todos los menús publicados por este establecimiento.",
      name: "Nombre del restaurante",
      logo: "Logotipo",
      uploading: "Subiendo…",
      address: "Dirección",
      city: "Ciudad",
      country: "País",
      currency: "Moneda (código ISO)",
      accent: "Color de acento",
      saving: "Guardando…",
      save: "Guardar cambios",
      saved: "Guardado",
    },
    account: {
      navLabel: "Mi cuenta",
      title: "Mi cuenta",
      back: "← Volver al panel",
      profile: "Cuenta",
      name: "Nombre",
      email: "E-mail",
      memberSince: "Cliente desde",
      plan: "Plan",
      noPlan: "Sin plan activo",
      choosePlan: "Elegir plan",
      trialing: "Prueba gratuita hasta el {date}",
      active: "Activo — se renueva el {date}",
      trialCancelPending: "Prueba cancelada — acceso hasta el {date}. No se te cobrará.",
      cancelPending: "Cancelado — acceso hasta el {date}. No se te volverá a cobrar.",
      pastDue: "Pago pendiente — actualiza tu tarjeta.",
      canceled: "Cancelado",
      changePlan: "Cambiar de plan",
      invoices: "Facturas y método de pago",
      invoicesHint: "Descarga las facturas y actualiza la tarjeta en la página segura de Stripe.",
      opening: "Abriendo…",
      cancelTitle: "Cancelar suscripción",
      cancelTrialHint: "Si cancelas ahora, no se te cobrará: mantienes el acceso hasta el {date}, cuando termina la prueba.",
      cancelHint: "El acceso continúa hasta el {date}, sin nuevos cobros.",
      cancelCta: "Cancelar suscripción",
      cancelConfirm: "¿Cancelar la suscripción? Mantienes el acceso hasta el {date}.",
      cancelling: "Cancelando…",
      resumeCta: "Mantener la suscripción",
      deleteTitle: "Eliminar cuenta",
      deleteHint: "Elimina definitivamente tu cuenta, establecimientos, menús y códigos QR, y cancela de inmediato cualquier suscripción. No se puede deshacer.",
      deletePrompt: "Para confirmar, escribe tu e-mail:",
      deleteCta: "Eliminar mi cuenta",
      deleting: "Eliminando…",
      error: "Se ha producido un error. Inténtalo de nuevo.",
    },
    menuImport: {
      entry: "Importar desde PDF o foto",
      badge: "IA",
      manualTitle: "Creación manual del menú",
      heroTitle: "¿Ya tienes una carta impresa?",
      heroBody: "Envía una foto o el PDF y MENUO rellena las secciones, los platos y los precios para que los revises. Tarda alrededor de un minuto.",
      title: "Importar tu menú",
      back: "← Volver al menú",
      intro: "Envía un PDF o fotos de tu carta actual. MENUO la lee y prepara un borrador para que lo revises: no se añade nada sin tu confirmación.",
      pick: "Elegir PDF o fotos",
      hint: "Un PDF (hasta {mb} MB) o hasta {photos} fotos (JPG, PNG). Las fotos nítidas y rectas dan mejor resultado.",
      selected: "{count} archivo(s) seleccionado(s)",
      start: "Leer mi menú",
      reading: "Mantén esta ventana abierta — tu menú se está importando.",
      readingStay: "En alrededor de un minuto revisarás los platos aquí mismo.",
      readingCanLeave: "Si necesitas salir, no se pierde nada: el resultado se guarda y te avisamos por e-mail.",
      pendingTitle: "Tu menú importado te está esperando",
      pendingBody: "Hemos leído la carta que enviaste. Revisa los platos y añádelos a tu menú con un clic.",
      pendingCta: "Revisar menú importado",
      remaining: "Quedan {count} importaciones este mes",
      limitReached: "Ya has usado las importaciones de este mes. Añade los platos a mano, mejora tu plan o espera al mes que viene.",
      unavailable: "La importación no está disponible en este momento. Añade los platos a mano.",
      reviewTitle: "Revisa el borrador",
      reviewHint: "Desmarca las secciones que no quieras. Los alérgenos encontrados en la carta entran como «por confirmar»: revisa cada plato en el editor.",
      dishesCount: "{count} platos",
      noPrice: "sin precio",
      allergensToConfirm: "Alérgenos por confirmar",
      apply: "Añadir a mi menú",
      applying: "Añadiendo…",
      retry: "Probar con otros archivos",
      empty: "No hemos encontrado platos en estos archivos. Prueba con una foto más nítida o con el PDF.",
      failed: "No se pudo leer el menú. Inténtalo de nuevo.",
      tooLarge: "Los archivos son demasiado grandes (un PDF de hasta {mb} MB, o fotos de hasta 5 MB en total).",
      tooLong: "Esta carta es demasiado larga para importarla de una vez. Prueba con una página cada vez.",
      tooManyPages: "Este PDF tiene más de 20 páginas. En el plan Gratis, importa un PDF más corto o mejora tu plan.",
      tooManyDishes: "Esta carta tiene más de 300 platos, por encima del límite del plan Gratis. Mejora tu plan para importarla entera.",
      upgrade: "Mejorar plan",
    },
    plan: {"upgrade":"Mejorar plan","lockedTitle":"Disponible desde el plan {plan}","translationLocked":"En el plan Gratis tus clientes no ven estas traducciones: la carta publicada solo muestra el idioma original. Mejora tu plan para mostrarlas.","translateFreeNote":"En el plan Gratis puedes traducir y revisar todo; los clientes solo ven las traducciones con un plan de pago.","freeNotTranslated":"Atención: en el plan Gratis tus clientes no ven la carta traducida. La carta publicada solo muestra {language}. Las traducciones quedan guardadas y aparecen en cuanto mejores tu plan.","allergensLocked":"Muestra los alérgenos a los clientes y deja que filtren la carta.","aiPhotosLocked":"Crea fotos de los platos con IA.","pdfLocked":"Descarga un PDF de la carta listo para imprimir, en cualquier idioma.","current":"Plan: {plan}","usageMenus":"{used} de {max} cartas","usageEstablishments":"{used} de {max} establecimientos","usageImports":"{used} de {max} importaciones este mes","unlimited":"ilimitado","freePublishNote":"En el plan Gratis la carta se publica en su idioma original, con “Hecho con MENUO” al final. Sin tarjeta.","trialUpsellTitle":"¿Quieres la carta en 22 idiomas?","trialUpsellBody":"Los planes de pago publican la carta en los 22 idiomas y quitan la marca MENUO. Los nuevos clientes tienen 14 días gratis (para empezar la prueba hace falta la tarjeta).","trialUpsellCta":"Ver planes","qrPng":"Código QR (PNG)","qrSvg":"Código QR (SVG)","hiddenByPlan":"Oculta: por encima del límite del plan"},
    contact: { email: "Enviar e-mail", instagram: "MENUO en Instagram", help: "Ayuda", supportSubject: "Soporte MENUO" },
    translations: {"link":"Revisar traducciones","title":"Traducciones","intro":"Comprueba y corrige cómo aparece tu menú en cada idioma. Tus cambios se mantienen hasta que modifiques el propio plato.","back":"Volver al menú","language":"Idioma","keepNames":"Mantener el nombre de los platos en el idioma original","keepNamesHint":"El cliente ve «Tortilla de patatas» tal como lo escribiste, con la descripción traducida debajo. Desactívalo para traducir también los nombres.","sections":"Secciones","original":"Original","name":"Nombre","description":"Descripción","nameHint":"Solo aparece en los platos sin descripción (o cuando se traducen los nombres).","empty":"Todavía no hay traducciones. Usa “Traducir a 22 idiomas” (paso 3) y MENUO traducirá el menú a todos los idiomas.","save":"Guardar traducciones","saving":"Guardando…","saved":"Guardado. Tus clientes ya ven el nuevo texto.","error":"No se pudo guardar. Inténtalo de nuevo.","resetHint":"Deja un campo vacío para que MENUO lo vuelva a traducir en la próxima publicación.","manualBadge":"Editada por ti","outdatedBadge":"El original ha cambiado: revisa esta traducción","glossaryLink":"Glosario"},
  },
};

/** `menuLanguage` is the source language of the establishment's first menu. */
export function getDashboardContent(menuLanguage: string | null | undefined): DashboardDict {
  const locale = builderLocale(menuLanguage);
  const text = TEXT[locale];
  return { ...text, newMenu: { ...text.newMenu, languageOptions: localizedLanguageOptions(locale) } };
}
