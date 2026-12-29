import { DIETARY_LABELS, DietaryKey } from "@/lib/dietary-tags";
import { AllergenKey, allergenLabels } from "@/lib/allergens";
import { LANGUAGES, displayNameCode } from "@/lib/languages";

/** UI strings for the menu builder screen. The builder follows the menu's
 * source language (the language the owner writes the dishes in) — for now
 * Portuguese (PT-PT, also used for PT-BR), Italian and Spanish have their own copy; every other language
 * uses English.
 * Plain strings only (with {placeholders}) because this dict crosses the
 * server → client component boundary. */
export type BuilderDict = {
  intro: string;
  publishCta: string;
  republishCta: string;
  sourceLanguage: string;
  /** Language options for the source-language picker, named in the UI language. */
  languageOptions: { code: string; label: string }[];
  sectionSuggestions: string[];
  addSectionTitle: string;
  customSectionPlaceholder: string;
  add: string;
  confirmDeleteSection: string;
  /** "{name}" is replaced with the dish name. */
  confirmDeleteDish: string;
  dragSection: string;
  deleteSection: string;
  noDishes: string;
  addDish: string;
  dragDish: string;
  editDish: string;
  deleteDish: string;
  /** "{count}" is replaced with the number of price options. */
  optionsCount: string;
  /** Diet / highlight / allergen names follow the menu's source language (any of the 21). */
  dietary: Record<DietaryKey, string>;
  allergens: Record<AllergenKey, string>;
  editor: {
    titleEdit: string;
    titleNew: string;
    name: string;
    namePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    allergensTitle: string;
    allergensHint: string;
    confirmNoOthers: string;
    highlights: string;
    hasVariants: string;
    price: string;
    pricePlaceholder: string;
    options: string;
    optionPlaceholder: string;
    optionPricePlaceholder: string;
    removeOption: string;
    addOption: string;
    photo: string;
    photoAlt: string;
    uploading: string;
    cancel: string;
    saving: string;
    save: string;
    errorName: string;
    /** "{min}" is replaced with the minimum number of options. */
    errorOptions: string;
    errorPrice: string;
    errorSave: string;
    errorUpload: string;
  };
  /** AI illustrative dish photos. "{count}", "{done}", "{total}" are replaced. */
  aiPhotos: {
    title: string;
    body: string;
    cta: string;
    generating: string;
    done: string;
    failed: string;
    limit: string;
    error: string;
    badge: string;
    generateOne: string;
    regenerate: string;
  };
};

export type BuilderLocale = "en" | "pt" | "br" | "it" | "es";

/** Dashboard UI language for a menu written in `sourceLanguage`. */
export function builderLocale(sourceLanguage: string | null | undefined): BuilderLocale {
  // Brazilian menus get the Brazilian Portuguese dashboard.
  if (sourceLanguage === "pt-BR") return "br";
  // Catalan writers read Spanish fluently; a full Catalan dashboard is not worth it.
  if (sourceLanguage === "ca") return "es";
  return sourceLanguage === "pt" || sourceLanguage === "it" || sourceLanguage === "es" ? sourceLanguage : "en";
}

