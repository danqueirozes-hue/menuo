import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

export const de: LandingDict = {
  nav: { demo: "Demo", how: "So funktioniert's", service: "Service am Tisch", hotels: "Hotels", pricing: "Preise", faq: "FAQ", login: "Anmelden" },
  cta: "Kostenlos starten",
  hero: {
    eyebrow: "Für Restaurants, die Gäste aus aller Welt empfangen",
    titlePlain: "Eine Speisekarte.",
    titleHighlight: "Jede Sprache.",
    subtitle:
      "Laden Sie ein Foto oder PDF Ihrer Speisekarte hoch: In wenigen Minuten wird daraus eine digitale Karte in 22 Sprachen, mit korrekt ausgewiesenen Allergenen. Internationale Gäste scannen einen QR-Code und lesen alles in ihrer Sprache – ganz ohne App.",
    cta2: "Live-Demo ansehen",
    trust: ["Gratis-Tarif, ohne Karte","14 Tage gratis in den Bezahltarifen","Keine App für Gäste"],
    imageAlt: "MENUO-Tischaufsteller mit QR-Code auf einem Restauranttisch in der toskanischen Landschaft",
  },
  demo: {
    title: "Ihre Karte mit den Augen eines Touristen",
    text: "Scannen Sie den QR-Code oder tippen Sie auf den Button: Die Karte einer Beispiel-Trattoria öffnet sich – genau so, wie Ihre Gäste sie sehen würden.",
    bullets: ["Sprache mit einem Tipp wechseln", "Glutenfreie, krebstierfreie oder vegane Gerichte filtern"],
    namesBullet: "Sehen, wie die Gerichtsnamen in der Originalsprache bleiben",
    button: "Beispielkarte öffnen",
    scan: "Mit dem Handy scannen",
  },
  benefits: {
    title: "Eine Karte, die Gäste verstehen, ist eine Karte, bei der sie mehr bestellen",
    items: [
      {
        title: "Höherer Durchschnittsbon",
        description: "Wer versteht, was er bestellt, traut sich mehr: Vorspeisen, Spezialitäten des Hauses, Wein.",
      },
      {
        title: "Allergene immer korrekt",
        description:
          "Alle 14 nach EU-Verordnung 1169/2011 kennzeichnungspflichtigen Allergene sind markiert und in jede Sprache übersetzt. Gäste filtern selbst die passenden Gerichte.",
      },
      {
        title: "Ihr Team arbeitet entspannter",
        description:
          "Schluss damit, jedes Gericht in improvisiertem Englisch zu erklären. Bestellungen gehen schneller und Tische werden früher wieder frei.",
      },
      {
        title: "Weniger Missverständnisse, bessere Bewertungen",
        description:
          "Wer weiß, was er bestellt hat, erlebt keine Überraschungen – und schreibt das bei Google und TripAdvisor.",
      },
    ],
  },
  how: {
    title: "Von der Papierkarte zur Karte in 22 Sprachen – in drei Schritten",
    steps: [
      { title: "Foto oder PDF hochladen", description: "Künstliche Intelligenz erkennt Rubriken, Gerichte und Preise." },
      {
        title: "Prüfen und veröffentlichen",
        description:
          "Ändern Sie, was Sie möchten, fügen Sie Fotos hinzu und laden Sie den druckfertigen QR-Code für Tische, Schaufenster oder Kassenbons herunter.",
      },
      {
        title: "Gäste wählen ihre Sprache",
        description: "Sie scannen den QR-Code, wählen eine von 22 Sprachen und lesen die Karte.",
      },
    ],
    note: "Preise und Tagesgerichte aktualisieren Sie mit einer einzigen Änderung – in allen Sprachen.",
  },
  names: {
    title: "Ihre Gerichte behalten ihren Namen",
    imageAlt: "Ein Teller Cacio e pepe auf einer blauen Serviette",
    text: "Carbonara bleibt Carbonara. MENUO behält den Originalnamen und übersetzt die Beschreibung – so verstehen internationale Gäste, was sie bestellen, ohne dass die Authentizität verloren geht. Jede Übersetzung lässt sich bearbeiten.",
    original: "Cacio e pepe",
    translations: [
      { lang: "EN", text: "Tonnarelli with Pecorino Romano and black pepper" },
      { lang: "FR", text: "Tonnarelli au pecorino romano et poivre noir" },
      { lang: "ES", text: "Tonnarelli con pecorino romano y pimienta negra" },
    ],
  },
  languagesSection: { title: "22 Sprachen, eine Karte", note: "Weitere folgen." },
  social: { title: "Restaurants wie Ihres nutzen MENUO bereits" },
  service: {
    "eyebrow": "Für Restaurants mit Tischservice",
    "title": "Von der übersetzten Karte zur Bestellung am Tisch",
    "subtitle": "Im Service-Tarif verbindet derselbe QR-Code jeden Tisch mit Ihrem Team und Ihrer Küche. Gäste bestellen in ihrer Sprache, Team und Küche bekommen alles in Ihrer.",
    "badge": "Service-Tarif",
    "main": [
      {
        "title": "Gäste bestellen in ihrer Sprache",
        "text": "Sie wählen Gerichte, Mengen und Anmerkungen am Handy. Die Bestellung kommt beim Team als „zu bestätigen“ an: Sie nehmen sie an, ändern oder lehnen sie ab, bevor sie in die Küche geht.",
        "bullets": [
          "Anmerkungen für die Küche übersetzt, mit dem Original daneben",
          "Ausverkaufte Gerichte mit einem Tipp abschalten",
          "Die Rechnung läuft weiter über Ihre Kasse: MENUO kassiert nicht und stellt keine Belege aus"
        ],
        "imageAlt": "Ausländischer Gast bestellt am Handy an einem Restauranttisch"
      },
      {
        "title": "Bedienung rufen und um die Rechnung bitten",
        "text": "Ein QR-Code pro Tisch. Mit einem Tipp erscheint der Ruf in Sekunden auf dem Bildschirm des Teams, mit Tischnummer und Sprache des Gastes. Markiert das Team ihn als „erledigt“, sieht der Gast die Bestätigung.",
        "bullets": [
          "Tasten in der Sprache jedes Gastes",
          "Limits pro Tisch gegen Missbrauch"
        ],
        "imageAlt": "Kellnerin sieht auf dem Tablet den Ruf eines Tisches"
      },
      {
        "title": "Küchenbildschirm und gedruckter Bon",
        "text": "Angenommene Bestellungen erscheinen in der Reihenfolge des Eingangs, mit Wartezeit und Signalton, auf jedem Tablet oder PC, ohne Installation. Der Bon kommt aus dem Thermodrucker, bereits in der Sprache der Küche.",
        "bullets": [
          "Drucker von Star (CloudPRNT) und Epson (Server Direct Print), 58 und 80 mm",
          "1 Drucker inklusive; oder aus dem Browser drucken",
          "Hinweis auf dem Bildschirm, wenn der Drucker ausfällt"
        ],
        "imageAlt": "Tablet mit Küchenbildschirm und ein Bon aus dem Thermodrucker"
      }
    ],
    "more": [
      {
        "title": "Übersetzungen, die Ihr Haus respektieren",
        "text": "Korrigieren Sie jede Übersetzung: Ihre Fassung wird nie automatisch ersetzt. Im Glossar legen Sie fest, welche Namen nie übersetzt („bacalhau à Brás“) oder immer gleich übersetzt werden.",
        "imageAlt": "Restaurantinhaber prüft die Übersetzungen der Karte am Laptop"
      },
      {
        "title": "Sprachbericht",
        "text": "In welchen Sprachen Gäste Ihre Karte öffnen, pro Tag und pro Woche, und welche Gerichte jede Sprache ansieht und bestellt. Anonyme Daten, als CSV exportierbar.",
        "imageAlt": "Bericht mit den Sprachen der Gäste auf einem Bildschirm"
      },
      {
        "title": "Mehr Google-Bewertungen",
        "text": "Nach dem Servieren oder bei der Bitte um die Rechnung werden Gäste in ihrer Sprache eingeladen, Sie bei Google zu bewerten.",
        "imageAlt": "Gast gibt am Handy eine 5-Sterne-Bewertung ab"
      }
    ],
    "note": "In den Tarifen Service, Hospitality und Gruppen enthalten. Die Rechnung läuft weiter über die zertifizierte Kasse des Restaurants."
  },
  hospitality: {
    "eyebrow": "Für Hotels und große Betriebe",
    "title": "Restaurant, Bar, Pool und Zimmerservice in einem System",
    "subtitle": "Der Hospitality-Tarif kann alles, was Service kann, und organisiert die verschiedenen Bereiche eines Hotels oder großen Betriebs.",
    "badge": "Hospitality-Tarif",
    "items": [
      {
        "title": "Getrennte Stationen",
        "description": "Jeder Kartenbereich geht an seine Station: Getränke an die Bar, Gerichte in die Küche. Jede Station hat ihren eigenen Bildschirm und Drucker."
      },
      {
        "title": "Mehrere Bereiche",
        "description": "Tische nach Bereich geordnet: Restaurant, Terrasse, Pool oder Zimmer. Das Team weiß immer, woher eine Bestellung kommt."
      },
      {
        "title": "Unbegrenzte Drucker",
        "description": "Ein Drucker pro Station oder so viele Sie brauchen, ohne Aufpreis."
      },
      {
        "title": "Unbegrenzte Karten",
        "description": "Frühstück, Mittag, Abend, Bar und Zimmerservice, alle in 22 Sprachen."
      }
    ],
    "imageAlt": "Hotelgast liest die Karte am Pool",
    "stationsAlt": "Frühstück im Hotelzimmer, mit dem QR-Code der Speisekarte auf dem Nachttisch"
  },
  pricing: {
    ...PRICING_SHARED.de,
    title: "Wählen Sie den passenden Tarif für Ihr Restaurant",
    subtitle:
      "Starten Sie kostenlos, ohne Karte: übersetzen, KI-Fotos und Allergene hinzufügen und in der Sprache Ihrer Speisekarte veröffentlichen. Bezahlte Tarife veröffentlichen in allen 22 Sprachen; für den 14-tägigen kostenlosen Test ist eine Karte nötig.",
    planDesc: {
      essential: "Z. B. Mittag, Abend und Weinkarte",
      service: "Restaurants mit Tischservice",
      "hospitality-v2": "Hotels: Restaurant, Bar, Frühstück und Room Service",
      groups: "Für Gruppen mit 3 oder mehr Standorten",
    },
    anchor: "Weniger als ein Kaffee pro Woche",
    fiscal: "Preise zzgl. MwSt. · Rechnung auf Ihre Firma (USt-IdNr.)",
    noCommitment: "Keine Mindestlaufzeit: jederzeit kündbar",
    securePayment: "Sichere Zahlung über Stripe",
    noChargeTrial: "14 Tage keine Abbuchung",
  },
  faq: {
    title: "Häufige Fragen",
    items: [
      {
        q: "Brauche ich eine Kreditkarte?",
        a: "Nicht für den kostenlosen Tarif: Hochladen, Übersetzen, KI-Fotos und das Veröffentlichen in der Originalsprache gehen ohne Karte. Um in allen 22 Sprachen zu veröffentlichen, starten Sie den 14-tägigen kostenlosen Test eines bezahlten Tarifs: Dafür ist eine Karte nötig, abgebucht wird erst nach dem Test. Wenn Sie vorher kündigen, zahlen Sie nichts.",
      },
      {
        q: "Bekomme ich eine Rechnung?",
        a: "Ja. Geben Sie beim Abschluss die USt-IdNr. Ihres Unternehmens an und Sie erhalten jeden Monat (oder jedes Jahr) eine Rechnung auf Ihre Firma.",
      },
      {
        q: "Sind die Übersetzungen korrekt? Kann ich sie bearbeiten?",
        a: "Die Übersetzungen entstehen automatisch, und Sie können jeden Text in jeder Sprache korrigieren. Von Hand bearbeitete Übersetzungen werden nie ersetzt; ändert sich das Original, weisen wir Sie zur Prüfung darauf hin. Im Service-Tarif gibt es zusätzlich ein Glossar für Namen, die nicht übersetzt werden sollen.",
      },
      {
        q: "Müssen meine Gäste eine App herunterladen?",
        a: "Nein. Sie scannen den QR-Code mit der Kamera, und die Karte öffnet sich im Browser.",
      },
      {
        q: "Wie funktionieren die Allergene?",
        a: "Sie markieren die 14 EU-Allergene für jedes Gericht, und MENUO zeigt sie in jeder Sprache übersetzt an. Gäste können die passenden Gerichte filtern. Die Verantwortung für die Angaben bleibt beim Restaurant.",
      },
      {
        q: "Muss ich den QR-Code neu drucken, wenn ich einen Preis ändere?",
        a: "Nein. Der QR-Code bleibt immer derselbe, und Ihre Änderungen sind in allen Sprachen online.",
      },
      { q: "Was zählt als „Karte“?", a: "Jede eigene Karte: zum Beispiel Mittag, Abend, Weinkarte oder Desserts." },
      {
        q: "Kann ich jederzeit kündigen?",
        a: "Ja, ohne Mindestlaufzeit. Kündigen Sie jederzeit in Ihrem Konto; Ihr Tarif bleibt bis zum Ende des bezahlten Zeitraums aktiv.",
      },
      { q: "Können Gäste über die Karte bestellen?", a: "Ja, in den Tarifen Service, Hospitality und Gruppen. Der Gast scannt den QR-Code des Tisches, bestellt in seiner Sprache, und Ihr Team bestätigt, bevor die Bestellung in die Küche geht. Keine Zahlung in der App: Die Rechnung läuft wie immer über Ihre Kasse." },
      { q: "Brauche ich einen speziellen Drucker?", a: "Nein. Bons lassen sich vom Küchenbildschirm aus auf jedem mit dem Gerät verbundenen Drucker drucken. Für den automatischen Druck funktionieren Thermodrucker von Star (CloudPRNT) und Epson (Server Direct Print), 58 oder 80 mm." },
      { q: "Stellt MENUO Rechnungen an Gäste aus?", a: "Nein. MENUO stellt keine Rechnungen oder Kassenbelege aus; auf dem Bon steht „Kein steuerlicher Beleg“. Die Rechnung läuft weiter über die zertifizierte Kasse des Restaurants." },
      { q: "Funktioniert das für ein Hotel mit Bar, Pool und Zimmerservice?", a: "Ja, mit dem Hospitality-Tarif: Jeder Kartenbereich geht an seine Station (Bar, Küche), Tische werden nach Bereichen geordnet, und Sie können so viele Drucker nutzen, wie Sie brauchen." },
      { q: "Ich habe mehrere Restaurants. Kann ich alle an einem Ort verwalten?", a: "Ja, mit dem Gruppen-Plan. Sie pflegen eine Master-Speisekarte und kopieren sie an alle Standorte; wenn Sie sie ändern, werden die Kopien mit Gerichten, Fotos, Allergenen und Übersetzungen aktualisiert. Jeder Standort behält seinen eigenen QR-Code, auf Wunsch eigene Preise, und kann Gerichte ausblenden, die er nicht anbietet. Sie können auch Preise ändern oder ein Gericht an allen Standorten auf einmal als ausverkauft markieren und alle in einem Panel verfolgen." },
    ],
  },
  final: {
    title: "Geben Sie jedem Gast Ihre ganze Karte – in seiner Sprache",
    human: "Lieber mit einem Menschen sprechen? Wir antworten auf WhatsApp.",
    humanEmail: "Lieber mit einem Menschen sprechen? Schreiben Sie uns:",
    whatsapp: "Auf WhatsApp schreiben",
  },
  footer: { tagline: "Eine Speisekarte. Jede Sprache.", cookies: "Cookies" },
  chat: { cta: "Jetzt mit uns sprechen", label: "Live-Chat" },
};
