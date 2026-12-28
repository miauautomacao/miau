export const BRAND_PLAN = {
  title: "Apresentação da MIAU",
  subtitle: "Produtos, mercados, valor, abordagem e preços",
  updated: "28 de dezembro de 2026",
  note: "Os valores abaixo são proposta comercial da MIAU para dezembro de 2026. Ainda não estão publicados no site. A tarifa da Meta e a verba de anúncio ficam à parte.",
};

export const PRODUCTS = [
  {
    name: "MIAU Atendimento",
    also: "MIA",
    what: "Atendimento no WhatsApp com vários usuários no mesmo número, fila, anotações, agenda, pedidos, catálogo, contatos e a IA de atendimento.",
    forWho: "Clínica, salão, restaurante, delivery, loja, imobiliária e serviço que perde conversa no WhatsApp.",
    value: "Assinatura mensal. É o produto de uso diário e o que mais segura o cliente.",
  },
  {
    name: "MIAU Mídia",
    also: "Forja",
    what: "Marketing das redes: imagem, vídeo, UGC, Instagram, TikTok, TikTok Shop, Shopee e afiliado. A Forja é a sala de produção. Nada publica sem aprovação.",
    forWho: "Loja, afiliado, marca e operação que precisa postar com constância e vender pelo conteúdo.",
    value: "Assinatura separada. Sobe o ticket quando o cliente já atende e agora precisa aparecer e vender.",
  },
  {
    name: "App MIAU",
    also: "/app",
    what: "No celular, vários chats do Muse, vários perfis da Meta e outras IAs na mesma tela.",
    forWho: "Quem opera mais de um perfil ou mais de uma IA e hoje pula de aplicativo em aplicativo.",
    value: "Entra junto da MIAU Mídia ou como adicional. Aumenta retenção, não é a porta de entrada principal.",
  },
  {
    name: "Site e automação",
    also: "Projeto",
    what: "Site da empresa e fluxo que tira trabalho manual: lead no WhatsApp, proposta, cobrança e passagem para o atendimento.",
    forWho: "Negócio que ainda não tem casa digital ou cujo site não conversa com o WhatsApp.",
    value: "Receita de projeto. Abre a porta, mas o valor recorrente fica nas assinaturas.",
  },
];

export const MARKETS = [
  {
    name: "Atendimento local",
    examples: "Clínica, odonto, estética, salão, pet, oficina",
    why: "Agenda e WhatsApp lotados. Cada conversa perdida é horário vazio.",
    offer: "MIAU Atendimento, com agenda e retorno.",
  },
  {
    name: "Comida e delivery",
    examples: "Restaurante, hamburgueria, marmita",
    why: "Pedido chega no WhatsApp e a equipe se perde no pico.",
    offer: "MIAU Atendimento com pedidos e cardápio.",
  },
  {
    name: "Loja e e-commerce",
    examples: "Moda, casa, beleza, achadinhos",
    why: "O cliente pergunta no WhatsApp e compra no TikTok Shop, na Shopee ou no Instagram.",
    offer: "Atendimento + MIAU Mídia.",
  },
  {
    name: "Social commerce e afiliado",
    examples: "TikTok Shop, Shopee, Instagram de venda",
    why: "Precisa de volume de vídeo, produto certo e checagem antes de publicar.",
    offer: "MIAU Mídia, com Forja e aprovação.",
  },
  {
    name: "Serviço B2B pequeno",
    examples: "Contabilidade, imobiliária, consultoria",
    why: "Lead esfria porque ninguém responde e a proposta atrasa.",
    offer: "Site + Atendimento.",
  },
];

export const VALUE_RANK = [
  {
    rank: "1",
    name: "MIAU Atendimento",
    why: "O mercado já paga mensalidade por WhatsApp com IA. O uso é diário, a troca de ferramenta dói e o retorno aparece em conversa respondida e horário preenchido.",
  },
  {
    rank: "2",
    name: "Atendimento + Mídia",
    why: "A mesma empresa paga duas assinaturas no mesmo painel. O ticket sobe sem precisar conquistar outro cliente.",
  },
  {
    rank: "3",
    name: "MIAU Mídia para quem vende",
    why: "TikTok Shop, Shopee e UGC têm demanda e preço de agência alto. O valor é grande quando a entrega é constante e aprovada.",
  },
  {
    rank: "4",
    name: "Site e automação",
    why: "Fecha projeto e gera caixa. Sem assinatura depois, o valor acaba na entrega.",
  },
  {
    rank: "5",
    name: "App sozinho",
    why: "Ajuda a operação, mas sozinho ainda não é o que o mercado compra primeiro.",
  },
];

