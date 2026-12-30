import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

export const es: LandingDict = {
  nav: { demo: "Demo", how: "Cómo funciona", service: "Servicio en mesa", hotels: "Hoteles", pricing: "Precios", faq: "FAQ", login: "Iniciar sesión" },
  cta: "Empieza gratis",
  hero: {
    eyebrow: "Para restaurantes que reciben al mundo",
    titlePlain: "Un menú.",
    titleHighlight: "Todos los idiomas.",
    subtitle:
      "Sube una foto o el PDF de tu carta: en pocos minutos se convierte en una carta digital en 22 idiomas, con los alérgenos en regla. Los clientes extranjeros escanean un código QR y lo leen todo en su idioma, sin descargar ninguna app.",
    cta2: "Prueba la demo",
    trust: ["Plan gratis, sin tarjeta","14 días gratis en los planes de pago","Sin app para los clientes"],
    imageAlt: "Soporte de mesa MENUO con código QR en la mesa de un restaurante en la campiña toscana",
  },
  demo: {
    title: "Mira tu carta con los ojos de un turista",
    text: "Escanea el código QR o toca el botón: se abre la carta de una trattoria de ejemplo, tal como la verían tus clientes.",
    bullets: ["Cambia de idioma con un toque", "Filtra platos sin gluten, sin marisco o veganos"],
    namesBullet: "Mira cómo los nombres de los platos se quedan en el idioma original",
    button: "Abrir la carta de ejemplo",
    scan: "Escanéalo con el móvil",
  },
  benefits: {
    title: "Una carta que los clientes entienden es una carta en la que gastan más",
    items: [
      {
        title: "Ticket medio más alto",
        description: "Quien entiende lo que pide se atreve a más: entrantes, platos de la casa, vino.",
      },
      {
        title: "Alérgenos siempre en regla",
        description:
          "Los 14 alérgenos que exige el Reglamento (UE) 1169/2011 aparecen señalados y traducidos a cada idioma. El cliente filtra por sí mismo los platos que le convienen.",
      },
      {
        title: "Tu equipo trabaja mejor",
        description:
          "Se acabó explicar cada plato en un inglés improvisado. Las comandas van más rápido y las mesas rotan antes.",
      },
      {
        title: "Menos errores, mejores reseñas",
        description: "Quien sabe lo que ha pedido no se lleva sorpresas, y lo cuenta en Google y TripAdvisor.",
      },
    ],
  },
  how: {
    title: "De la carta en papel a la carta en 22 idiomas, en tres pasos",
    steps: [
      { title: "Sube una foto o un PDF", description: "La inteligencia artificial reconoce secciones, platos y precios." },
      {
        title: "Revisa y publica",
        description:
          "Corrige lo que quieras, añade fotos y descarga el código QR listo para imprimir para mesas, escaparate o tickets.",
      },
      { title: "El cliente elige su idioma", description: "Escanea el QR, elige uno de los 22 idiomas y lee la carta." },
    ],
    note: "Precios y platos del día se actualizan con un solo cambio, en todos los idiomas.",
  },
  names: {
    title: "El nombre de tus platos sigue siendo tuyo",
    imageAlt: "Un plato de cacio e pepe sobre una servilleta azul",
    text: "La carbonara sigue siendo carbonara. MENUO mantiene el nombre original y traduce la descripción, para que el cliente extranjero entienda lo que pide sin perder autenticidad. Cada traducción se puede editar.",
    original: "Cacio e pepe",
    translations: [
      { lang: "EN", text: "Tonnarelli with Pecorino Romano and black pepper" },
      { lang: "DE", text: "Tonnarelli mit Pecorino Romano und schwarzem Pfeffer" },
      { lang: "FR", text: "Tonnarelli au pecorino romano et poivre noir" },
    ],
  },
  languagesSection: { title: "22 idiomas, una sola carta", note: "Y más en camino." },
  social: { title: "Ya lo usan restaurantes como el tuyo" },
  service: {
    "eyebrow": "Para restaurantes con servicio en mesa",
    "title": "De la carta traducida al pedido en la mesa",
    "subtitle": "Con el plan Service, el mismo código QR conecta cada mesa con el equipo y la cocina. El cliente pide en su idioma; el equipo y la cocina lo reciben todo en el suyo.",
    "badge": "Plan Service",
    "main": [
      {
        "title": "El cliente pide en su idioma",
        "text": "Elige platos, cantidades y observaciones en el móvil. El pedido llega al equipo como «por confirmar»: lo aceptas, ajustas o rechazas antes de que pase a cocina.",
        "bullets": [
          "Observaciones traducidas para la cocina, con el original al lado",
          "Platos agotados desactivados con un toque",
          "La cuenta se sigue cerrando en tu TPV: MENUO no cobra ni emite facturas"
        ],
        "imageAlt": "Cliente extranjero haciendo el pedido en el móvil en la mesa de un restaurante"
      },
      {
        "title": "Llamar al camarero y pedir la cuenta",
        "text": "Un código QR por mesa. Con un toque, el aviso llega en segundos a la pantalla del equipo, con el número de mesa y el idioma del cliente. Cuando el equipo lo marca como «atendido», el cliente ve la confirmación.",
        "bullets": [
          "Botones en el idioma de cada cliente",
          "Límites por mesa para evitar abusos"
        ],
        "imageAlt": "Camarera viendo en la tablet el aviso de una mesa"
      },
      {
        "title": "Pantalla de cocina y comanda impresa",
        "text": "Los pedidos aceptados aparecen por orden de llegada, con el tiempo transcurrido y un aviso sonoro, en una tablet o PC, sin instalar nada. La comanda sale por la impresora térmica ya en el idioma de la cocina.",
        "bullets": [
          "Impresoras Star (CloudPRNT) y Epson (Server Direct Print), 58 y 80 mm",
          "1 impresora incluida; o imprime desde el navegador",
          "Aviso en pantalla si falla la impresora"
        ],
        "imageAlt": "Tablet con la pantalla de cocina y una comanda saliendo de la impresora térmica"
      }
    ],
    "more": [
      {
        "title": "Traducciones que respetan tu casa",
        "text": "Corrige cualquier traducción: tu versión nunca se sustituye automáticamente. En el glosario decides qué nombres no se traducen («bacalhau à Brás») o se traducen siempre igual.",
        "imageAlt": "Dueño del restaurante revisando las traducciones de la carta en el portátil"
      },
      {
        "title": "Informe de idiomas",
        "text": "En qué idiomas abren la carta tus clientes, por día y por semana, y qué platos ve y pide cada idioma. Datos anónimos, exportables a CSV.",
        "imageAlt": "Informe con los idiomas de los clientes en una pantalla"
      },
      {
        "title": "Más reseñas en Google",
        "text": "Después de servir, o al pedir la cuenta, se invita al cliente a valorar el restaurante en Google, en su idioma.",
        "imageAlt": "Cliente dejando una reseña de 5 estrellas en el móvil"
      }
    ],
    "note": "Incluido en los planes Service, Hospitality y Grupos. La cuenta se sigue cerrando en el TPV homologado del restaurante."
  },
  hospitality: {
    "eyebrow": "Para hoteles y grandes espacios",
    "title": "Restaurante, bar, piscina y room service en un solo sistema",
    "subtitle": "El plan Hospitality incluye todo lo de Service y organiza los distintos servicios de un hotel o de un gran espacio.",
    "badge": "Plan Hospitality",
    "items": [
      {
        "title": "Estaciones separadas",
        "description": "Cada sección de la carta va a su estación: bebidas al bar, platos a la cocina. Cada estación tiene su pantalla y su impresora."
      },
      {
        "title": "Varios espacios",
        "description": "Mesas organizadas por espacio: salón, terraza, piscina o habitaciones. El equipo siempre sabe de dónde viene cada pedido."
      },
      {
        "title": "Impresoras ilimitadas",
        "description": "Una impresora por estación, o las que necesites, sin coste adicional."
      },
      {
        "title": "Cartas ilimitadas",
        "description": "Desayuno, comida, cena, bar y room service, todas en 22 idiomas."
      }
    ],
    "imageAlt": "Huésped de hotel consultando la carta junto a la piscina",
    "stationsAlt": "Desayuno servido en la habitación del hotel, con el código QR del menú en la mesilla"
  },
  pricing: {
    ...PRICING_SHARED.es,
    title: "Elige el plan que encaja con tu restaurante",
    subtitle:
      "Empieza gratis, sin tarjeta: traduce, añade fotos con IA y alérgenos, y publica en el idioma de tu carta. Los planes de pago publican en los 22 idiomas; la prueba gratuita de 14 días requiere tarjeta.",
    planDesc: {
      essential: "P. ej. comida, cena y carta de vinos",
      service: "Restaurantes con servicio en mesa",
      "hospitality-v2": "Hoteles: restaurante, bar, desayunos y room service",
      groups: "Para grupos con 3 o más locales",
    },
    anchor: "Menos que dos cafés a la semana",
    fiscal: "Precios sin IVA · Factura a nombre de tu empresa (NIF/CIF)",
    noCommitment: "Sin permanencia: cancela cuando quieras",
    securePayment: "Pago seguro con Stripe",
    noChargeTrial: "Sin cargos durante 14 días",
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Necesito tarjeta?",
        a: "No para el plan Gratis: puedes subir, traducir, añadir fotos con IA y publicar tu carta en su idioma original sin tarjeta. Para publicar en los 22 idiomas, empieza la prueba gratuita de 14 días de un plan de pago: requiere tarjeta y no cobramos nada hasta que termine. Si cancelas antes, no pagas nada.",
      },
      {
        q: "¿Recibo factura?",
        a: "Sí. Añade el NIF/CIF de tu empresa al suscribirte y recibirás cada mes (o cada año) la factura a nombre de tu empresa.",
      },
      {
        q: "¿Las traducciones son correctas? ¿Puedo editarlas?",
        a: "Las traducciones son automáticas y puedes corregir cada texto, en cada idioma. Las traducciones que editas a mano nunca se sustituyen; si cambia el original, te avisamos para que las revises. Con el plan Service tienes además un glosario para los nombres que no se traducen.",
      },
      {
        q: "¿Mis clientes tienen que descargar una app?",
        a: "No. Escanean el código QR con la cámara y la carta se abre en el navegador.",
      },
      {
        q: "¿Cómo funcionan los alérgenos?",
        a: "Marcas los 14 alérgenos de la UE en cada plato y MENUO los muestra traducidos a cada idioma. El cliente puede filtrar los platos que le convienen. La responsabilidad de la información sigue siendo del restaurante.",
      },
      {
        q: "Si cambio un precio, ¿tengo que reimprimir el QR?",
        a: "No. El código QR es siempre el mismo y los cambios se publican en todos los idiomas.",
      },
      { q: "¿Qué cuenta como «menú»?", a: "Cada carta separada: por ejemplo comida, cena, carta de vinos o postres." },
      {
        q: "¿Puedo cancelar cuando quiera?",
        a: "Sí, sin permanencia. Cancela desde tu cuenta en cualquier momento y el plan sigue activo hasta el final del periodo pagado.",
      },
      { q: "¿Los clientes pueden pedir desde la carta?", a: "Sí, en los planes Service, Hospitality y Grupos. El cliente escanea el QR de la mesa, pide en su idioma y el equipo confirma antes de que el pedido pase a cocina. No hay pago en la app: la cuenta se cierra en tu TPV, como siempre." },
      { q: "¿Necesito una impresora especial?", a: "No. La comanda se puede imprimir desde la pantalla de cocina en cualquier impresora conectada al dispositivo. Para que salga sola, funciona con impresoras térmicas Star (CloudPRNT) y Epson (Server Direct Print), de 58 u 80 mm." },
      { q: "¿MENUO emite facturas a los clientes?", a: "No. MENUO no emite facturas ni tiques; la comanda impresa indica «Documento no fiscal». La cuenta se sigue cerrando en el TPV homologado del restaurante." },
      { q: "¿Sirve para un hotel con bar, piscina y room service?", a: "Sí, con el plan Hospitality: cada sección de la carta va a su estación (bar, cocina), las mesas se organizan por espacio y puedes tener las impresoras que necesites." },
      { q: "Tengo varios restaurantes. ¿Puedo gestionarlos todos en un solo lugar?", a: "Sí, con el plan Grupos. Tienes un menú maestro y lo copias a todos los locales; cuando lo cambias, las copias se actualizan con platos, fotos, alérgenos y traducciones. Cada local mantiene su código QR, sus propios precios si quieres, y puede ocultar los platos que no sirve. También puedes cambiar precios o marcar un plato como agotado en todos los locales a la vez, y seguirlos todos en un panel." },
    ],
  },
  final: {
    title: "Dale a cada cliente tu carta completa, en su idioma",
    human: "¿Prefieres hablar con una persona? Te respondemos por WhatsApp.",
    humanEmail: "¿Prefieres hablar con una persona? Escríbenos:",
    whatsapp: "Escríbenos por WhatsApp",
  },
  footer: { tagline: "Un menú. Todos los idiomas.", cookies: "Cookies" },
  chat: { cta: "Habla con nosotros ahora", label: "Chat en directo" },
};
