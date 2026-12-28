export const MARKETING_PLAN = {
  title: "Planejamento de marketing da Mudateca",
  subtitle: "O que a loja já mostra, o que está vazio e o que dá para fazer sem inventar venda",
  updated: "28 de dezembro de 2026",
  note: "Este plano usa só o que a loja publicada, o catálogo e as notas do projeto registram em 28 de dezembro de 2026. Não há meta de venda, verba de anúncio nem público medido.",
};

export const LIVE_NOW = [
  "A home publicada mostra o carrossel com Semana da Decoração / Sua casa com mais estilo, Tudo para decorar / Quadros, vasos e luminárias e Coleção Boho / Peças únicas e atemporais.",
  "A faixa dupla da home mostra Quadros e espelhos / Renove seu espaço e Vasos e luminárias para sua casa / Aqui tem estilo.",
  "A home lista Ofertas do dia, Achados por menos de R$ 80 e Selecionados para você em Quadros.",
  "Em 28 de dezembro de 2026 a oferta do dia tem 8 produtos. A página diz que a seleção muda amanhã.",
  "A página /produtos lista 69 produtos. A busca por vaso devolve 9.",
  "O rodapé e o contato publicam Jardim Melvi, 653, Praia Grande/SP, (11) 92205-3004 e atendimento@mudateca.com.br, sem CNPJ.",
  "A página /promocoes diz que não há cupom ativo.",
];

export const EMPTY_NOW = [
  "Blog: nenhum artigo publicado.",
  "Mudateca Play: nenhum vídeo publicado.",
  "Promoções: nenhum cupom ativo.",
  "Trabalhe conosco: nenhuma vaga aberta.",
  "Quantidade vendida de cada produto: indisponível.",
  "Lista de clientes e pedidos: indisponível neste documento.",
  "Login com Google e Facebook: em 18 de dezembro de 2026 os botões apareciam com o aviso de que falta a chave. A chave desses provedores não foi conferida de novo neste levantamento.",
];

export const CHANNELS = [
  {
    name: "Site https://mudateca.com.br",
    fact: "É o canal publicado. A home, a prateleira, as ofertas, o contato e o checkout estão no ar.",
  },
  {
    name: "WhatsApp e telefone (11) 92205-3004",
    fact: "É o número publicado no contato. O atendimento é de segunda a quinta, das 9h às 18h.",
  },
  {
    name: "E-mail atendimento@mudateca.com.br",
    fact: "É o e-mail publicado no contato. A página diz que a resposta sai em até 1 dia útil.",
  },
  {
    name: "Formulário de contato",
    fact: "As notas de 18 de dezembro de 2026 registram que o formulário só envia quando RESEND_API_KEY existe no Worker. Sem essa chave, a tela diz que a mensagem não foi enviada.",
  },
];

export const SHELVES = [
  {
    name: "Ofertas do dia",
    use: "Usar os 8 produtos do dia, com o preço cortado e o preço anterior. Não chamar o corte de 35%.",
  },
  {
    name: "Menos de R$ 80",
    use: "Usar as peças com venda abaixo de R$ 80. Em 28 de dezembro de 2026 o catálogo tem 17 produtos nessa faixa.",
  },
  {
    name: "Quadros",
    use: "Usar os 4 produtos da faixa: kit 10 porta-retratos 10x15, kit Polaroid, kit 5 molduras A4 e kit 5 molduras A3.",
  },
  {
    name: "Renove seu espaço",
    use: "Usar os 4 quadros e o espelho redondo de 60 cm. A página não anuncia 30% de desconto.",
  },
  {
    name: "Vasos e luminárias",
    use: "Usar os 9 vasos e as 11 luminárias da prateleira. O texto da página fala de luz, cerâmica e plantas; a peça anunciada continua sendo a do catálogo.",
  },
];

export const MESSAGES = [
  "A loja vende objetos decorativos e quadros. A descrição publicada fala de quadros, vasos, esculturas e luminárias, ofertas diárias e frete do anúncio de origem.",
  "Não voltar frases que a loja tirou: Até 40% OFF, A partir de R$ 29, Leve 3 pague 2, frete grátis e prazo de 3 a 5 dias.",
  "Não anunciar cupom enquanto /promocoes disser que não há cupom ativo.",
  "Não anunciar blog, Play ou vaga enquanto essas páginas estiverem vazias.",
  "Não informar CNPJ. A loja não tem esse documento.",
  "Não informar quantidade vendida. Esse número não está disponível.",
];

export const ACTIONS = [
  {
    title: "Manter a home com o que já está publicado",
    text: "O carrossel, a faixa dupla, as ofertas do dia, a faixa abaixo de R$ 80 e a faixa de Quadros já estão no ar. Qualquer peça nova de marketing deve apontar para essas páginas reais.",
  },
  {
    title: "Trocar a conversa com a oferta do dia",
    text: "Todo dia a loja escolhe 8 produtos com corte de cerca de 10% e lucro ainda positivo. O marketing do dia usa essa lista, não uma lista inventada.",
  },
  {
    title: "Atender pelo WhatsApp e pelo e-mail publicados",
    text: "A abordagem usa (11) 92205-3004 e atendimento@mudateca.com.br, no horário de segunda a quinta, das 9h às 18h. Não há outro canal de atendimento publicado.",
  },
  {
    title: "Cobrar o preço da regra da loja",
    text: "O preço de marketing é o da vitrine: custo, frete da origem, custo fixo de R$ 6,00, margem de 120%, taxas de 12%, terminação ,90 e Pix de R$ 0,80 no lucro. Sem frete informado, não anunciar valor de frete.",
  },
  {
    title: "Só publicar conteúdo quando houver peça real",
    text: "Blog e Play estão vazios. Um artigo ou vídeo só entra no plano quando existir na loja. Até lá, o marketing aponta para produto, oferta e contato.",
  },
  {
    title: "Medir só o que a loja já grava",
    text: "Pedido, pagamento e cliente só entram no plano quando o painel da Mudateca mostrar o registro. Enquanto esse número não estiver disponível, o plano não usa meta de venda.",
  },
];

export const UNAVAILABLE = [
  "Vendas da semana, do mês ou por produto: indisponível.",
  "Clientes que já compraram: indisponível.",
  "Seguidores, alcance ou anúncio pago da Mudateca: indisponível. A loja publicada não mostra esses números.",
  "Verba de marketing: indisponível.",
  "Taxa de conversão do site: indisponível.",
];