export const APPROACH = [
  {
    title: "Comece pela dor, não pela ferramenta",
    text: "Pergunte quantas conversas ficam sem resposta, quanto tempo a equipe gasta no WhatsApp e se o conteúdo da semana sai. Só depois mostre a tela.",
  },
  {
    title: "Uma oferta por conversa",
    text: "Se a dor é atendimento, ofereça a MIA. Se a dor é venda pelo conteúdo, ofereça a Mídia. O combo entra quando a primeira dor já ficou clara.",
  },
  {
    title: "Mostre o número do próprio cliente",
    text: "Use o WhatsApp, o Instagram ou a loja dele. Fale de conversa recuperada, horário preenchido e vídeo aprovado. Evite a palavra chatbot.",
  },
  {
    title: "Separe as assinaturas",
    text: "Atendimento e Mídia são produtos diferentes. A mesma empresa pode ter as duas e gerenciar no mesmo painel. Cada cliente conecta as próprias contas.",
  },
  {
    title: "Feche com um piloto curto",
    text: "Implantação em poucos dias, um número ou uma rede, e revisão em 14 dias. O preço do piloto abate na mensalidade se ele seguir.",
  },
  {
    title: "Não misture operação interna com produto",
    text: "Contas da operação da MIAU não entram como padrão do cliente. Preço de produto não vai no vídeo de TikTok Shop. Publicação só depois da aprovação.",
  },
];

export const PRICES = [
  {
    product: "MIAU Atendimento",
    setup: "R$ 497",
    plans: [
      { name: "Essencial", price: "R$ 297/mês", includes: "1 número, 1 acesso, até 300 conversas, IA e painel" },
      { name: "Equipe", price: "R$ 497/mês", includes: "Até 3 acessos, fila, anotações, agenda e até 800 conversas" },
      { name: "Operação", price: "R$ 797/mês", includes: "Até 8 acessos, pedidos, catálogo, relatórios e até 2.000 conversas" },
    ],
    extra: "Conversa acima do plano: R$ 0,40. Tarifa da Meta cobrada conforme o uso.",
  },
  {
    product: "MIAU Mídia",
    setup: "R$ 790",
    plans: [
      { name: "Presença", price: "R$ 997/mês", includes: "1 rede, pauta, 8 vídeos ou peças, aprovação e relatório" },
      { name: "Crescimento", price: "R$ 1.997/mês", includes: "Instagram e TikTok, 16 vídeos, imagens e aprovação no painel" },
      { name: "Commerce", price: "R$ 3.497/mês", includes: "TikTok Shop ou Shopee, checagem do produto, afiliado e 24 vídeos" },
    ],
    extra: "Vídeo avulso: R$ 190. Pacote de 8 vídeos: R$ 1.280. Verba de anúncio à parte.",
  },
  {
    product: "App MIAU",
    setup: "Incluso na implantação da Mídia",
    plans: [
      { name: "Com a Mídia", price: "Incluso", includes: "Vários Muse, perfis da Meta e outras IAs na mesma tela" },
      { name: "Avulso", price: "R$ 197/mês", includes: "Para quem ainda não assina a Mídia" },
    ],
    extra: "Chave de IA e token da Meta ficam no servidor do cliente ou da MIAU, nunca no chat.",
  },
  {
    product: "Site e automação",
    setup: "No projeto",
    plans: [
      { name: "Site essencial", price: "A partir de R$ 2.400", includes: "Site institucional, WhatsApp e publicação" },
      { name: "Site + fluxo", price: "A partir de R$ 4.800", includes: "Site e uma automação de lead, proposta ou cobrança" },
      { name: "Operação sob medida", price: "Sob consulta", includes: "Mais de um fluxo, integração e acompanhamento" },
    ],
    extra: "Hospedagem e ferramentas de terceiros, quando houver, entram à parte.",
  },
];

export const COMBOS = [
  { name: "Balcão", price: "R$ 1.197/mês", includes: "Atendimento Essencial + Mídia Presença" },
  { name: "Loja", price: "R$ 2.297/mês", includes: "Atendimento Equipe + Mídia Crescimento" },
  { name: "Commerce", price: "R$ 3.897/mês", includes: "Atendimento Operação + Mídia Commerce + App" },
];

export const RULES = [
  "Mensal, sem fidelidade longa. Plano anual: paga 10 meses e usa 12.",
  "Implantação pode ser parcelada ou abatida no plano anual.",
  "Não baixar o Atendimento abaixo de R$ 297 para caber em ferramenta de entrada. O preço da MIAU inclui painel, equipe e acompanhamento.",
  "Não vender Mídia pelo preço de um criador avulso. O valor está na pauta, na aprovação e na constância.",
  "Desconto máximo de 15% só no combo ou no anual, nunca nos dois ao mesmo tempo.",
];
