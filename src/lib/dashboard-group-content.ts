import { BuilderLocale, builderLocale } from "@/lib/builder-content";

/** Dashboard strings for central management (Groups plan). Same locale rule
 * as dashboard-content.ts. Plain strings only. */
export type GroupDict = {
  nav: string;
  title: string;
  intro: string;
  lockBody: string;
  oneLocation: string;
  addLocation: string;
  overview: {
    title: string;
    /** "{n}" */ period: string;
    location: string;
    menus: string;
    opens: string;
    orders: string;
    calls: string;
    open: string;
    total: string;
    byLanguage: string;
    noData: string;
  };
  master: {
    title: string;
    intro: string;
    keeps: string;
    empty: string;
    /** "{location}" */ from: string;
    copies: string;
    noCopies: string;
    /** "{time}" */ synced: string;
    syncTo: string;
    sync: string;
    syncing: string;
    /** "{n}" */ done: string;
    /** "{names}" */ skipped: string;
    prices: string;
    error: string;
  };
  prices: {
    title: string;
    intro: string;
    back: string;
    menu: string;
    dish: string;
    masterCol: string;
    local: string;
    follows: string;
    reset: string;
    hidden: string;
    hide: string;
    show: string;
    options: string;
    soldOutAll: string;
    availableAll: string;
    soldOut: string;
    save: string;
    saving: string;
    saved: string;
    unsaved: string;
    adjustTitle: string;
    adjustHelp: string;
    percent: string;
    apply: string;
    /** "{n}" */ applied: string;
    selectLocations: string;
    error: string;
    noCopies: string;
  };
  copyBanner: {
    /** "{menu}", "{location}" */ text: string;
    link: string;
  };
};

