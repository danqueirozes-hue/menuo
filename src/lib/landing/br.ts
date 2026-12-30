import type { LandingDict } from "../landing-content";
import { PRICING_SHARED } from "./pricing-shared";

/** Brazilian Portuguese site (/br), shown only to visitors in Brazil. Same
 * structure as the other locales; no allergens (not part of the Brazilian
 * offer) and Brazilian billing terms (reais, CNPJ). */
export const br: LandingDict = {
  nav: { demo: "Demo", how: "Como funciona", service: "Atendimento na mesa", hotels: "Hotéis", pricing: "Preços", faq: "Dúvidas", login: "Entrar" },
  cta: "Comece grátis",
  hero: {
    eyebrow: "Para restaurantes que recebem o mundo",
    titlePlain: "Um menu.",
    titleHighlight: "Todos os idiomas.",
    subtitle:
      "Envie uma foto ou o PDF do seu menu: em poucos minutos ele vira um menu digital em 22 idiomas. O turista lê o QR code e vê tudo no idioma dele, sem baixar nenhum app.",
    cta2: "Veja a demo",
    trust: ["Plano grátis, sem cartão", "14 dias grátis nos planos pagos", "Sem app para os clientes"],
    imageAlt: "Suporte de mesa MENUO com QR code em uma mesa de restaurante no campo",
  },
  demo: {
    title: "Veja seu menu com os olhos de um turista",
    text: "Leia o QR code ou toque no botão: abre o menu de uma trattoria de exemplo, do jeito que seus clientes veriam.",
    bullets: ["Troque de idioma com um toque", "Filtre pratos vegetarianos e veganos"],
    namesBullet: "Veja como os nomes dos pratos ficam no idioma original",
    button: "Abrir o menu de exemplo",
    scan: "Aponte a câmera do celular",
  },
  benefits: {
    title: "Um menu que o cliente entende é um menu em que ele gasta mais",
    items: [
      {
        title: "Ticket médio maior",
        description: "Quem entende o que está pedindo arrisca mais: entradas, pratos da casa, vinho.",
      },
      {
        title: "Filtros vegetariano e vegano",
        description: "O cliente encontra sozinho os pratos vegetarianos e veganos, em qualquer um dos 22 idiomas.",
      },
      {
        title: "A equipe trabalha melhor",
        description:
          "Chega de explicar cada prato em um inglês improvisado. Os pedidos saem mais rápido e as mesas giram antes.",
      },
      {
        title: "Menos erros, avaliações melhores",
        description: "Quem sabe o que pediu não tem surpresas, e conta isso no Google e no TripAdvisor.",
      },
    ],
  },
  how: {
    title: "Do menu de papel ao menu em 22 idiomas, em três passos",
    steps: [
      { title: "Envie uma foto ou um PDF", description: "A inteligência artificial reconhece seções, pratos e preços." },
      {
        title: "Revise e publique",
        description: "Corrija o que quiser, adicione fotos e baixe o QR code pronto para imprimir para mesas, vitrine ou balcão.",
      },
      { title: "O cliente escolhe o idioma", description: "Lê o QR, escolhe um dos 22 idiomas e consulta o menu." },
    ],
    note: "Preços e pratos do dia são atualizados com uma única alteração, em todos os idiomas.",
  },
  names: {
    title: "O nome dos seus pratos continua sendo seu",
    imageAlt: "Um prato de cacio e pepe sobre um guardanapo azul",
    text: "A carbonara continua sendo carbonara. O MENUO mantém o nome original e traduz a descrição, para o turista entender o que está pedindo sem perder a autenticidade. Cada tradução pode ser editada.",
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
    eyebrow: "Para restaurantes com atendimento na mesa",
    title: "Do menu traduzido ao pedido na mesa",
    subtitle:
      "No plano Service, o mesmo QR code conecta cada mesa à equipe e à cozinha. O cliente pede no idioma dele; a equipe e a cozinha recebem tudo no seu.",
    badge: "Plano Service",
    main: [
      {
        title: "O cliente faz o pedido no idioma dele",
        text: "Escolhe pratos, quantidades e observações no celular. O pedido chega à equipe como “a confirmar”: você aceita, ajusta ou recusa antes de ele seguir para a cozinha.",
        bullets: [
          "Observações traduzidas para a cozinha, com o original ao lado",
          "Pratos esgotados desativados com um toque",
          "A conta continua sendo fechada no seu PDV: o MENUO não cobra nem emite nota fiscal",
        ],
        imageAlt: "Turista fazendo o pedido pelo celular em uma mesa de restaurante",
      },
      {
        title: "Chamar o garçom e pedir a conta",
        text: "Um QR code por mesa. Com um toque, o aviso chega em segundos à tela da equipe, com o número da mesa e o idioma do cliente. Quando a equipe marca “atendido”, o cliente vê a confirmação.",
        bullets: ["Botões no idioma de cada cliente", "Limite de chamadas por mesa para evitar abusos"],
        imageAlt: "Garçonete vendo no tablet o aviso de uma mesa",
      },
      {
        title: "Tela da cozinha e comanda impressa",
        text: "Os pedidos aceitos aparecem por ordem de chegada, com o tempo decorrido e um alerta sonoro, em um tablet ou computador, sem instalar nada. A comanda sai na impressora térmica já no idioma da cozinha.",
        bullets: [
          "Impressoras Star (CloudPRNT) e Epson (Server Direct Print), 58 e 80 mm",
          "1 impressora incluída; ou imprima pelo navegador",
          "Aviso na tela se a impressora falhar",
        ],
        imageAlt: "Tablet com a tela da cozinha e comanda saindo da impressora térmica",
      },
    ],
    more: [
      {
        title: "Traduções que respeitam a sua casa",
        text: "Corrija qualquer tradução: a sua versão nunca é substituída automaticamente. No glossário, você decide quais nomes não se traduzem (“baião de dois”) ou têm sempre a mesma tradução.",
        imageAlt: "Dono do restaurante revisando as traduções do menu no notebook",
      },
      {
        title: "Relatório de idiomas",
        text: "Em que idiomas os clientes abrem o menu, por dia e por semana, e quais pratos cada idioma vê e pede. Dados anônimos, exportáveis em CSV.",
        imageAlt: "Relatório com os idiomas dos clientes em uma tela",
      },
      {
        title: "Mais avaliações no Google",
        text: "Depois de servido, ou quando pede a conta, o cliente é convidado a avaliar o restaurante no Google, no idioma dele.",
        imageAlt: "Cliente deixando uma avaliação de 5 estrelas pelo celular",
      },
    ],
    note: "Incluído nos planos Service, Hospitality e Grupos. A conta continua sendo fechada no PDV do restaurante.",
  },
  hospitality: {
    eyebrow: "Para hotéis e grandes espaços",
    title: "Restaurante, bar, piscina e room service, em um só sistema",
    subtitle: "O plano Hospitality reúne tudo o que o Service faz e organiza os vários serviços de um hotel ou de um grande espaço.",
    badge: "Plano Hospitality",
    items: [
      {
        title: "Estações separadas",
        description: "Cada seção do menu vai para a sua estação: bebidas para o bar, pratos para a cozinha. Cada estação tem a sua tela e a sua impressora.",
      },
      {
        title: "Vários espaços",
        description: "Mesas organizadas por espaço: salão, área externa, piscina ou quartos. A equipe sempre sabe de onde vem cada pedido.",
      },
      { title: "Impressoras ilimitadas", description: "Uma impressora por estação, ou quantas precisar, sem custo extra." },
      { title: "Menus ilimitados", description: "Café da manhã, almoço, jantar, bar e room service, todos nos 22 idiomas." },
    ],
    imageAlt: "Hóspede de hotel consultando o menu à beira da piscina",
    stationsAlt: "Café da manhã servido no quarto do hotel, com o QR code do menu na mesa de cabeceira",
  },
  pricing: {
    ...PRICING_SHARED.br,
    title: "Escolha o plano certo para o seu restaurante",
    subtitle:
      "Comece grátis, sem cartão: traduza, adicione fotos com IA e publique no idioma do seu menu. Os planos pagos publicam nos 22 idiomas; o teste grátis de 14 dias pede cartão (ou Pix, no plano anual).",
    planDesc: {
      essential: "Ex.: almoço, jantar e carta de vinhos",
      service: "Restaurantes com atendimento na mesa",
      "hospitality-v2": "Hotéis: restaurante, bar, café da manhã e room service",
      groups: "Para grupos com 3 ou mais estabelecimentos",
    },
    anchor: "Menos de R$ 1,70 por dia",
    fiscal: "Pagamento em reais com cartão, ou Pix no plano anual · Fatura em nome da sua empresa (CNPJ)",
    noCommitment: "Sem fidelidade: cancele quando quiser",
    securePayment: "Pagamento seguro com Stripe",
    noChargeTrial: "Nada é cobrado durante 14 dias",
  },
  faq: {
    title: "Dúvidas frequentes",
    items: [
      {
        q: "Preciso de cartão de crédito?",
        a: "Não no plano Grátis: você pode enviar, traduzir, adicionar fotos com IA e publicar o menu no idioma original sem cartão. Para publicar nos 22 idiomas, comece o teste grátis de 14 dias de um plano pago: ele pede cartão (no plano anual, também pode ser Pix) e não cobramos nada até o fim. Se cancelar antes, você não paga nada.",
      },
      {
        q: "Recebo fatura?",
        a: "Sim. Informe o CNPJ da sua empresa ao assinar e você recebe todo mês (ou todo ano) a fatura em nome da empresa.",
      },
      {
        q: "As traduções estão corretas? Posso editá-las?",
        a: "As traduções são automáticas e você pode corrigir cada texto, em cada idioma. As traduções que você edita à mão nunca são substituídas; se o original mudar, avisamos para você revisar. No plano Service você também tem um glossário para os nomes que não se traduzem.",
      },
      {
        q: "Meus clientes precisam baixar um app?",
        a: "Não. Eles leem o QR code com a câmera e o menu abre no navegador.",
      },
      {
        q: "Se eu mudar um preço, preciso reimprimir o QR?",
        a: "Não. O QR code é sempre o mesmo e as alterações entram no ar em todos os idiomas.",
      },
      { q: "O que conta como “menu”?", a: "Cada cardápio separado: por exemplo almoço, jantar, carta de vinhos ou sobremesas." },
      {
        q: "Posso cancelar quando quiser?",
        a: "Sim, sem fidelidade. Cancele na sua conta a qualquer momento e o plano continua ativo até o fim do período pago.",
      },
      {
        q: "Os clientes podem fazer o pedido pelo menu?",
        a: "Sim, nos planos Service, Hospitality e Grupos. O cliente lê o QR code da mesa, faz o pedido no idioma dele e a equipe confirma antes de o pedido seguir para a cozinha. Não há pagamento pelo app: a conta é fechada no seu PDV, como sempre.",
      },
      {
        q: "Preciso de uma impressora especial?",
        a: "Não. A comanda pode ser impressa pela tela da cozinha em qualquer impressora conectada ao aparelho. Se quiser que ela saia sozinha, funciona com impressoras térmicas Star (CloudPRNT) e Epson (Server Direct Print), de 58 ou 80 mm.",
      },
      {
        q: "O MENUO emite nota fiscal para os clientes do restaurante?",
        a: "Não. O MENUO não emite nota fiscal nem cupom; a comanda impressa diz “Documento não fiscal”. A conta continua sendo fechada no PDV do restaurante.",
      },
      {
        q: "Funciona em um hotel com bar, piscina e room service?",
        a: "Sim, com o plano Hospitality: cada seção do menu vai para a sua estação (bar, cozinha), as mesas são organizadas por espaço e você pode ter as impressoras de que precisar.",
      },
      {
        q: "Tenho vários restaurantes. Consigo gerenciar todos em um só lugar?",
        a: "Sim, com o plano Grupos. Você tem um menu mestre e o copia para todos os locais; quando ele muda, as cópias são atualizadas com pratos, fotos e traduções. Cada local mantém o seu QR code, os seus próprios preços se quiser, e pode ocultar os pratos que não serve. Você também pode mudar preços ou marcar um prato como esgotado em todos os locais de uma vez, e acompanhar todos em um só painel.",
      },
    ],
  },
  final: {
    title: "Dê a cada cliente o menu completo, no idioma dele",
    human: "Prefere falar com uma pessoa? Respondemos no WhatsApp.",
    humanEmail: "Prefere falar com uma pessoa? Escreva para nós:",
    whatsapp: "Fale com a gente no WhatsApp",
  },
  footer: { tagline: "Um menu. Todos os idiomas.", cookies: "Cookies" },
  chat: { cta: "Fale com a gente agora", label: "Chat ao vivo" },
};
