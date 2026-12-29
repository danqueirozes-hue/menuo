import { BuilderLocale, builderLocale } from "@/lib/builder-content";

/** Dashboard strings for E5–E8 (orders, kitchen, printers, report, review).
 * Same locale rule as dashboard-content.ts. Plain strings only. */
export type Ops2Dict = {
  nav: { orders: string; kitchen: string; report: string };
  status: { pending: string; accepted: string; preparing: string; ready: string; delivered: string; rejected: string };
  orders: {
    title: string; intro: string; pending: string; inProgress: string; empty: string; emptyPending: string;
    accept: string; reject: string; confirmReject: string; edit: string; acceptEdited: string; cancel: string;
    toPreparing: string; toReady: string; toDelivered: string; posted: string; markPosted: string;
    /** "{n}" */ orderNo: string; /** "{table}" */ table: string; /** "{language}" */ language: string;
    notes: string; total: string; soldOutTitle: string; soldOutIntro: string; soldOut: string; available: string;
    sound: string; soundOn: string; offline: string; kitchenLink: string; error: string;
  };
  kitchen: {
    title: string; intro: string; empty: string; allStations: string; start: string; ready: string; print: string;
    reprint: string; reprintQueued: string; /** "{name}" */ printerOffline: string; printerStuck: string; printerError: string;
    settingsLink: string; notes: string;
  };
  printers: {
    title: string; intro: string; add: string; name: string; brand: string; width: string; station: string; noStation: string;
    url: string; starHelp: string; epsonHelp: string; /** "{time}" */ lastSeen: string; never: string; test: string; testQueued: string;
    remove: string; confirmRemove: string; /** "{n}" */ limit: string; unlimited: string; error: string;
    stationsTitle: string; stationsIntro: string; stationName: string; addStation: string; types: { kitchen: string; bar: string; other: string };
    sectionsTitle: string; noStationSection: string; save: string; saved: string; browserPrint: string;
  };
  spaces: { title: string; intro: string; add: string; name: string; none: string; remove: string; confirmRemove: string };
  report: {
    title: string; intro: string; /** "{n}" */ period: string; opens: string; views: string; orders: string; language: string;
    byDay: string; byWeek: string; day: string; week: string; topDishes: string; dish: string; empty: string; export: string; privacy: string;
  };
  review: { label: string; hint: string; invalid: string };
};