const TEXT: Record<BuilderLocale, Omit<BuilderDict, "languageOptions" | "dietary" | "allergens">> = {
  en: {
    intro:
      "Add sections and dishes. Changes are saved automatically — publish when you're ready to generate your QR code.",
    publishCta: "Publish this menu",
    republishCta: "Publish & QR code",
    sourceLanguage: "Source language:",
    sectionSuggestions: ["Starters", "First Course", "Main Course", "Dessert", "Beverages"],
    addSectionTitle: "Add a new section",
    customSectionPlaceholder: "Custom section name",
    add: "Add",
    confirmDeleteSection: "Delete this section and all its dishes?",
    confirmDeleteDish: 'Delete "{name}"?',
    dragSection: "Drag to reorder section",
    deleteSection: "Delete section",
    noDishes: "No dishes yet in this section.",
    addDish: "Add a dish",
    dragDish: "Drag to reorder dish",
    editDish: "Edit dish",
    deleteDish: "Delete dish",
    optionsCount: "{count} options",
    editor: {
      titleEdit: "Edit dish",
      titleNew: "Add a dish",
      name: "Dish name",
      namePlaceholder: "Truffle risotto",
      description: "Ingredients / description",
      descriptionPlaceholder: "Arborio rice, black truffle, parmesan, white wine",
      allergensTitle: "Allergens (EU 14)",
      allergensHint: "Tap every allergen this dish contains.",
      confirmNoOthers: "I confirm this dish contains no other allergens",
      highlights: "Highlights",
      hasVariants: "This dish has price variations (e.g. sizes)?",
      price: "Price",
      pricePlaceholder: "18.50",
      options: "Options (2 to 3)",
      optionPlaceholder: "e.g. Individual, Family, Small",
      optionPricePlaceholder: "12.00",
      removeOption: "Remove option",
      addOption: "Add another option",
      photo: "Photo",
      photoAlt: "Dish preview",
      uploading: "Uploading…",
      cancel: "Cancel",
      saving: "Saving…",
      save: "Save dish",
      errorName: "Please provide a dish name.",
      errorOptions: "Add a name and a valid price for at least {min} options.",
      errorPrice: "Please provide a valid price.",
      errorSave: "Could not save the dish.",
      errorUpload: "Upload failed",
    },
    aiPhotos: {
      title: "No photos of your dishes?",
      body: "Generate illustrative photos with AI from each dish's name and ingredients. You can swap them for real photos anytime.",
      cta: "Generate photos for {count} dishes",
      generating: "Generating photos… {done} of {total}",
      done: "Photos ready. Check each one: tap ↻ to generate another, or edit the dish to upload a real photo.",
      failed: "{count} photos couldn't be generated. The photo service is in a testing phase and may be temporarily unavailable.",
      limit: "You've reached the AI photo limit for this account.",
      error: "The photo service is in a testing phase and may be temporarily unavailable.",
      badge: "AI",
      generateOne: "Generate an AI photo",
      regenerate: "Generate another photo",
    },
  },
  pt: {
    intro:
      "Adicione secções e pratos. As alterações são guardadas automaticamente — publique quando estiver pronto para gerar o seu código QR.",
    publishCta: "Publicar este menu",
    republishCta: "Publicar e código QR",
    sourceLanguage: "Idioma de origem:",
    sectionSuggestions: ["Entradas", "Primeiro prato", "Prato principal", "Sobremesas", "Bebidas"],
    addSectionTitle: "Adicionar uma nova secção",
    customSectionPlaceholder: "Nome personalizado da secção",
    add: "Adicionar",
    confirmDeleteSection: "Eliminar esta secção e todos os seus pratos?",
    confirmDeleteDish: "Eliminar «{name}»?",
    dragSection: "Arraste para reordenar a secção",
    deleteSection: "Eliminar secção",
    noDishes: "Ainda não há pratos nesta secção.",
    addDish: "Adicionar um prato",
    dragDish: "Arraste para reordenar o prato",
    editDish: "Editar prato",
    deleteDish: "Eliminar prato",
    optionsCount: "{count} opções",
    editor: {
      titleEdit: "Editar prato",
      titleNew: "Adicionar um prato",
      name: "Nome do prato",
      namePlaceholder: "Arroz de marisco",
      description: "Ingredientes / descrição",
      descriptionPlaceholder: "Arroz carolino, camarão, amêijoas, coentros, vinho branco",
      allergensTitle: "Alergénios (14 da UE)",
      allergensHint: "Toque em todos os alergénios que este prato contém.",
      confirmNoOthers: "Confirmo que não contém nenhum outro alergénio",
      highlights: "Destaques",
      hasVariants: "Este prato tem variações de preço (por exemplo, tamanhos)?",
      price: "Preço",
      pricePlaceholder: "18,50",
      options: "Opções (2 a 3)",
      optionPlaceholder: "ex.: Individual, Família, Meia dose",
      optionPricePlaceholder: "12,00",
      removeOption: "Remover opção",
      addOption: "Adicionar outra opção",
      photo: "Fotografia",
      photoAlt: "Pré-visualização do prato",
      uploading: "A carregar…",
      cancel: "Cancelar",
      saving: "A guardar…",
      save: "Guardar prato",
      errorName: "Indique o nome do prato.",
      errorOptions: "Indique um nome e um preço válido para pelo menos {min} opções.",
      errorPrice: "Indique um preço válido.",
      errorSave: "Não foi possível guardar o prato.",
      errorUpload: "Falha no carregamento",
    },
    aiPhotos: {
      title: "Não tem fotos dos pratos?",
      body: "Gere fotos ilustrativas com IA a partir do nome e dos ingredientes de cada prato. Pode trocá-las por fotos reais quando quiser.",
      cta: "Gerar fotos para {count} pratos",
      generating: "A gerar fotos… {done} de {total}",
      done: "Fotos prontas. Veja cada uma: toque em ↻ para gerar outra, ou edite o prato para carregar uma foto real.",
      failed: "Não foi possível gerar {count} fotos. O serviço de fotos está em fase de testes e pode apresentar indisponibilidade temporária.",
      limit: "Atingiu o limite de fotos com IA desta conta.",
      error: "O serviço de fotos está em fase de testes e pode apresentar indisponibilidade temporária.",
      badge: "IA",
      generateOne: "Gerar foto com IA",
      regenerate: "Gerar outra foto",
    },
  },
  br: {
    intro:
      "Adicione seções e pratos. As alterações são salvas automaticamente — publique quando estiver pronto para gerar seu código QR.",
    publishCta: "Publicar este menu",
    republishCta: "Publicar e código QR",
    sourceLanguage: "Idioma de origem:",
    sectionSuggestions: ["Entradas", "Pratos principais", "Acompanhamentos", "Sobremesas", "Bebidas"],
    addSectionTitle: "Adicionar uma nova seção",
    customSectionPlaceholder: "Nome personalizado da seção",
    add: "Adicionar",
    confirmDeleteSection: "Excluir esta seção e todos os seus pratos?",
    confirmDeleteDish: "Excluir “{name}”?",
    dragSection: "Arraste para reordenar a seção",
    deleteSection: "Excluir seção",
    noDishes: "Ainda não há pratos nesta seção.",
    addDish: "Adicionar um prato",
    dragDish: "Arraste para reordenar o prato",
    editDish: "Editar prato",
    deleteDish: "Excluir prato",
    optionsCount: "{count} opções",
    editor: {
      titleEdit: "Editar prato",
      titleNew: "Adicionar um prato",
      name: "Nome do prato",
      namePlaceholder: "Moqueca de peixe",
      description: "Ingredientes / descrição",
      descriptionPlaceholder: "Peixe, leite de coco, azeite de dendê, pimentões, coentro",
      allergensTitle: "Alergênios (14 da UE)",
      allergensHint: "Toque em todos os alergênios que este prato contém.",
      confirmNoOthers: "Confirmo que não contém nenhum outro alergênio",
      highlights: "Destaques",
      hasVariants: "Este prato tem variações de preço (por exemplo, tamanhos)?",
      price: "Preço",
      pricePlaceholder: "18,50",
      options: "Opções (2 a 3)",
      optionPlaceholder: "ex.: Individual, Família, Meia dose",
      optionPricePlaceholder: "12,00",
      removeOption: "Remover opção",
      addOption: "Adicionar outra opção",
      photo: "Foto",
      photoAlt: "Pré-visualização do prato",
      uploading: "Enviando…",
      cancel: "Cancelar",
      saving: "Salvando…",
      save: "Salvar prato",
      errorName: "Informe o nome do prato.",
      errorOptions: "Informe um nome e um preço válido para pelo menos {min} opções.",
      errorPrice: "Informe um preço válido.",
      errorSave: "Não foi possível salvar o prato.",
      errorUpload: "Falha no envio",
    },
    aiPhotos: {
      title: "Não tem fotos dos pratos?",
      body: "Gere fotos ilustrativas com IA a partir do nome e dos ingredientes de cada prato. Você pode trocá-las por fotos reais quando quiser.",
      cta: "Gerar fotos para {count} pratos",
      generating: "Gerando fotos… {done} de {total}",
      done: "Fotos prontas. Veja cada uma: toque em ↻ para gerar outra, ou edite o prato para enviar uma foto real.",
      failed: "Não foi possível gerar {count} fotos. O serviço de fotos está em fase de testes e pode apresentar indisponibilidade temporária.",
      limit: "Você atingiu o limite de fotos com IA desta conta.",
      error: "O serviço de fotos está em fase de testes e pode apresentar indisponibilidade temporária.",
      badge: "IA",
      generateOne: "Gerar foto com IA",
      regenerate: "Gerar outra foto",
    },
  },
  it: {
    intro:
      "Aggiungi sezioni e piatti. Le modifiche vengono salvate automaticamente: pubblica quando sei pronto per generare il tuo codice QR.",
    publishCta: "Pubblica questo menu",
    republishCta: "Pubblica e codice QR",
    sourceLanguage: "Lingua di origine:",
    sectionSuggestions: ["Antipasti", "Primi", "Secondi", "Dolci", "Bevande"],
    addSectionTitle: "Aggiungi una nuova sezione",
    customSectionPlaceholder: "Nome personalizzato della sezione",
    add: "Aggiungi",
    confirmDeleteSection: "Eliminare questa sezione e tutti i suoi piatti?",
    confirmDeleteDish: "Eliminare «{name}»?",
    dragSection: "Trascina per riordinare la sezione",
    deleteSection: "Elimina sezione",
    noDishes: "Non ci sono ancora piatti in questa sezione.",
    addDish: "Aggiungi un piatto",
    dragDish: "Trascina per riordinare il piatto",
    editDish: "Modifica piatto",
    deleteDish: "Elimina piatto",
    optionsCount: "{count} opzioni",
    editor: {
      titleEdit: "Modifica piatto",
      titleNew: "Aggiungi un piatto",
      name: "Nome del piatto",
      namePlaceholder: "Risotto al tartufo",
      description: "Ingredienti / descrizione",
      descriptionPlaceholder: "Riso Carnaroli, tartufo nero, parmigiano, vino bianco",
      allergensTitle: "Allergeni (14 UE)",
      allergensHint: "Tocca tutti gli allergeni contenuti in questo piatto.",
      confirmNoOthers: "Confermo che non contiene altri allergeni",
      highlights: "In evidenza",
      hasVariants: "Questo piatto ha più prezzi (ad es. porzioni o formati)?",
      price: "Prezzo",
      pricePlaceholder: "18,50",
      options: "Opzioni (da 2 a 3)",
      optionPlaceholder: "es.: Piccola, Media, Grande",
      optionPricePlaceholder: "12,00",
      removeOption: "Rimuovi opzione",
      addOption: "Aggiungi un'altra opzione",
      photo: "Foto",
      photoAlt: "Anteprima del piatto",
      uploading: "Caricamento…",
      cancel: "Annulla",
      saving: "Salvataggio…",
      save: "Salva piatto",
      errorName: "Inserisci il nome del piatto.",
      errorOptions: "Inserisci un nome e un prezzo valido per almeno {min} opzioni.",
      errorPrice: "Inserisci un prezzo valido.",
      errorSave: "Impossibile salvare il piatto.",
      errorUpload: "Caricamento non riuscito",
    },
    aiPhotos: {
      title: "Niente foto dei piatti?",
      body: "Genera foto illustrative con l'IA a partire dal nome e dagli ingredienti di ogni piatto. Puoi sostituirle con foto reali quando vuoi.",
      cta: "Genera le foto di {count} piatti",
      generating: "Generazione delle foto… {done} di {total}",
      done: "Foto pronte. Controllale una per una: tocca ↻ per generarne un'altra, oppure modifica il piatto per caricare una foto reale.",
      failed: "Non è stato possibile generare {count} foto. Il servizio foto è in fase di test e può essere temporaneamente non disponibile.",
      limit: "Hai raggiunto il limite di foto con IA per questo account.",
      error: "Il servizio foto è in fase di test e può essere temporaneamente non disponibile.",
      badge: "IA",
      generateOne: "Genera una foto con l'IA",
      regenerate: "Genera un'altra foto",
    },
  },
  es: {
    intro:
      "Añade secciones y platos. Los cambios se guardan automáticamente: publica cuando estés listo para generar tu código QR.",
    publishCta: "Publicar este menú",
    republishCta: "Publicar y código QR",
    sourceLanguage: "Idioma de origen:",
    sectionSuggestions: ["Entrantes", "Primeros", "Segundos", "Postres", "Bebidas"],
    addSectionTitle: "Añadir una nueva sección",
    customSectionPlaceholder: "Nombre personalizado de la sección",
    add: "Añadir",
    confirmDeleteSection: "¿Eliminar esta sección y todos sus platos?",
    confirmDeleteDish: "¿Eliminar «{name}»?",
    dragSection: "Arrastra para reordenar la sección",
    deleteSection: "Eliminar sección",
    noDishes: "Todavía no hay platos en esta sección.",
    addDish: "Añadir un plato",
    dragDish: "Arrastra para reordenar el plato",
    editDish: "Editar plato",
    deleteDish: "Eliminar plato",
    optionsCount: "{count} opciones",
    editor: {
      titleEdit: "Editar plato",
      titleNew: "Añadir un plato",
      name: "Nombre del plato",
      namePlaceholder: "Paella de marisco",
      description: "Ingredientes / descripción",
      descriptionPlaceholder: "Arroz bomba, gambas, mejillones, calamar, azafrán",
      allergensTitle: "Alérgenos (14 de la UE)",
      allergensHint: "Toca todos los alérgenos que contiene este plato.",
      confirmNoOthers: "Confirmo que no contiene ningún otro alérgeno",
      highlights: "Destacados",
      hasVariants: "¿Este plato tiene variaciones de precio (por ejemplo, tamaños)?",
      price: "Precio",
      pricePlaceholder: "18,50",
      options: "Opciones (2 a 3)",
      optionPlaceholder: "ej.: Tapa, Media ración, Ración",
      optionPricePlaceholder: "12,00",
      removeOption: "Quitar opción",
      addOption: "Añadir otra opción",
      photo: "Foto",
      photoAlt: "Vista previa del plato",
      uploading: "Subiendo…",
      cancel: "Cancelar",
      saving: "Guardando…",
      save: "Guardar plato",
      errorName: "Indica el nombre del plato.",
      errorOptions: "Indica un nombre y un precio válido para al menos {min} opciones.",
      errorPrice: "Indica un precio válido.",
      errorSave: "No se pudo guardar el plato.",
      errorUpload: "Error al subir",
    },
    aiPhotos: {
      title: "¿No tienes fotos de los platos?",
      body: "Genera fotos ilustrativas con IA a partir del nombre y los ingredientes de cada plato. Puedes cambiarlas por fotos reales cuando quieras.",
      cta: "Generar fotos para {count} platos",
      generating: "Generando fotos… {done} de {total}",
      done: "Fotos listas. Revisa cada una: toca ↻ para generar otra, o edita el plato para subir una foto real.",
      failed: "No se pudieron generar {count} fotos. El servicio de fotos está en fase de pruebas y puede no estar disponible temporalmente.",
      limit: "Has alcanzado el límite de fotos con IA de esta cuenta.",
      error: "El servicio de fotos está en fase de pruebas y puede no estar disponible temporalmente.",
      badge: "IA",
      generateOne: "Generar foto con IA",
      regenerate: "Generar otra foto",
    },
  },
};

