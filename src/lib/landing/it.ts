import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

export const it: LandingDict = {
  nav: { demo: "Demo", how: "Come funziona", service: "Servizio al tavolo", hotels: "Hotel", pricing: "Prezzi", faq: "FAQ", login: "Accedi" },
  cta: "Inizia gratis",
  hero: {
    eyebrow: "Per i ristoranti che accolgono il mondo",
    titlePlain: "Un menu.",
    titleHighlight: "Ogni lingua.",
    subtitle:
      "Carica il tuo menu in foto o PDF: in pochi minuti diventa un menu digitale in 22 lingue, con gli allergeni in regola. I clienti stranieri inquadrano un QR code e leggono tutto nella loro lingua, senza scaricare nessuna app.",
    cta2: "Prova la demo",
    trust: ["Piano gratuito, senza carta","14 giorni gratis sui piani a pagamento","Nessuna app per i clienti"],
    imageAlt: "Segnaposto MENUO con QR code sul tavolo di un ristorante nella campagna toscana",
  },
  demo: {
    title: "Guarda il menu con gli occhi di un turista",
    text: "Inquadra il QR code o tocca il pulsante: si apre il menu di una trattoria di esempio, proprio come lo vedrebbero i tuoi clienti.",
    bullets: ["Cambia lingua con un tocco", "Filtra i piatti senza glutine, senza crostacei o vegani"],
    namesBullet: "Guarda come i nomi dei piatti restano in italiano",
    button: "Apri il menu di esempio",
    scan: "Inquadra con il telefono",
  },
  benefits: {
    title: "Un menu che i clienti capiscono è un menu su cui spendono di più",
    items: [
      {
        title: "Scontrino medio più alto",
        description: "Chi capisce cosa sta ordinando osa di più: antipasti, piatti della casa, vino.",
      },
      {
        title: "Allergeni sempre in regola",
        description:
          "I 14 allergeni previsti dal Reg. UE 1169/2011 sono segnalati e tradotti in ogni lingua. Il cliente filtra da solo i piatti adatti a lui.",
      },
      {
        title: "Il personale lavora meglio",
        description:
          "Basta spiegare ogni piatto in un inglese improvvisato. Le comande sono più veloci e i tavoli girano prima.",
      },
      {
        title: "Meno errori, recensioni migliori",
        description: "Chi sa cosa ha ordinato non ha sorprese, e lo racconta su Google e TripAdvisor.",
      },
    ],
  },
  how: {
    title: "Dal menu di carta al menu in 22 lingue, in tre passaggi",
    steps: [
      { title: "Carica una foto o un PDF", description: "L'intelligenza artificiale riconosce sezioni, piatti e prezzi." },
      {
        title: "Controlla e pubblica",
        description:
          "Correggi ciò che vuoi, aggiungi le foto e scarica il QR code pronto da stampare per tavoli, vetrina o scontrini.",
      },
      { title: "Il cliente sceglie la lingua", description: "Inquadra il QR, sceglie una delle 22 lingue e legge il menu." },
    ],
    note: "Prezzi e piatti del giorno si aggiornano con una sola modifica, in tutte le lingue.",
  },
  names: {
    title: "Il nome dei tuoi piatti resta il tuo",
    imageAlt: "Un piatto di cacio e pepe su un tovagliolo blu",
    text: "La carbonara resta carbonara. MENUO mantiene il nome originale e traduce la descrizione, così il cliente straniero capisce cosa ordina senza perdere l'autenticità. Ogni traduzione si può modificare.",
    original: "Cacio e pepe",
    translations: [
      { lang: "EN", text: "Tonnarelli with Pecorino Romano and black pepper" },
      { lang: "DE", text: "Tonnarelli mit Pecorino Romano und schwarzem Pfeffer" },
      { lang: "FR", text: "Tonnarelli au pecorino romano et poivre noir" },
    ],
  },
  languagesSection: { title: "22 lingue, un solo menu", note: "E altre in arrivo." },
  social: { title: "Lo usano già ristoranti come il tuo" },
  service: {
    "eyebrow": "Per ristoranti con servizio al tavolo",
    "title": "Dal menu tradotto all'ordine al tavolo",
    "subtitle": "Con il piano Service, lo stesso QR code collega ogni tavolo allo staff e alla cucina. Il cliente ordina nella sua lingua; staff e cucina ricevono tutto nella vostra.",
    "badge": "Piano Service",
    "main": [
      {
        "title": "Il cliente ordina nella sua lingua",
        "text": "Sceglie piatti, quantità e note dal telefono. L'ordine arriva allo staff come «da confermare»: lo accetti, lo modifichi o lo rifiuti prima che vada in cucina.",
        "bullets": [
          "Note tradotte per la cucina, con l'originale accanto",
          "Piatti esauriti disattivati con un tocco",
          "Il conto si chiude sempre nella tua cassa: MENUO non incassa e non emette scontrini"
        ],
        "imageAlt": "Cliente straniero che ordina dal telefono al tavolo di un ristorante"
      },
      {
        "title": "Chiamare il cameriere e chiedere il conto",
        "text": "Un QR code per tavolo. Con un tocco, l'avviso arriva in pochi secondi sullo schermo dello staff, con il numero del tavolo e la lingua del cliente. Quando lo staff lo segna come «fatto», il cliente vede la conferma.",
        "bullets": [
          "Pulsanti nella lingua di ogni cliente",
          "Limiti per tavolo contro gli abusi"
        ],
        "imageAlt": "Cameriera che vede su un tablet la chiamata di un tavolo"
      },
      {
        "title": "Schermo cucina e comanda stampata",
        "text": "Gli ordini accettati compaiono in ordine di arrivo, con il tempo trascorso e un avviso sonoro, su un tablet o PC, senza installare nulla. La comanda esce dalla stampante termica già nella lingua della cucina.",
        "bullets": [
          "Stampanti Star (CloudPRNT) ed Epson (Server Direct Print), 58 e 80 mm",
          "1 stampante inclusa; oppure stampa dal browser",
          "Avviso sullo schermo se la stampante non funziona"
        ],
        "imageAlt": "Tablet con lo schermo cucina e una comanda che esce dalla stampante termica"
      }
    ],
    "more": [
      {
        "title": "Traduzioni che rispettano la tua cucina",
        "text": "Correggi qualsiasi traduzione: la tua versione non viene mai sostituita in automatico. Nel glossario scegli quali nomi non si traducono («bacalhau à Brás») o si traducono sempre allo stesso modo.",
        "imageAlt": "Titolare del ristorante che rivede le traduzioni del menu sul portatile"
      },
      {
        "title": "Report delle lingue",
        "text": "In quali lingue i clienti aprono il menu, per giorno e per settimana, e quali piatti guarda e ordina ogni lingua. Dati anonimi, esportabili in CSV.",
        "imageAlt": "Report con le lingue dei clienti su uno schermo"
      },
      {
        "title": "Più recensioni su Google",
        "text": "Dopo il servizio, o quando chiede il conto, il cliente viene invitato a recensire il ristorante su Google, nella sua lingua.",
        "imageAlt": "Cliente che lascia una recensione a 5 stelle dal telefono"
      }
    ],
    "note": "Incluso nei piani Service, Hospitality e Gruppi. Il conto si chiude sempre nel registratore telematico del ristorante."
  },
  hospitality: {
    "eyebrow": "Per hotel e grandi strutture",
    "title": "Ristorante, bar, piscina e room service in un unico sistema",
    "subtitle": "Il piano Hospitality fa tutto ciò che fa Service e organizza i diversi servizi di un hotel o di una grande struttura.",
    "badge": "Piano Hospitality",
    "items": [
      {
        "title": "Postazioni separate",
        "description": "Ogni sezione del menu va alla sua postazione: bevande al bar, piatti in cucina. Ogni postazione ha il suo schermo e la sua stampante."
      },
      {
        "title": "Più spazi",
        "description": "Tavoli organizzati per spazio: sala, terrazza, piscina o camere. Lo staff sa sempre da dove arriva ogni ordine."
      },
      {
        "title": "Stampanti illimitate",
        "description": "Una stampante per postazione, o quante ne servono, senza costi aggiuntivi."
      },
      {
        "title": "Menu illimitati",
        "description": "Colazione, pranzo, cena, bar e room service, tutti in 22 lingue."
      }
    ],
    "imageAlt": "Ospite dell'hotel che consulta il menu a bordo piscina",
    "stationsAlt": "Colazione servita in camera d'albergo, con il QR code del menu sul comodino"
  },
  pricing: {
    ...PRICING_SHARED.it,
    title: "Scegli il piano adatto al tuo ristorante",
    subtitle:
      "Inizia gratis, senza carta: traduci, aggiungi foto con IA e allergeni, e pubblica nella lingua del tuo menu. I piani a pagamento pubblicano in tutte le 22 lingue; la prova gratuita di 14 giorni richiede la carta.",
    planDesc: {
      essential: "Ad es. pranzo, cena e carta dei vini",
      service: "Ristoranti con servizio al tavolo",
      "hospitality-v2": "Hotel: ristorante, bar, colazione e room service",
      groups: "Per gruppi con 3 o più sedi",
    },
    anchor: "Meno di due caffè a settimana",
    fiscal: "Prezzi IVA esclusa · Fattura intestata alla tua Partita IVA",
    noCommitment: "Nessun vincolo: disdici quando vuoi",
    securePayment: "Pagamento sicuro con Stripe",
    noChargeTrial: "Nessun addebito per 14 giorni",
  },
  faq: {
    title: "Domande frequenti",
    items: [
      {
        q: "Serve la carta di credito?",
        a: "Non per il piano Gratuito: puoi caricare, tradurre, aggiungere foto con IA e pubblicare il menu nella lingua originale senza carta. Per pubblicare in tutte le 22 lingue, inizia la prova gratuita di 14 giorni di un piano a pagamento: richiede la carta e non addebitiamo nulla fino alla fine. Se disdici prima, non paghi niente.",
      },
      {
        q: "Ricevo la fattura?",
        a: "Sì. Inserisci la Partita IVA al momento dell'abbonamento e ricevi ogni mese (o ogni anno) la fattura intestata alla tua attività, in regime di inversione contabile (reverse charge).",
      },
      {
        q: "Le traduzioni sono corrette? Posso modificarle?",
        a: "Le traduzioni sono automatiche e puoi correggere ogni testo, in ogni lingua. Le traduzioni modificate a mano non vengono mai sostituite; se l'originale cambia, te lo segnaliamo per una revisione. Con il piano Service hai anche un glossario per i nomi che non vanno tradotti.",
      },
      {
        q: "I miei clienti devono scaricare un'app?",
        a: "No. Inquadrano il QR code con la fotocamera e il menu si apre nel browser.",
      },
      {
        q: "Come funzionano gli allergeni?",
        a: "Indichi i 14 allergeni UE per ogni piatto e MENUO li mostra tradotti in ogni lingua. Il cliente può filtrare i piatti adatti a lui. La responsabilità delle informazioni resta del ristorante.",
      },
      {
        q: "Se cambio un prezzo devo ristampare il QR?",
        a: "No. Il QR code resta sempre lo stesso e le modifiche vanno online in tutte le lingue.",
      },
      { q: "Cosa conta come “menu”?", a: "Ogni carta separata: ad esempio pranzo, cena, carta dei vini o menù dei dolci." },
      {
        q: "Posso disdire quando voglio?",
        a: "Sì, nessun vincolo. Disdici dal tuo account in qualsiasi momento e il piano resta attivo fino alla fine del periodo pagato.",
      },
      { q: "I clienti possono ordinare dal menu?", a: "Sì, nei piani Service, Hospitality e Gruppi. Il cliente scansiona il QR del tavolo, ordina nella sua lingua e lo staff conferma prima che l'ordine vada in cucina. Nessun pagamento nell'app: il conto si chiude nella tua cassa, come sempre." },
      { q: "Serve una stampante speciale?", a: "No. La comanda si può stampare dallo schermo cucina con qualsiasi stampante collegata al dispositivo. Per la stampa automatica funziona con stampanti termiche Star (CloudPRNT) ed Epson (Server Direct Print), da 58 o 80 mm." },
      { q: "MENUO emette scontrini o fatture ai clienti?", a: "No. MENUO non emette scontrini né fatture; la comanda stampata riporta «Documento non fiscale». Il conto si chiude sempre nel registratore telematico del ristorante." },
      { q: "Funziona per un hotel con bar, piscina e room service?", a: "Sì, con il piano Hospitality: ogni sezione del menu va alla sua postazione (bar, cucina), i tavoli si organizzano per spazio e puoi avere tutte le stampanti che servono." },
      { q: "Ho più ristoranti. Posso gestirli tutti da un unico posto?", a: "Sì, con il piano Gruppi. Hai un menu master e lo copi in tutti i locali; quando lo modifichi, le copie vengono aggiornate con piatti, foto, allergeni e traduzioni. Ogni locale mantiene il proprio QR code, i propri prezzi se vuoi, e può nascondere i piatti che non serve. Puoi anche cambiare i prezzi o segnare un piatto come esaurito in tutti i locali in un colpo, e seguirli tutti in un unico pannello." },
    ],
  },
  final: {
    title: "Dai a ogni cliente il tuo menu, nella sua lingua",
    human: "Preferisci parlarne con una persona? Ti rispondiamo su WhatsApp.",
    humanEmail: "Preferisci parlarne con una persona? Scrivici:",
    whatsapp: "Scrivici su WhatsApp",
  },
  footer: { tagline: "Un menu. Ogni lingua.", cookies: "Cookie" },
  chat: { cta: "Parla con noi ora", label: "Chat dal vivo" },
};