const TEXT: Record<BuilderLocale, Ops2Dict> = {
  en: {
    nav: { orders: "Orders", kitchen: "Kitchen screen", report: "Language report" },
    status: { pending: "To confirm", accepted: "Accepted", preparing: "Preparing", ready: "Ready", delivered: "Served", rejected: "Rejected" },
    orders: {
      title: "Orders", intro: "Orders sent from the tables arrive here as “to confirm”. Accept them (you can change quantities first) or reject them; accepted orders go to the kitchen screen and the printer. MENUO doesn't issue invoices: close the bill in your POS and mark the order “posted”.",
      pending: "To confirm", inProgress: "In progress", empty: "No orders in progress.", emptyPending: "No orders to confirm.",
      accept: "Accept", reject: "Reject", confirmReject: "Reject this order? The guest will be asked to talk to the waiter.", edit: "Change quantities", acceptEdited: "Accept with changes", cancel: "Cancel",
      toPreparing: "Preparing", toReady: "Ready", toDelivered: "Served", posted: "Posted in the POS", markPosted: "Mark as posted in the POS",
      orderNo: "Order #{n}", table: "Table {table}", language: "Language: {language}", notes: "Notes", total: "Total",
      soldOutTitle: "Sold out today", soldOutIntro: "Switch off a dish and it disappears from the menu and can no longer be ordered.", soldOut: "Sold out", available: "Available",
      sound: "Turn on sound", soundOn: "Sound on", offline: "Connection lost. Retrying…", kitchenLink: "Open the kitchen screen", error: "Couldn't save. Please try again.",
    },
    kitchen: {
      title: "Kitchen screen", intro: "Open this screen on a tablet or PC in the kitchen. Accepted orders appear in order of arrival.", empty: "Nothing to prepare.", allStations: "All stations",
      start: "Start", ready: "Ready", print: "Print ticket", reprint: "Reprint on printer", reprintQueued: "Sent to the printer.",
      printerOffline: "Printer “{name}” isn't connected.", printerStuck: "Printer “{name}” has tickets waiting.", printerError: "Printer “{name}” reported an error.",
      settingsLink: "Printers and stations", notes: "Notes",
    },
    printers: {
      title: "Printers and stations", intro: "Thermal printers (58 or 80 mm) that fetch the tickets directly from MENUO: Star (CloudPRNT) and Epson (Server Direct Print). Without a printer you can still print tickets from the kitchen screen.",
      add: "Add printer", name: "Name", brand: "Brand", width: "Paper", station: "Station", noStation: "All dishes",
      url: "URL to set in the printer", starHelp: "Star: in the printer's web settings, enable CloudPRNT and paste this URL as the Server URL (poll every 5 s).", epsonHelp: "Epson: in the printer's web settings (Server Direct Print), paste this URL and set the interval to 5 s.",
      lastSeen: "Last connected: {time}", never: "Not connected yet", test: "Print test", testQueued: "Test ticket queued.",
      remove: "Remove", confirmRemove: "Remove this printer?", limit: "Your plan includes {n} printer(s).", unlimited: "Unlimited printers on your plan.", error: "Couldn't save. Please try again.",
      stationsTitle: "Stations", stationsIntro: "Each station (e.g. bar, kitchen) gets its own dishes on the kitchen screen and its own printer.", stationName: "Station name", addStation: "Add station",
      types: { kitchen: "Kitchen", bar: "Bar", other: "Other" }, sectionsTitle: "Which station prepares each section", noStationSection: "No station", save: "Save", saved: "Saved.",
      browserPrint: "Tickets can always be printed from the kitchen screen with any printer connected to the device.",
    },
    spaces: { title: "Spaces", intro: "Group tables by area, e.g. terrace, pool or room service. Staff see the space next to the table.", add: "Add space", name: "Space name", none: "No space", remove: "Remove", confirmRemove: "Remove this space? Its tables stay." },
    report: {
      title: "Language report", intro: "In which languages guests read your menu, and what they look at and order.", period: "Last {n} days",
      opens: "Menu opens", views: "Dishes viewed", orders: "Dishes ordered", language: "Language", byDay: "By day", byWeek: "By week", day: "Day", week: "Week of",
      topDishes: "Most viewed and ordered dishes", dish: "Dish", empty: "No data yet for this period.", export: "Export CSV", privacy: "Anonymous data: no personal data about guests is stored.",
    },
    review: { label: "Google review link", hint: "After an order is served or the bill is requested, guests are invited (in their language) to review you on Google. Paste the link from your Google Business Profile (“Ask for reviews”).", invalid: "Paste a link that starts with https://" },
  },
  pt: {
    nav: { orders: "Pedidos", kitchen: "Ecrã de cozinha", report: "Relatório de idiomas" },
    status: { pending: "A confirmar", accepted: "Aceite", preparing: "Em preparação", ready: "Pronto", delivered: "Entregue", rejected: "Recusado" },
    orders: {
      title: "Pedidos", intro: "Os pedidos feitos nas mesas chegam aqui como “a confirmar”. Aceite-os (pode mudar quantidades antes) ou recuse-os; os aceites seguem para o ecrã de cozinha e para a impressora. O MENUO não emite faturas: feche a conta no seu POS e marque o pedido como “lançado no caixa”.",
      pending: "A confirmar", inProgress: "Em curso", empty: "Sem pedidos em curso.", emptyPending: "Sem pedidos por confirmar.",
      accept: "Aceitar", reject: "Recusar", confirmReject: "Recusar este pedido? O cliente será convidado a falar com o empregado.", edit: "Mudar quantidades", acceptEdited: "Aceitar com alterações", cancel: "Cancelar",
      toPreparing: "Em preparação", toReady: "Pronto", toDelivered: "Entregue", posted: "Lançado no caixa", markPosted: "Marcar lançado no caixa",
      orderNo: "Pedido #{n}", table: "Mesa {table}", language: "Idioma: {language}", notes: "Observações", total: "Total",
      soldOutTitle: "Esgotados hoje", soldOutIntro: "Desligue um prato e ele sai do menu e deixa de poder ser pedido.", soldOut: "Esgotado", available: "Disponível",
      sound: "Ativar som", soundOn: "Som ativo", offline: "Ligação perdida. A tentar novamente…", kitchenLink: "Abrir o ecrã de cozinha", error: "Não foi possível guardar. Tente novamente.",
    },
    kitchen: {
      title: "Ecrã de cozinha", intro: "Abra este ecrã num tablet ou PC na cozinha. Os pedidos aceites aparecem por ordem de chegada.", empty: "Nada para preparar.", allStations: "Todas as estações",
      start: "Começar", ready: "Pronto", print: "Imprimir comanda", reprint: "Reimprimir na impressora", reprintQueued: "Enviado para a impressora.",
      printerOffline: "A impressora “{name}” não está ligada.", printerStuck: "A impressora “{name}” tem comandas por imprimir.", printerError: "A impressora “{name}” reportou um erro.",
      settingsLink: "Impressoras e estações", notes: "Observações",
    },
    printers: {
      title: "Impressoras e estações", intro: "Impressoras térmicas (58 ou 80 mm) que vão buscar as comandas diretamente ao MENUO: Star (CloudPRNT) e Epson (Server Direct Print). Sem impressora, pode sempre imprimir as comandas a partir do ecrã de cozinha.",
      add: "Adicionar impressora", name: "Nome", brand: "Marca", width: "Papel", station: "Estação", noStation: "Todos os pratos",
      url: "URL a configurar na impressora", starHelp: "Star: nas definições web da impressora, ative o CloudPRNT e cole este URL como Server URL (consulta a cada 5 s).", epsonHelp: "Epson: nas definições web da impressora (Server Direct Print), cole este URL e defina o intervalo em 5 s.",
      lastSeen: "Última ligação: {time}", never: "Ainda não ligou", test: "Imprimir teste", testQueued: "Comanda de teste em fila.",
      remove: "Remover", confirmRemove: "Remover esta impressora?", limit: "O seu plano inclui {n} impressora(s).", unlimited: "Impressoras ilimitadas no seu plano.", error: "Não foi possível guardar. Tente novamente.",
      stationsTitle: "Estações", stationsIntro: "Cada estação (ex.: bar, cozinha) recebe os seus pratos no ecrã de cozinha e na sua impressora.", stationName: "Nome da estação", addStation: "Adicionar estação",
      types: { kitchen: "Cozinha", bar: "Bar", other: "Outra" }, sectionsTitle: "Que estação prepara cada secção", noStationSection: "Sem estação", save: "Guardar", saved: "Guardado.",
      browserPrint: "As comandas podem sempre ser impressas a partir do ecrã de cozinha, em qualquer impressora ligada ao aparelho.",
    },
    spaces: { title: "Espaços", intro: "Agrupe as mesas por zona, ex.: esplanada, piscina ou room service. A equipa vê o espaço ao lado da mesa.", add: "Adicionar espaço", name: "Nome do espaço", none: "Sem espaço", remove: "Remover", confirmRemove: "Remover este espaço? As mesas ficam." },
    report: {
      title: "Relatório de idiomas", intro: "Em que idiomas os clientes leem o seu menu, e o que veem e pedem.", period: "Últimos {n} dias",
      opens: "Aberturas do menu", views: "Pratos vistos", orders: "Pratos pedidos", language: "Idioma", byDay: "Por dia", byWeek: "Por semana", day: "Dia", week: "Semana de",
      topDishes: "Pratos mais vistos e pedidos", dish: "Prato", empty: "Ainda não há dados neste período.", export: "Exportar CSV", privacy: "Dados anónimos: não guardamos nenhum dado pessoal dos clientes.",
    },
    review: { label: "Link de avaliação no Google", hint: "Depois de um pedido entregue ou de pedirem a conta, os clientes são convidados (no idioma deles) a avaliar o restaurante no Google. Cole o link do seu Perfil da Empresa no Google (“Pedir avaliações”).", invalid: "Cole um link que comece por https://" },
  },
  br: {
    nav: { orders: "Pedidos", kitchen: "Tela de cozinha", report: "Relatório de idiomas" },
    status: { pending: "A confirmar", accepted: "Aceito", preparing: "Em preparação", ready: "Pronto", delivered: "Entregue", rejected: "Recusado" },
    orders: {
      title: "Pedidos", intro: "Os pedidos feitos nas mesas chegam aqui como “a confirmar”. Aceite-os (pode mudar quantidades antes) ou recuse-os; os aceitos seguem para a tela de cozinha e para a impressora. O MENUO não emite faturas: feche a conta no seu sistema de caixa (PDV) e marque o pedido como “lançado no caixa”.",
      pending: "A confirmar", inProgress: "Em andamento", empty: "Sem pedidos em andamento.", emptyPending: "Sem pedidos para confirmar.",
      accept: "Aceitar", reject: "Recusar", confirmReject: "Recusar este pedido? O cliente será convidado a falar com o garçom.", edit: "Mudar quantidades", acceptEdited: "Aceitar com alterações", cancel: "Cancelar",
      toPreparing: "Em preparação", toReady: "Pronto", toDelivered: "Entregue", posted: "Lançado no caixa", markPosted: "Marcar lançado no caixa",
      orderNo: "Pedido #{n}", table: "Mesa {table}", language: "Idioma: {language}", notes: "Observações", total: "Total",
      soldOutTitle: "Esgotados hoje", soldOutIntro: "Desative um prato e ele sai do menu e não pode mais ser pedido.", soldOut: "Esgotado", available: "Disponível",
      sound: "Ativar som", soundOn: "Som ativo", offline: "Conexão perdida. Tentando novamente…", kitchenLink: "Abrir a tela de cozinha", error: "Não foi possível salvar. Tente novamente.",
    },
    kitchen: {
      title: "Tela de cozinha", intro: "Abra esta tela em um tablet ou PC na cozinha. Os pedidos aceitos aparecem por ordem de chegada.", empty: "Nada para preparar.", allStations: "Todas as estações",
      start: "Começar", ready: "Pronto", print: "Imprimir comanda", reprint: "Reimprimir na impressora", reprintQueued: "Enviado para a impressora.",
      printerOffline: "A impressora “{name}” não está conectada.", printerStuck: "A impressora “{name}” tem comandas para imprimir.", printerError: "A impressora “{name}” reportou um erro.",
      settingsLink: "Impressoras e estações", notes: "Observações",
    },
    printers: {
      title: "Impressoras e estações", intro: "Impressoras térmicas (58 ou 80 mm) que buscam as comandas diretamente no MENUO: Star (CloudPRNT) e Epson (Server Direct Print). Sem impressora, você sempre pode imprimir as comandas a partir da tela de cozinha.",
      add: "Adicionar impressora", name: "Nome", brand: "Marca", width: "Papel", station: "Estação", noStation: "Todos os pratos",
      url: "URL a configurar na impressora", starHelp: "Star: nas configurações web da impressora, ative o CloudPRNT e cole este URL como Server URL (consulta a cada 5 s).", epsonHelp: "Epson: nas configurações web da impressora (Server Direct Print), cole este URL e defina o intervalo em 5 s.",
      lastSeen: "Última conexão: {time}", never: "Ainda não conectou", test: "Imprimir teste", testQueued: "Comanda de teste em fila.",
      remove: "Remover", confirmRemove: "Remover esta impressora?", limit: "Seu plano inclui {n} impressora(s).", unlimited: "Impressoras ilimitadas no seu plano.", error: "Não foi possível salvar. Tente novamente.",
      stationsTitle: "Estações", stationsIntro: "Cada estação (ex.: bar, cozinha) recebe seus pratos na tela de cozinha e na sua impressora.", stationName: "Nome da estação", addStation: "Adicionar estação",
      types: { kitchen: "Cozinha", bar: "Bar", other: "Outra" }, sectionsTitle: "Que estação prepara cada seção", noStationSection: "Sem estação", save: "Salvar", saved: "Salvo.",
      browserPrint: "As comandas podem sempre ser impressas a partir da tela de cozinha, em qualquer impressora conectada ao aparelho.",
    },
    spaces: { title: "Espaços", intro: "Agrupe as mesas por zona, ex.: área externa, piscina ou room service. A equipe vê o espaço ao lado da mesa.", add: "Adicionar espaço", name: "Nome do espaço", none: "Sem espaço", remove: "Remover", confirmRemove: "Remover este espaço? As mesas ficam." },
    report: {
      title: "Relatório de idiomas", intro: "Em que idiomas os clientes leem seu menu, e o que veem e pedem.", period: "Últimos {n} dias",
      opens: "Aberturas do menu", views: "Pratos vistos", orders: "Pratos pedidos", language: "Idioma", byDay: "Por dia", byWeek: "Por semana", day: "Dia", week: "Semana de",
      topDishes: "Pratos mais vistos e pedidos", dish: "Prato", empty: "Ainda não há dados neste período.", export: "Exportar CSV", privacy: "Dados anônimos: não guardamos nenhum dado pessoal dos clientes.",
    },
    review: { label: "Link de avaliação no Google", hint: "Depois de um pedido entregue ou de pedirem a conta, os clientes são convidados (no idioma deles) a avaliar o restaurante no Google. Cole o link do seu Perfil da Empresa no Google (“Pedir avaliações”).", invalid: "Cole um link que comece com https://" },
  },
  it: {
    nav: { orders: "Ordini", kitchen: "Schermo cucina", report: "Report lingue" },
    status: { pending: "Da confermare", accepted: "Accettato", preparing: "In preparazione", ready: "Pronto", delivered: "Servito", rejected: "Rifiutato" },
    orders: {
      title: "Ordini", intro: "Gli ordini inviati dai tavoli arrivano qui come “da confermare”. Accettali (puoi prima cambiare le quantità) o rifiutali; quelli accettati vanno allo schermo cucina e alla stampante. MENUO non emette scontrini: chiudi il conto nella tua cassa e segna l'ordine come “battuto in cassa”.",
      pending: "Da confermare", inProgress: "In corso", empty: "Nessun ordine in corso.", emptyPending: "Nessun ordine da confermare.",
      accept: "Accetta", reject: "Rifiuta", confirmReject: "Rifiutare questo ordine? Il cliente verrà invitato a parlare con il cameriere.", edit: "Cambia quantità", acceptEdited: "Accetta con modifiche", cancel: "Annulla",
      toPreparing: "In preparazione", toReady: "Pronto", toDelivered: "Servito", posted: "Battuto in cassa", markPosted: "Segna battuto in cassa",
      orderNo: "Ordine #{n}", table: "Tavolo {table}", language: "Lingua: {language}", notes: "Note", total: "Totale",
      soldOutTitle: "Esauriti oggi", soldOutIntro: "Disattiva un piatto: sparisce dal menu e non si può più ordinare.", soldOut: "Esaurito", available: "Disponibile",
      sound: "Attiva suono", soundOn: "Suono attivo", offline: "Connessione persa. Nuovo tentativo…", kitchenLink: "Apri lo schermo cucina", error: "Impossibile salvare. Riprova.",
    },
    kitchen: {
      title: "Schermo cucina", intro: "Apri questa schermata su un tablet o PC in cucina. Gli ordini accettati compaiono in ordine di arrivo.", empty: "Niente da preparare.", allStations: "Tutte le postazioni",
      start: "Inizia", ready: "Pronto", print: "Stampa comanda", reprint: "Ristampa sulla stampante", reprintQueued: "Inviato alla stampante.",
      printerOffline: "La stampante “{name}” non è collegata.", printerStuck: "La stampante “{name}” ha comande in attesa.", printerError: "La stampante “{name}” ha segnalato un errore.",
      settingsLink: "Stampanti e postazioni", notes: "Note",
    },
    printers: {
      title: "Stampanti e postazioni", intro: "Stampanti termiche (58 o 80 mm) che prendono le comande direttamente da MENUO: Star (CloudPRNT) ed Epson (Server Direct Print). Senza stampante puoi sempre stampare le comande dallo schermo cucina.",
      add: "Aggiungi stampante", name: "Nome", brand: "Marca", width: "Carta", station: "Postazione", noStation: "Tutti i piatti",
      url: "URL da impostare nella stampante", starHelp: "Star: nelle impostazioni web della stampante attiva CloudPRNT e incolla questo URL come Server URL (controllo ogni 5 s).", epsonHelp: "Epson: nelle impostazioni web (Server Direct Print) incolla questo URL e imposta l'intervallo a 5 s.",
      lastSeen: "Ultimo collegamento: {time}", never: "Non ancora collegata", test: "Stampa di prova", testQueued: "Comanda di prova in coda.",
      remove: "Rimuovi", confirmRemove: "Rimuovere questa stampante?", limit: "Il tuo piano include {n} stampante/i.", unlimited: "Stampanti illimitate nel tuo piano.", error: "Impossibile salvare. Riprova.",
      stationsTitle: "Postazioni", stationsIntro: "Ogni postazione (es. bar, cucina) riceve i suoi piatti sullo schermo cucina e sulla sua stampante.", stationName: "Nome della postazione", addStation: "Aggiungi postazione",
      types: { kitchen: "Cucina", bar: "Bar", other: "Altro" }, sectionsTitle: "Quale postazione prepara ogni sezione", noStationSection: "Nessuna postazione", save: "Salva", saved: "Salvato.",
      browserPrint: "Le comande si possono sempre stampare dallo schermo cucina, con qualsiasi stampante collegata al dispositivo.",
    },
    spaces: { title: "Spazi", intro: "Raggruppa i tavoli per zona, es. terrazza, piscina o room service. Lo staff vede lo spazio accanto al tavolo.", add: "Aggiungi spazio", name: "Nome dello spazio", none: "Nessuno spazio", remove: "Rimuovi", confirmRemove: "Rimuovere questo spazio? I tavoli restano." },
    report: {
      title: "Report lingue", intro: "In quali lingue i clienti leggono il tuo menu, e cosa guardano e ordinano.", period: "Ultimi {n} giorni",
      opens: "Aperture del menu", views: "Piatti visti", orders: "Piatti ordinati", language: "Lingua", byDay: "Per giorno", byWeek: "Per settimana", day: "Giorno", week: "Settimana del",
      topDishes: "Piatti più visti e ordinati", dish: "Piatto", empty: "Ancora nessun dato per questo periodo.", export: "Esporta CSV", privacy: "Dati anonimi: nessun dato personale dei clienti viene salvato.",
    },
    review: { label: "Link per le recensioni Google", hint: "Dopo un ordine servito o la richiesta del conto, i clienti vengono invitati (nella loro lingua) a recensirti su Google. Incolla il link del tuo Profilo dell'attività su Google (“Chiedi recensioni”).", invalid: "Incolla un link che inizi con https://" },
  },
  es: {
    nav: { orders: "Pedidos", kitchen: "Pantalla de cocina", report: "Informe de idiomas" },
    status: { pending: "Por confirmar", accepted: "Aceptado", preparing: "En preparación", ready: "Listo", delivered: "Servido", rejected: "Rechazado" },
    orders: {
      title: "Pedidos", intro: "Los pedidos enviados desde las mesas llegan aquí como “por confirmar”. Acéptalos (puedes cambiar cantidades antes) o recházalos; los aceptados van a la pantalla de cocina y a la impresora. MENUO no emite facturas: cierra la cuenta en tu TPV y marca el pedido como “registrado en caja”.",
      pending: "Por confirmar", inProgress: "En curso", empty: "No hay pedidos en curso.", emptyPending: "No hay pedidos por confirmar.",
      accept: "Aceptar", reject: "Rechazar", confirmReject: "¿Rechazar este pedido? Se pedirá al cliente que hable con el camarero.", edit: "Cambiar cantidades", acceptEdited: "Aceptar con cambios", cancel: "Cancelar",
      toPreparing: "En preparación", toReady: "Listo", toDelivered: "Servido", posted: "Registrado en caja", markPosted: "Marcar registrado en caja",
      orderNo: "Pedido #{n}", table: "Mesa {table}", language: "Idioma: {language}", notes: "Observaciones", total: "Total",
      soldOutTitle: "Agotados hoy", soldOutIntro: "Desactiva un plato y desaparece del menú y ya no se puede pedir.", soldOut: "Agotado", available: "Disponible",
      sound: "Activar sonido", soundOn: "Sonido activo", offline: "Conexión perdida. Reintentando…", kitchenLink: "Abrir la pantalla de cocina", error: "No se pudo guardar. Inténtalo de nuevo.",
    },
    kitchen: {
      title: "Pantalla de cocina", intro: "Abre esta pantalla en una tablet o PC en la cocina. Los pedidos aceptados aparecen por orden de llegada.", empty: "Nada que preparar.", allStations: "Todas las estaciones",
      start: "Empezar", ready: "Listo", print: "Imprimir comanda", reprint: "Reimprimir en la impresora", reprintQueued: "Enviado a la impresora.",
      printerOffline: "La impresora “{name}” no está conectada.", printerStuck: "La impresora “{name}” tiene comandas pendientes.", printerError: "La impresora “{name}” informó de un error.",
      settingsLink: "Impresoras y estaciones", notes: "Observaciones",
    },
    printers: {
      title: "Impresoras y estaciones", intro: "Impresoras térmicas (58 u 80 mm) que recogen las comandas directamente de MENUO: Star (CloudPRNT) y Epson (Server Direct Print). Sin impresora, siempre puedes imprimir las comandas desde la pantalla de cocina.",
      add: "Añadir impresora", name: "Nombre", brand: "Marca", width: "Papel", station: "Estación", noStation: "Todos los platos",
      url: "URL para configurar en la impresora", starHelp: "Star: en la configuración web de la impresora, activa CloudPRNT y pega esta URL como Server URL (consulta cada 5 s).", epsonHelp: "Epson: en la configuración web (Server Direct Print), pega esta URL y pon el intervalo en 5 s.",
      lastSeen: "Última conexión: {time}", never: "Aún no se ha conectado", test: "Imprimir prueba", testQueued: "Comanda de prueba en cola.",
      remove: "Eliminar", confirmRemove: "¿Eliminar esta impresora?", limit: "Tu plan incluye {n} impresora(s).", unlimited: "Impresoras ilimitadas en tu plan.", error: "No se pudo guardar. Inténtalo de nuevo.",
      stationsTitle: "Estaciones", stationsIntro: "Cada estación (p. ej. bar, cocina) recibe sus platos en la pantalla de cocina y en su impresora.", stationName: "Nombre de la estación", addStation: "Añadir estación",
      types: { kitchen: "Cocina", bar: "Bar", other: "Otra" }, sectionsTitle: "Qué estación prepara cada sección", noStationSection: "Sin estación", save: "Guardar", saved: "Guardado.",
      browserPrint: "Las comandas siempre se pueden imprimir desde la pantalla de cocina, en cualquier impresora conectada al dispositivo.",
    },
    spaces: { title: "Espacios", intro: "Agrupa las mesas por zona, p. ej. terraza, piscina o room service. El equipo ve el espacio junto a la mesa.", add: "Añadir espacio", name: "Nombre del espacio", none: "Sin espacio", remove: "Eliminar", confirmRemove: "¿Eliminar este espacio? Las mesas se mantienen." },
    report: {
      title: "Informe de idiomas", intro: "En qué idiomas leen tu menú los clientes, y qué miran y piden.", period: "Últimos {n} días",
      opens: "Aperturas del menú", views: "Platos vistos", orders: "Platos pedidos", language: "Idioma", byDay: "Por día", byWeek: "Por semana", day: "Día", week: "Semana del",
      topDishes: "Platos más vistos y pedidos", dish: "Plato", empty: "Aún no hay datos en este periodo.", export: "Exportar CSV", privacy: "Datos anónimos: no guardamos ningún dato personal de los clientes.",
    },
    review: { label: "Enlace de reseñas de Google", hint: "Tras un pedido servido o al pedir la cuenta, se invita a los clientes (en su idioma) a dejar una reseña en Google. Pega el enlace de tu Perfil de Empresa en Google (“Pedir reseñas”).", invalid: "Pega un enlace que empiece por https://" },
  },
};

export function getOps2Content(menuLanguage: string | null | undefined): Ops2Dict {
  return TEXT[builderLocale(menuLanguage)];
}