const LANGUAGE_NAME_LOCALE: Record<BuilderLocale, string> = { en: "en", pt: "pt-PT", br: "pt-BR", it: "it-IT", es: "es-ES" };

/** BCP 47 tag of a dashboard UI language, for Intl formatting. */
export function uiIntlLocale(locale: BuilderLocale): string {
  return LANGUAGE_NAME_LOCALE[locale];
}

/** The 21 menu languages, named in the dashboard UI language. */
export function localizedLanguageOptions(locale: BuilderLocale): { code: string; label: string }[] {
  const names = new Intl.DisplayNames([LANGUAGE_NAME_LOCALE[locale]], { type: "language" });
  return LANGUAGES.map((l) => {
    const name = locale === "en" ? l.englishName : (names.of(displayNameCode(l.code)) ?? l.englishName);
    return { code: l.code, label: `${name.charAt(0).toUpperCase()}${name.slice(1)}` };
  });
}

export function getBuilderContent(sourceLanguage: string): BuilderDict {
  const locale = builderLocale(sourceLanguage);
  return {
    ...TEXT[locale],
    languageOptions: localizedLanguageOptions(locale),
    dietary: DIETARY_LABELS[sourceLanguage] ?? DIETARY_LABELS.en,
    allergens: allergenLabels(sourceLanguage),
  };
}