const TEXT: Record<BuilderLocale, GroupDict> = {
  en: {
    nav: "Group",
    title: "Group",
    intro: "Manage every location from one place: one master menu copied to all of them, prices and sold-out dishes in bulk, and a single view of the day.",
    lockBody: "Master menu for every location, prices in bulk, sold out everywhere at once and a panel with all your locations.",
    oneLocation: "You have a single location. Add another one to use central management.",
    addLocation: "Add a location",
    overview: {
      title: "All locations", period: "Last {n} days", location: "Location", menus: "Published menus", opens: "Menu opens",
      orders: "Orders in progress", calls: "Open calls", open: "Open", total: "Total", byLanguage: "Menu opens by language (all locations)", noData: "No visits yet.",
    },
    master: {
      title: "Master menus",
      intro: "Choose a menu and copy it to the other locations. When you change the master, sync again and the copies are updated: dishes, descriptions, photos, allergens and every translation.",
      keeps: "Each location keeps its own QR code, publication, kitchen stations, sold-out dishes, hidden dishes and the prices set only for it.",
      empty: "No menus yet.", from: "Master at {location}", copies: "Copies", noCopies: "Not copied to any location yet.",
      synced: "updated {time}", syncTo: "Copy or update in:", sync: "Sync now", syncing: "Syncing…", done: "{n} location(s) updated.",
      skipped: "Not copied (menu limit of the plan reached): {names}", prices: "Prices and availability", error: "Couldn't sync. Please try again.",
    },
    prices: {
      title: "Prices and availability", intro: "Every location side by side. A price changed on the master is followed by every location that has no price of its own; a price changed on one location stays only there.",
      back: "Back to the group", menu: "Menu", dish: "Dish", masterCol: "master", local: "own price", follows: "follows the master", reset: "Use the master's price",
      hidden: "hidden here", hide: "Hide at this location", show: "Show at this location", options: "options: edit in the menu",
      soldOutAll: "Sold out everywhere", availableAll: "Available everywhere", soldOut: "sold out",
      save: "Save prices", saving: "Saving…", saved: "Saved.", unsaved: "Unsaved changes",
      adjustTitle: "Adjust by percentage", adjustHelp: "Raises or lowers every price of this menu in the chosen locations, rounded to 10 cents. Use a negative number to lower.",
      percent: "%", apply: "Apply", applied: "{n} dishes updated.", selectLocations: "Choose at least one location.", error: "Couldn't save. Please try again.",
      noCopies: "This menu isn't copied to any other location yet. Copy it on the group page first.",
    },
    copyBanner: {
      text: "This menu is a copy of “{menu}” ({location}). Changes to dishes and texts made here are replaced at the next sync; prices set on the group page are kept.",
      link: "Open the group page",
    },
  },
  pt: {
    nav: "Grupo",
    title: "Grupo",
    intro: "Gira todos os locais num só lugar: um menu mestre copiado para todos, preços e esgotados em massa e uma visão única do dia.",
    lockBody: "Menu mestre para todos os locais, preços em massa, esgotado em todos de uma vez e um painel com todos os seus locais.",
    oneLocation: "Tem um único local. Adicione outro para usar a gestão central.",
    addLocation: "Adicionar local",
    overview: {
      title: "Todos os locais", period: "Últimos {n} dias", location: "Local", menus: "Menus publicados", opens: "Aberturas do menu",
      orders: "Pedidos em curso", calls: "Chamadas abertas", open: "Abrir", total: "Total", byLanguage: "Aberturas do menu por idioma (todos os locais)", noData: "Ainda sem visitas.",
    },
    master: {
      title: "Menus mestre",
      intro: "Escolha um menu e copie-o para os outros locais. Quando mudar o mestre, sincronize de novo e as cópias são atualizadas: pratos, descrições, fotos, alergénios e todas as traduções.",
      keeps: "Cada local mantém o seu QR code, a publicação, as estações de preparo, os pratos esgotados, os pratos ocultos e os preços definidos só para ele.",
      empty: "Ainda não há menus.", from: "Mestre em {location}", copies: "Cópias", noCopies: "Ainda não foi copiado para nenhum local.",
      synced: "atualizado {time}", syncTo: "Copiar ou atualizar em:", sync: "Sincronizar agora", syncing: "A sincronizar…", done: "{n} local(is) atualizado(s).",
      skipped: "Não copiado (limite de menus do plano): {names}", prices: "Preços e disponibilidade", error: "Não foi possível sincronizar. Tente de novo.",
    },
    prices: {
      title: "Preços e disponibilidade", intro: "Todos os locais lado a lado. Um preço mudado no mestre é seguido por todos os locais sem preço próprio; um preço mudado num local fica só nesse local.",
      back: "Voltar ao grupo", menu: "Menu", dish: "Prato", masterCol: "mestre", local: "preço próprio", follows: "segue o mestre", reset: "Usar o preço do mestre",
      hidden: "oculto aqui", hide: "Ocultar neste local", show: "Mostrar neste local", options: "opções: editar no menu",
      soldOutAll: "Esgotado em todos", availableAll: "Disponível em todos", soldOut: "esgotado",
      save: "Guardar preços", saving: "A guardar…", saved: "Guardado.", unsaved: "Alterações por guardar",
      adjustTitle: "Ajustar por percentagem", adjustHelp: "Sobe ou desce todos os preços deste menu nos locais escolhidos, arredondados a 10 cêntimos. Use um número negativo para descer.",
      percent: "%", apply: "Aplicar", applied: "{n} pratos atualizados.", selectLocations: "Escolha pelo menos um local.", error: "Não foi possível guardar. Tente de novo.",
      noCopies: "Este menu ainda não foi copiado para outro local. Copie-o primeiro na página do grupo.",
    },
    copyBanner: {
      text: "Este menu é uma cópia de “{menu}” ({location}). As mudanças em pratos e textos feitas aqui são substituídas na próxima sincronização; os preços definidos na página do grupo são mantidos.",
      link: "Abrir a página do grupo",
    },
  },
  br: {
    nav: "Grupo",
    title: "Grupo",
    intro: "Gerencie todos os locais em um só lugar: um menu mestre copiado para todos, preços e esgotados em massa e uma visão única do dia.",
    lockBody: "Menu mestre para todos os locais, preços em massa, esgotado em todos de uma vez e um painel com todos os seus locais.",
    oneLocation: "Você tem um único local. Adicione outro para usar a gestão central.",
    addLocation: "Adicionar local",
    overview: {
      title: "Todos os locais", period: "Últimos {n} dias", location: "Local", menus: "Menus publicados", opens: "Aberturas do menu",
      orders: "Pedidos em andamento", calls: "Chamadas abertas", open: "Abrir", total: "Total", byLanguage: "Aberturas do menu por idioma (todos os locais)", noData: "Ainda sem visitas.",
    },
    master: {
      title: "Menus mestre",
      intro: "Escolha um menu e copie-o para os outros locais. Quando mudar o mestre, sincronize de novo e as cópias são atualizadas: pratos, descrições, fotos e todas as traduções.",
      keeps: "Cada local mantém seu QR code, a publicação, as estações de preparo, os pratos esgotados, os pratos ocultos e os preços definidos só para ele.",
      empty: "Ainda não há menus.", from: "Mestre em {location}", copies: "Cópias", noCopies: "Ainda não foi copiado para nenhum local.",
      synced: "atualizado {time}", syncTo: "Copiar ou atualizar em:", sync: "Sincronizar agora", syncing: "Sincronizando…", done: "{n} local(is) atualizado(s).",
      skipped: "Não copiado (limite de menus do plano): {names}", prices: "Preços e disponibilidade", error: "Não foi possível sincronizar. Tente de novo.",
    },
    prices: {
      title: "Preços e disponibilidade", intro: "Todos os locais lado a lado. Um preço mudado no mestre é seguido por todos os locais sem preço próprio; um preço mudado em um local fica só nesse local.",
      back: "Voltar ao grupo", menu: "Menu", dish: "Prato", masterCol: "mestre", local: "preço próprio", follows: "segue o mestre", reset: "Usar o preço do mestre",
      hidden: "oculto aqui", hide: "Ocultar neste local", show: "Mostrar neste local", options: "opções: editar no menu",
      soldOutAll: "Esgotado em todos", availableAll: "Disponível em todos", soldOut: "esgotado",
      save: "Salvar preços", saving: "Salvando…", saved: "Salvo.", unsaved: "Alterações não salvas",
      adjustTitle: "Ajustar por porcentagem", adjustHelp: "Aumenta ou diminui todos os preços deste menu nos locais escolhidos, arredondados para 10 centavos. Use um número negativo para diminuir.",
      percent: "%", apply: "Aplicar", applied: "{n} pratos atualizados.", selectLocations: "Escolha pelo menos um local.", error: "Não foi possível salvar. Tente de novo.",
      noCopies: "Este menu ainda não foi copiado para outro local. Copie-o primeiro na página do grupo.",
    },
    copyBanner: {
      text: "Este menu é uma cópia de “{menu}” ({location}). As mudanças em pratos e textos feitas aqui são substituídas na próxima sincronização; os preços definidos na página do grupo são mantidos.",
      link: "Abrir a página do grupo",
    },
  },
  it: {
    nav: "Gruppo",
    title: "Gruppo",
    intro: "Gestisci tutti i locali da un unico posto: un menu master copiato in tutti, prezzi ed esauriti in blocco e una vista unica della giornata.",
    lockBody: "Menu master per tutti i locali, prezzi in blocco, esaurito ovunque in un colpo e un pannello con tutti i tuoi locali.",
    oneLocation: "Hai un solo locale. Aggiungine un altro per usare la gestione centralizzata.",
    addLocation: "Aggiungi un locale",
    overview: {
      title: "Tutti i locali", period: "Ultimi {n} giorni", location: "Locale", menus: "Menu pubblicati", opens: "Aperture del menu",
      orders: "Ordini in corso", calls: "Chiamate aperte", open: "Apri", total: "Totale", byLanguage: "Aperture del menu per lingua (tutti i locali)", noData: "Ancora nessuna visita.",
    },
    master: {
      title: "Menu master",
      intro: "Scegli un menu e copialo negli altri locali. Quando modifichi il master, sincronizza di nuovo e le copie vengono aggiornate: piatti, descrizioni, foto, allergeni e tutte le traduzioni.",
      keeps: "Ogni locale mantiene il proprio QR code, la pubblicazione, le postazioni di preparazione, i piatti esauriti, i piatti nascosti e i prezzi definiti solo per lui.",
      empty: "Ancora nessun menu.", from: "Master in {location}", copies: "Copie", noCopies: "Non ancora copiato in nessun locale.",
      synced: "aggiornato {time}", syncTo: "Copia o aggiorna in:", sync: "Sincronizza ora", syncing: "Sincronizzazione…", done: "{n} locale/i aggiornato/i.",
      skipped: "Non copiato (limite di menu del piano): {names}", prices: "Prezzi e disponibilità", error: "Impossibile sincronizzare. Riprova.",
    },
    prices: {
      title: "Prezzi e disponibilità", intro: "Tutti i locali affiancati. Un prezzo cambiato sul master viene seguito da tutti i locali senza prezzo proprio; un prezzo cambiato in un locale resta solo lì.",
      back: "Torna al gruppo", menu: "Menu", dish: "Piatto", masterCol: "master", local: "prezzo proprio", follows: "segue il master", reset: "Usa il prezzo del master",
      hidden: "nascosto qui", hide: "Nascondi in questo locale", show: "Mostra in questo locale", options: "opzioni: modifica nel menu",
      soldOutAll: "Esaurito ovunque", availableAll: "Disponibile ovunque", soldOut: "esaurito",
      save: "Salva prezzi", saving: "Salvataggio…", saved: "Salvato.", unsaved: "Modifiche non salvate",
      adjustTitle: "Regola in percentuale", adjustHelp: "Alza o abbassa tutti i prezzi di questo menu nei locali scelti, arrotondati a 10 centesimi. Usa un numero negativo per abbassare.",
      percent: "%", apply: "Applica", applied: "{n} piatti aggiornati.", selectLocations: "Scegli almeno un locale.", error: "Impossibile salvare. Riprova.",
      noCopies: "Questo menu non è ancora copiato in un altro locale. Copialo prima nella pagina del gruppo.",
    },
    copyBanner: {
      text: "Questo menu è una copia di “{menu}” ({location}). Le modifiche a piatti e testi fatte qui vengono sostituite alla prossima sincronizzazione; i prezzi definiti nella pagina del gruppo restano.",
      link: "Apri la pagina del gruppo",
    },
  },
  es: {
    nav: "Grupo",
    title: "Grupo",
    intro: "Gestiona todos los locales desde un solo lugar: un menú maestro copiado a todos, precios y agotados en bloque y una vista única del día.",
    lockBody: "Menú maestro para todos los locales, precios en bloque, agotado en todos a la vez y un panel con todos tus locales.",
    oneLocation: "Tienes un solo local. Añade otro para usar la gestión central.",
    addLocation: "Añadir local",
    overview: {
      title: "Todos los locales", period: "Últimos {n} días", location: "Local", menus: "Menús publicados", opens: "Aperturas del menú",
      orders: "Pedidos en curso", calls: "Llamadas abiertas", open: "Abrir", total: "Total", byLanguage: "Aperturas del menú por idioma (todos los locales)", noData: "Aún sin visitas.",
    },
    master: {
      title: "Menús maestros",
      intro: "Elige un menú y cópialo a los otros locales. Cuando cambies el maestro, sincroniza de nuevo y las copias se actualizan: platos, descripciones, fotos, alérgenos y todas las traducciones.",
      keeps: "Cada local mantiene su código QR, la publicación, las estaciones de preparación, los platos agotados, los platos ocultos y los precios definidos solo para él.",
      empty: "Aún no hay menús.", from: "Maestro en {location}", copies: "Copias", noCopies: "Aún no se ha copiado a ningún local.",
      synced: "actualizado {time}", syncTo: "Copiar o actualizar en:", sync: "Sincronizar ahora", syncing: "Sincronizando…", done: "{n} local(es) actualizado(s).",
      skipped: "No copiado (límite de menús del plan): {names}", prices: "Precios y disponibilidad", error: "No se pudo sincronizar. Inténtalo de nuevo.",
    },
    prices: {
      title: "Precios y disponibilidad", intro: "Todos los locales lado a lado. Un precio cambiado en el maestro lo siguen todos los locales sin precio propio; un precio cambiado en un local se queda solo en ese local.",
      back: "Volver al grupo", menu: "Menú", dish: "Plato", masterCol: "maestro", local: "precio propio", follows: "sigue al maestro", reset: "Usar el precio del maestro",
      hidden: "oculto aquí", hide: "Ocultar en este local", show: "Mostrar en este local", options: "opciones: editar en el menú",
      soldOutAll: "Agotado en todos", availableAll: "Disponible en todos", soldOut: "agotado",
      save: "Guardar precios", saving: "Guardando…", saved: "Guardado.", unsaved: "Cambios sin guardar",
      adjustTitle: "Ajustar por porcentaje", adjustHelp: "Sube o baja todos los precios de este menú en los locales elegidos, redondeados a 10 céntimos. Usa un número negativo para bajar.",
      percent: "%", apply: "Aplicar", applied: "{n} platos actualizados.", selectLocations: "Elige al menos un local.", error: "No se pudo guardar. Inténtalo de nuevo.",
      noCopies: "Este menú aún no se ha copiado a otro local. Cópialo primero en la página del grupo.",
    },
    copyBanner: {
      text: "Este menú es una copia de “{menu}” ({location}). Los cambios en platos y textos hechos aquí se sustituyen en la próxima sincronización; los precios definidos en la página del grupo se mantienen.",
      link: "Abrir la página del grupo",
    },
  },
};

export function getGroupContent(menuLanguage: string | null | undefined): GroupDict {
  return TEXT[builderLocale(menuLanguage)];
}
