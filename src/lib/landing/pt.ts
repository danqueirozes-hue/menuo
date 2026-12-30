import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

export const pt: LandingDict = {
  nav: { demo: "Demo", how: "Como funciona", service: "Serviço à mesa", hotels: "Hotéis", pricing: "Preços", faq: "FAQ", login: "Entrar" },
  cta: "Comece grátis",
  hero: {
    eyebrow: "Para restaurantes que recebem o mundo",
    titlePlain: "Um menu.",
    titleHighlight: "Todos os idiomas.",
    subtitle:
      "Carregue uma foto ou o PDF do seu menu: em poucos minutos torna-se um menu digital em 22 idiomas, com os alergénios em conformidade. Os clientes estrangeiros leem um QR code e veem tudo no seu idioma, sem descarregar nenhuma app.",
    cta2: "Experimente a demo",
    trust: ["Plano grátis, sem cartão","14 dias grátis nos planos pagos","Sem app para os clientes"],
    imageAlt: "Suporte de mesa MENUO com QR code numa mesa de restaurante no campo toscano",
  },
  demo: {
    title: "Veja o seu menu com os olhos de um turista",
    text: "Leia o QR code ou toque no botão: abre-se o menu de uma trattoria de exemplo, tal como os seus clientes o veriam.",
    bullets: ["Mude de idioma com um toque", "Filtre pratos sem glúten, sem marisco ou veganos"],
    namesBullet: "Veja como os nomes dos pratos ficam no idioma original",
    button: "Abrir o menu de exemplo",
    scan: "Aponte a câmara do telemóvel",
  },
  benefits: {
    title: "Um menu que os clientes entendem é um menu em que gastam mais",
    items: [
      {
        title: "Consumo médio mais alto",
        description: "Quem percebe o que está a pedir arrisca mais: entradas, pratos da casa, vinho.",
      },
      {
        title: "Alergénios sempre em conformidade",
        description:
          "Os 14 alergénios exigidos pelo Regulamento (UE) 1169/2011 são assinalados e traduzidos em todos os idiomas. O cliente filtra sozinho os pratos adequados para si.",
      },
      {
        title: "A equipa trabalha melhor",
        description:
          "Acabou explicar cada prato num inglês improvisado. Os pedidos são mais rápidos e as mesas rodam mais cedo.",
      },
      {
        title: "Menos erros, melhores avaliações",
        description: "Quem sabe o que pediu não tem surpresas, e conta isso no Google e no TripAdvisor.",
      },
    ],
  },
  how: {
    title: "Do menu em papel ao menu em 22 idiomas, em três passos",
    steps: [
      { title: "Carregue uma foto ou um PDF", description: "A inteligência artificial reconhece secções, pratos e preços." },
      {
        title: "Reveja e publique",
        description:
          "Corrija o que quiser, adicione fotos e descarregue o QR code pronto a imprimir para mesas, montra ou talões.",
      },
      { title: "O cliente escolhe o idioma", description: "Lê o QR, escolhe um dos 22 idiomas e consulta o menu." },
    ],
    note: "Preços e pratos do dia atualizam-se com uma só alteração, em todos os idiomas.",
  },
  names: {
    title: "O nome dos seus pratos continua a ser seu",
    imageAlt: "Um prato de cacio e pepe sobre um guardanapo azul",
    text: "A carbonara continua a ser carbonara. O MENUO mantém o nome original e traduz a descrição, para que o cliente estrangeiro perceba o que pede sem perder a autenticidade. Cada tradução pode ser editada.",
    original: "Cacio e pepe",
    translations: [
      { lang: "EN", text: "Tonnarelli with Pecorino Romano and black pepper" },
      { lang: "DE", text: "Tonnarelli mit Pecorino Romano und schwarzem Pfeffer" },
      { lang: "FR", text: "Tonnarelli au pecorino romano et poivre noir" },
    ],
  },
  languagesSection: { title: "22 idiomas, um só menu", note: "E mais a caminho." },
  social: { title: "Já usado por restaurantes como o seu" },
  service: {
    "eyebrow": "Para restaurantes com serviço à mesa",
    "title": "Do menu traduzido ao pedido na mesa",
    "subtitle": "No plano Service, o mesmo QR code liga cada mesa à equipa e à cozinha. O cliente pede no idioma dele; a equipa e a cozinha recebem tudo no seu.",
    "badge": "Plano Service",
    "main": [
      {
        "title": "O cliente faz o pedido no idioma dele",
        "text": "Escolhe pratos, quantidades e observações no telemóvel. O pedido chega à equipa como «a confirmar»: aceita, ajusta ou recusa antes de seguir para a cozinha.",
        "bullets": [
          "Observações traduzidas para a cozinha, com o original ao lado",
          "Pratos esgotados desligados num toque",
          "A conta continua a fechar no seu POS: o MENUO não cobra nem emite faturas"
        ],
        "imageAlt": "Cliente estrangeiro a fazer o pedido no telemóvel, numa mesa de restaurante"
      },
      {
        "title": "Chamar o empregado e pedir a conta",
        "text": "Um QR code por mesa. Com um toque, o aviso chega em segundos ao ecrã da equipa, com o número da mesa e o idioma do cliente. Quando a equipa marca «atendido», o cliente vê a confirmação.",
        "bullets": [
          "Botões no idioma de cada cliente",
          "Limite de pedidos por mesa para evitar abusos"
        ],
        "imageAlt": "Empregada de mesa a ver no tablet um aviso de uma mesa"
      },
      {
        "title": "Ecrã de cozinha e comanda impressa",
        "text": "Os pedidos aceites aparecem por ordem de chegada, com o tempo decorrido e um alerta sonoro, num tablet ou PC, sem instalar nada. A comanda sai na impressora térmica já no idioma da cozinha.",
        "bullets": [
          "Impressoras Star (CloudPRNT) e Epson (Server Direct Print), 58 e 80 mm",
          "1 impressora incluída; ou imprima a partir do navegador",
          "Aviso no ecrã se a impressora falhar"
        ],
        "imageAlt": "Tablet com o ecrã de cozinha e comanda a sair da impressora térmica"
      }
    ],
    "more": [
      {
        "title": "Traduções que respeitam a sua casa",
        "text": "Corrija qualquer tradução: a sua versão nunca é substituída automaticamente. No glossário, decida que nomes não se traduzem («bacalhau à Brás») ou têm sempre a mesma tradução.",
        "imageAlt": "Dono do restaurante a rever as traduções do menu no portátil"
      },
      {
        "title": "Relatório de idiomas",
        "text": "Em que idiomas os clientes abrem o menu, por dia e por semana, e que pratos cada idioma vê e pede. Dados anónimos, exportáveis em CSV.",
        "imageAlt": "Relatório com os idiomas dos clientes num ecrã"
      },
      {
        "title": "Mais avaliações no Google",
        "text": "Depois de servido, ou quando pede a conta, o cliente é convidado a avaliar o restaurante no Google, no idioma dele.",
        "imageAlt": "Cliente a deixar uma avaliação de 5 estrelas no telemóvel"
      }
    ],
    "note": "Incluído nos planos Service, Hospitality e Grupos. O fecho da conta continua no POS certificado do restaurante."
  },
  hospitality: {
    "eyebrow": "Para hotéis e grandes espaços",
    "title": "Restaurante, bar, piscina e room service, num só sistema",
    "subtitle": "O plano Hospitality junta tudo o que o Service faz e organiza os vários serviços de um hotel ou de um grande espaço.",
    "badge": "Plano Hospitality",
    "items": [
      {
        "title": "Estações separadas",
        "description": "Cada secção do menu vai para a sua estação: bebidas para o bar, pratos para a cozinha. Cada estação tem o seu ecrã e a sua impressora."
      },
      {
        "title": "Vários espaços",
        "description": "Mesas organizadas por espaço: sala, esplanada, piscina ou quartos. A equipa sabe sempre de onde vem cada pedido."
      },
      {
        "title": "Impressoras ilimitadas",
        "description": "Uma impressora por estação, ou as que precisar, sem custo extra."
      },
      {
        "title": "Menus ilimitados",
        "description": "Pequeno-almoço, almoço, jantar, bar e room service, todos nos 22 idiomas."
      }
    ],
    "imageAlt": "Hóspede de hotel a consultar o menu à beira da piscina",
    "stationsAlt": "Pequeno-almoço servido no quarto do hotel, com o código QR do menu na mesa de cabeceira"
  },
  pricing: {
    ...PRICING_SHARED.pt,
    title: "Escolha o plano certo para o seu restaurante",
    subtitle:
      "Comece grátis, sem cartão: traduza, junte fotografias com IA e alergénios, e publique no idioma do seu menu. Os planos pagos publicam nos 22 idiomas; o teste grátis de 14 dias pede cartão.",
    planDesc: {
      essential: "Por ex. almoço, jantar e carta de vinhos",
      service: "Restaurantes com serviço à mesa",
      "hospitality-v2": "Hotéis: restaurante, bar, pequeno-almoço e room service",
      groups: "Para grupos com 3 ou mais espaços",
    },
    anchor: "Menos de 35 cêntimos por dia",
    fiscal: "Preços sem IVA · Fatura em nome da sua empresa (NIF)",
    noCommitment: "Sem fidelização: cancele quando quiser",
    securePayment: "Pagamento seguro com Stripe",
    noChargeTrial: "Nada cobrado durante 14 dias",
  },
  faq: {
    title: "Perguntas frequentes",
    items: [
      {
        q: "Preciso de cartão de crédito?",
        a: "Não para o plano Grátis: pode carregar, traduzir, juntar fotografias com IA e publicar o menu no idioma original sem cartão. Para publicar nos 22 idiomas, comece o teste grátis de 14 dias de um plano pago: pede cartão e não cobramos nada até ao fim. Se cancelar antes, não paga nada.",
      },
      {
        q: "Recebo fatura?",
        a: "Sim. Indique o NIF da sua empresa ao subscrever e recebe todos os meses (ou todos os anos) a fatura em nome da empresa.",
      },
      {
        q: "As traduções estão corretas? Posso editá-las?",
        a: "As traduções são automáticas e pode corrigir cada texto, em cada idioma. As traduções que edita à mão nunca são substituídas; se o original mudar, avisamos para as rever. No plano Service tem também um glossário para os nomes que não se traduzem.",
      },
      {
        q: "Os meus clientes têm de descarregar uma app?",
        a: "Não. Leem o QR code com a câmara e o menu abre no navegador.",
      },
      {
        q: "Como funcionam os alergénios?",
        a: "Indica os 14 alergénios da UE em cada prato e o MENUO mostra-os traduzidos em todos os idiomas. O cliente pode filtrar os pratos adequados para si. A responsabilidade pela informação continua a ser do restaurante.",
      },
      {
        q: "Se mudar um preço, tenho de reimprimir o QR?",
        a: "Não. O QR code é sempre o mesmo e as alterações ficam online em todos os idiomas.",
      },
      { q: "O que conta como «menu»?", a: "Cada carta separada: por exemplo almoço, jantar, carta de vinhos ou sobremesas." },
      {
        q: "Posso cancelar quando quiser?",
        a: "Sim, sem fidelização. Cancele na sua conta a qualquer momento e o plano fica ativo até ao fim do período pago.",
      },
      { q: "Os clientes podem fazer o pedido pelo menu?", a: "Sim, nos planos Service, Hospitality e Grupos. O cliente lê o QR code da mesa, faz o pedido no idioma dele e a equipa confirma antes de o pedido seguir para a cozinha. Não há pagamento pela app: a conta fecha no seu POS, como sempre." },
      { q: "Preciso de uma impressora especial?", a: "Não. A comanda pode ser impressa a partir do ecrã de cozinha em qualquer impressora ligada ao aparelho. Se quiser que saia sozinha, funciona com impressoras térmicas Star (CloudPRNT) e Epson (Server Direct Print), de 58 ou 80 mm." },
      { q: "O MENUO emite faturas aos clientes?", a: "Não. O MENUO não emite faturas nem talões; a comanda impressa diz «Documento não fiscal». A conta continua a ser fechada no POS certificado do restaurante." },
      { q: "Funciona num hotel com bar, piscina e room service?", a: "Sim, com o plano Hospitality: cada secção do menu vai para a sua estação (bar, cozinha), as mesas organizam-se por espaço e pode ter as impressoras de que precisar." },
      { q: "Tenho vários restaurantes. Consigo gerir todos num só lugar?", a: "Sim, com o plano Grupos. Tem um menu mestre e copia-o para todos os locais; quando o muda, as cópias são atualizadas com pratos, fotos, alergénios e traduções. Cada local mantém o seu QR code, os seus próprios preços se quiser, e pode ocultar os pratos que não serve. Também pode mudar preços ou marcar um prato como esgotado em todos os locais de uma vez, e acompanhar todos num só painel." },
    ],
  },
  final: {
    title: "Dê a cada cliente o seu menu completo, no idioma dele",
    human: "Prefere falar com uma pessoa? Respondemos no WhatsApp.",
    humanEmail: "Prefere falar com uma pessoa? Escreva-nos:",
    whatsapp: "Escreva-nos no WhatsApp",
  },
  footer: { tagline: "Um menu. Todos os idiomas.", cookies: "Cookies" },
  chat: { cta: "Fale connosco agora", label: "Chat ao vivo" },
};
