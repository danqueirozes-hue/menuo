import { BuilderLocale, builderLocale } from "@/lib/builder-content";

/** Dashboard strings for the E3/E4 screens (glossary, tables, staff calls).
 * Same locale rule as dashboard-content.ts. Plain strings only. */
export type OpsDict = {
  nav: { glossary: string; tables: string; calls: string };
  glossary: {
    title: string;
    intro: string;
    term: string;
    termPlaceholder: string;
    mode: string;
    modeKeep: string;
    modeFixed: string;
    fixedHint: string;
    shared: string;
    sharedBadge: string;
    add: string;
    save: string;
    cancel: string;
    edit: string;
    remove: string;
    confirmRemove: string;
    empty: string;
    error: string;
    duplicate: string;
    /** "{done}" / "{total}" = menus. */
    regenerating: string;
    regenerated: string;
  };
  tables: {
    title: string;
    intro: string;
    addLabel: string;
    addCount: string;
    add: string;
    label: string;
    active: string;
    inactive: string;
    qrPng: string;
    qrSvg: string;
    newQr: string;
    confirmNewQr: string;
    remove: string;
    confirmRemove: string;
    empty: string;
    noMenu: string;
    callsLink: string;
    error: string;
    /** Default label for new tables; "{n}" = number. */
    defaultLabel: string;
  };
  calls: {
    title: string;
    intro: string;
    empty: string;
    waiter: string;
    bill: string;
    /** "{table}" */
    table: string;
    /** "{language}" */
    language: string;
    answer: string;
    sound: string;
    soundOn: string;
    offline: string;
  };
};

const TEXT: Record<BuilderLocale, OpsDict> = {
  en: {
    nav: { glossary: "Glossary", tables: "Tables & QR", calls: "Guest calls" },
    glossary: {
      title: "Glossary",
      intro: "Terms the automatic translation must respect: keep a dish name as it is (e.g. “bacalhau à Brás”) or always translate it the same way. Changing the glossary re-translates only the affected texts; translations you edited by hand are never replaced.",
      term: "Term",
      termPlaceholder: "e.g. bacalhau à Brás",
      mode: "Rule",
      modeKeep: "Don't translate",
      modeFixed: "Fixed translation",
      fixedHint: "Leave a language empty to keep the original there.",
      shared: "Use in all my establishments",
      sharedBadge: "All establishments",
      add: "Add term",
      save: "Save",
      cancel: "Cancel",
      edit: "Edit",
      remove: "Remove",
      confirmRemove: "Remove this term? The affected translations will be redone.",
      empty: "No terms yet.",
      error: "Couldn't save. Please try again.",
      duplicate: "This term is already in the glossary.",
      regenerating: "Updating translations… {done}/{total} menus",
      regenerated: "Translations updated.",
    },
    tables: {
      title: "Tables & QR codes",
      intro: "One QR code per table. Guests who scan it see the menu with the “Call waiter” and “Ask for the bill” buttons, in their own language. Alerts appear on the Guest calls screen.",
      addLabel: "Add tables",
      addCount: "How many",
      add: "Add",
      label: "Table",
      active: "Active",
      inactive: "Inactive",
      qrPng: "QR (PNG)",
      qrSvg: "QR (SVG)",
      newQr: "New QR",
      confirmNewQr: "Create a new QR code for this table? The printed one will stop working.",
      remove: "Remove",
      confirmRemove: "Remove this table? Its QR code will stop working.",
      empty: "No tables yet.",
      noMenu: "Publish a menu first: the table QR codes open the published menu.",
      callsLink: "Open the Guest calls screen",
      error: "Couldn't save. Please try again.",
      defaultLabel: "{n}",
    },
    calls: {
      title: "Guest calls",
      intro: "Keep this screen open on the staff phone or tablet. New calls appear within seconds.",
      empty: "No open calls.",
      waiter: "Call waiter",
      bill: "Ask for the bill",
      table: "Table {table}",
      language: "Language: {language}",
      answer: "Done",
      sound: "Turn on sound",
      soundOn: "Sound on",
      offline: "Connection lost. Retrying…",
    },
  },
  pt: {
    nav: { glossary: "Glossário", tables: "Mesas e QR", calls: "Avisos de mesa" },
    glossary: {
      title: "Glossário",
      intro: "Termos que a tradução automática deve respeitar: manter o nome de um prato tal como está (ex.: “bacalhau à Brás”) ou traduzi-lo sempre da mesma forma. Ao mudar o glossário, só os textos afetados são traduzidos de novo; as traduções que editou à mão nunca são substituídas.",
      term: "Termo",
      termPlaceholder: "ex.: bacalhau à Brás",
      mode: "Regra",
      modeKeep: "Não traduzir",
      modeFixed: "Tradução fixa",
      fixedHint: "Deixe um idioma vazio para manter o original nesse idioma.",
      shared: "Usar em todos os meus estabelecimentos",
      sharedBadge: "Todos os estabelecimentos",
      add: "Adicionar termo",
      save: "Guardar",
      cancel: "Cancelar",
      edit: "Editar",
      remove: "Remover",
      confirmRemove: "Remover este termo? As traduções afetadas serão refeitas.",
      empty: "Ainda não há termos.",
      error: "Não foi possível guardar. Tente novamente.",
      duplicate: "Este termo já está no glossário.",
      regenerating: "A atualizar traduções… {done}/{total} menus",
      regenerated: "Traduções atualizadas.",
    },
    tables: {
      title: "Mesas e códigos QR",
      intro: "Um código QR por mesa. Quem o ler vê o menu com os botões “Chamar empregado” e “Pedir a conta”, no seu idioma. Os avisos aparecem no ecrã Avisos de mesa.",
      addLabel: "Adicionar mesas",
      addCount: "Quantas",
      add: "Adicionar",
      label: "Mesa",
      active: "Ativa",
      inactive: "Inativa",
      qrPng: "QR (PNG)",
      qrSvg: "QR (SVG)",
      newQr: "Novo QR",
      confirmNewQr: "Criar um novo código QR para esta mesa? O que está impresso deixa de funcionar.",
      remove: "Remover",
      confirmRemove: "Remover esta mesa? O código QR dela deixa de funcionar.",
      empty: "Ainda não há mesas.",
      noMenu: "Publique primeiro um menu: os QR das mesas abrem o menu publicado.",
      callsLink: "Abrir o ecrã Avisos de mesa",
      error: "Não foi possível guardar. Tente novamente.",
      defaultLabel: "{n}",
    },
    calls: {
      title: "Avisos de mesa",
      intro: "Deixe este ecrã aberto no telemóvel ou tablet da equipa. Os novos avisos aparecem em segundos.",
      empty: "Sem avisos em aberto.",
      waiter: "Chamar empregado",
      bill: "Pedir a conta",
      table: "Mesa {table}",
      language: "Idioma: {language}",
      answer: "Atendido",
      sound: "Ativar som",
      soundOn: "Som ativo",
      offline: "Ligação perdida. A tentar novamente…",
    },
  },
  br: {
    nav: { glossary: "Glossário", tables: "Mesas e QR", calls: "Avisos de mesa" },
    glossary: {
      title: "Glossário",
      intro: "Termos que a tradução automática deve respeitar: manter o nome de um prato tal como está (ex.: “baião de dois”) ou traduzi-lo sempre da mesma forma. Ao mudar o glossário, só os textos afetados são traduzidos de novo; as traduções que você editou à mão nunca são substituídas.",
      term: "Termo",
      termPlaceholder: "ex.: baião de dois",
      mode: "Regra",
      modeKeep: "Não traduzir",
      modeFixed: "Tradução fixa",
      fixedHint: "Deixe um idioma vazio para manter o original nesse idioma.",
      shared: "Usar em todos os meus estabelecimentos",
      sharedBadge: "Todos os estabelecimentos",
      add: "Adicionar termo",
      save: "Salvar",
      cancel: "Cancelar",
      edit: "Editar",
      remove: "Remover",
      confirmRemove: "Remover este termo? As traduções afetadas serão refeitas.",
      empty: "Ainda não há termos.",
      error: "Não foi possível salvar. Tente novamente.",
      duplicate: "Este termo já está no glossário.",
      regenerating: "Atualizando traduções… {done}/{total} menus",
      regenerated: "Traduções atualizadas.",
    },
    tables: {
      title: "Mesas e códigos QR",
      intro: "Um código QR por mesa. Quem ler o QR vê o menu com os botões “Chamar garçom” e “Pedir a conta”, no seu idioma. Os avisos aparecem na tela Avisos de mesa.",
      addLabel: "Adicionar mesas",
      addCount: "Quantas",
      add: "Adicionar",
      label: "Mesa",
      active: "Ativa",
      inactive: "Inativa",
      qrPng: "QR (PNG)",
      qrSvg: "QR (SVG)",
      newQr: "Novo QR",
      confirmNewQr: "Criar um novo código QR para esta mesa? O que está impresso deixa de funcionar.",
      remove: "Remover",
      confirmRemove: "Remover esta mesa? O código QR dela deixa de funcionar.",
      empty: "Ainda não há mesas.",
      noMenu: "Publique primeiro um menu: os QR das mesas abrem o menu publicado.",
      callsLink: "Abrir a tela Avisos de mesa",
      error: "Não foi possível salvar. Tente novamente.",
      defaultLabel: "{n}",
    },
    calls: {
      title: "Avisos de mesa",
      intro: "Deixe esta tela aberta no celular ou tablet da equipe. Os novos avisos aparecem em segundos.",
      empty: "Sem avisos em aberto.",
      waiter: "Chamar garçom",
      bill: "Pedir a conta",
      table: "Mesa {table}",
      language: "Idioma: {language}",
      answer: "Atendido",
      sound: "Ativar som",
      soundOn: "Som ativo",
      offline: "Conexão perdida. Tentando novamente…",
    },
  },
  it: {
    nav: { glossary: "Glossario", tables: "Tavoli e QR", calls: "Chiamate dai tavoli" },
    glossary: {
      title: "Glossario",
      intro: "Termini che la traduzione automatica deve rispettare: lasciare il nome di un piatto com'è (es. “bacalhau à Brás”) o tradurlo sempre allo stesso modo. Quando cambi il glossario, vengono ritradotti solo i testi interessati; le traduzioni modificate a mano non vengono mai sostituite.",
      term: "Termine",
      termPlaceholder: "es. bacalhau à Brás",
      mode: "Regola",
      modeKeep: "Non tradurre",
      modeFixed: "Traduzione fissa",
      fixedHint: "Lascia vuota una lingua per mantenere l'originale.",
      shared: "Usa in tutti i miei locali",
      sharedBadge: "Tutti i locali",
      add: "Aggiungi termine",
      save: "Salva",
      cancel: "Annulla",
      edit: "Modifica",
      remove: "Rimuovi",
      confirmRemove: "Rimuovere questo termine? Le traduzioni interessate verranno rifatte.",
      empty: "Nessun termine.",
      error: "Impossibile salvare. Riprova.",
      duplicate: "Questo termine è già nel glossario.",
      regenerating: "Aggiornamento traduzioni… {done}/{total} menu",
      regenerated: "Traduzioni aggiornate.",
    },
    tables: {
      title: "Tavoli e codici QR",
      intro: "Un codice QR per tavolo. Chi lo scansiona vede il menu con i pulsanti “Chiama il cameriere” e “Chiedi il conto”, nella propria lingua. Le chiamate compaiono nella schermata Chiamate dai tavoli.",
      addLabel: "Aggiungi tavoli",
      addCount: "Quanti",
      add: "Aggiungi",
      label: "Tavolo",
      active: "Attivo",
      inactive: "Disattivato",
      qrPng: "QR (PNG)",
      qrSvg: "QR (SVG)",
      newQr: "Nuovo QR",
      confirmNewQr: "Creare un nuovo codice QR per questo tavolo? Quello stampato smetterà di funzionare.",
      remove: "Rimuovi",
      confirmRemove: "Rimuovere questo tavolo? Il suo codice QR smetterà di funzionare.",
      empty: "Nessun tavolo.",
      noMenu: "Pubblica prima un menu: i QR dei tavoli aprono il menu pubblicato.",
      callsLink: "Apri la schermata Chiamate dai tavoli",
      error: "Impossibile salvare. Riprova.",
      defaultLabel: "{n}",
    },
    calls: {
      title: "Chiamate dai tavoli",
      intro: "Tieni aperta questa schermata sul telefono o tablet dello staff. Le nuove chiamate compaiono in pochi secondi.",
      empty: "Nessuna chiamata aperta.",
      waiter: "Chiama il cameriere",
      bill: "Chiedi il conto",
      table: "Tavolo {table}",
      language: "Lingua: {language}",
      answer: "Fatto",
      sound: "Attiva suono",
      soundOn: "Suono attivo",
      offline: "Connessione persa. Nuovo tentativo…",
    },
  },
  es: {
    nav: { glossary: "Glosario", tables: "Mesas y QR", calls: "Avisos de mesa" },
    glossary: {
      title: "Glosario",
      intro: "Términos que la traducción automática debe respetar: mantener el nombre de un plato tal cual (p. ej. “bacalhau à Brás”) o traducirlo siempre igual. Al cambiar el glosario solo se vuelven a traducir los textos afectados; las traducciones que editaste a mano nunca se sustituyen.",
      term: "Término",
      termPlaceholder: "p. ej. bacalhau à Brás",
      mode: "Regla",
      modeKeep: "No traducir",
      modeFixed: "Traducción fija",
      fixedHint: "Deja un idioma vacío para mantener el original.",
      shared: "Usar en todos mis establecimientos",
      sharedBadge: "Todos los establecimientos",
      add: "Añadir término",
      save: "Guardar",
      cancel: "Cancelar",
      edit: "Editar",
      remove: "Eliminar",
      confirmRemove: "¿Eliminar este término? Las traducciones afectadas se reharán.",
      empty: "Aún no hay términos.",
      error: "No se pudo guardar. Inténtalo de nuevo.",
      duplicate: "Este término ya está en el glosario.",
      regenerating: "Actualizando traducciones… {done}/{total} menús",
      regenerated: "Traducciones actualizadas.",
    },
    tables: {
      title: "Mesas y códigos QR",
      intro: "Un código QR por mesa. Quien lo escanea ve el menú con los botones “Llamar al camarero” y “Pedir la cuenta”, en su idioma. Los avisos aparecen en la pantalla Avisos de mesa.",
      addLabel: "Añadir mesas",
      addCount: "Cuántas",
      add: "Añadir",
      label: "Mesa",
      active: "Activa",
      inactive: "Inactiva",
      qrPng: "QR (PNG)",
      qrSvg: "QR (SVG)",
      newQr: "Nuevo QR",
      confirmNewQr: "¿Crear un nuevo código QR para esta mesa? El impreso dejará de funcionar.",
      remove: "Eliminar",
      confirmRemove: "¿Eliminar esta mesa? Su código QR dejará de funcionar.",
      empty: "Aún no hay mesas.",
      noMenu: "Publica primero un menú: los QR de las mesas abren el menú publicado.",
      callsLink: "Abrir la pantalla Avisos de mesa",
      error: "No se pudo guardar. Inténtalo de nuevo.",
      defaultLabel: "{n}",
    },
    calls: {
      title: "Avisos de mesa",
      intro: "Deja esta pantalla abierta en el móvil o tablet del equipo. Los nuevos avisos aparecen en segundos.",
      empty: "No hay avisos abiertos.",
      waiter: "Llamar al camarero",
      bill: "Pedir la cuenta",
      table: "Mesa {table}",
      language: "Idioma: {language}",
      answer: "Atendido",
      sound: "Activar sonido",
      soundOn: "Sonido activo",
      offline: "Conexión perdida. Reintentando…",
    },
  },
};

export function getOpsContent(menuLanguage: string | null | undefined): OpsDict {
  return TEXT[builderLocale(menuLanguage)];
}
