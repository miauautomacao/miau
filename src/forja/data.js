import bilibili from "./specs/bilibili-canal.md?raw";
import kiwify from "./specs/kiwify-instagram.md?raw";
import prika from "./specs/prika.md?raw";
import escola from "./specs/prompt-escola-ia.md?raw";
import serie from "./specs/serie-comparativo-ias.md?raw";
import tiktok from "./specs/tiktok-shop.md?raw";

export const SPECS = [
  { id: "tiktok-shop", title: "TikTok Shop @bkarlnachadinhos", text: tiktok },
  { id: "kiwify-instagram", title: "Kiwify / Instagram @ia.que.vende.videos", text: kiwify },
  { id: "prompt-escola-ia", title: "Prompt mestre Escola da IA", text: escola },
  { id: "bilibili-canal", title: "Produção do canal no Bilibili", text: bilibili },
  { id: "serie-comparativo-ias", title: "Série comparativo de IAs", text: serie },
  { id: "prika", title: "Vídeos da Prika", text: prika },
];

export const FRONTS = [
  { id: "tiktok-shop", name: "TikTok Shop", platform: "TikTok", account: "@bkarlnachadinhos", format: "Vertical 9:16, 23–28 s, âncora do produto", dailyTarget: 2, notes: "Publicar só com produto na vitrine e carrinho laranja. Sem preço no vídeo." },
  { id: "kiwify", name: "Instagram Kiwify", platform: "Instagram", account: "@ia.que.vende.videos", format: "Reels de venda e novela Ela Não Existe", dailyTarget: 1, notes: "Somente a conta de marca. #publi. Corte aprovado antes de publicar." },
  { id: "bilibili", name: "Bilibili", platform: "Bilibili", account: "Canal de IA aplicada", format: "16:9, série ZH + EN, ~5 min", dailyTarget: 2, notes: "Travas: tema, roteiro, corte final, publicar." },
  { id: "prika", name: "Prika", platform: "TikTok", account: "Conta Prika", format: "Vertical, personagem consistente", dailyTarget: 1, notes: "Inventário e micro-passos antes de gerar. Clipe estático é reprovado." },
  { id: "youtube", name: "YouTube", platform: "YouTube", account: "Canal a conectar", format: "Shorts 9:16 e vídeos longos 16:9", dailyTarget: 1, notes: "Mesma forja de roteiro e QA." },
  { id: "reels", name: "Reels e novelas", platform: "Instagram", account: "@ia.que.vende.videos", format: "Reels, propaganda e novela", dailyTarget: 1, notes: "Somente @ia.que.vende.videos. Gancho, cliffhanger e CTA em cena." },
];

export const ACCOUNTS = [
  { id: "tt-shop", platform: "TikTok", handle: "@bkarlnachadinhos", frontId: "tiktok-shop", role: "Afiliado TikTok Shop", status: "ativa" },
  { id: "ig-kiwify", platform: "Instagram", handle: "@ia.que.vende.videos", frontId: "kiwify", role: "Marca Kiwify", status: "ativa" },
  { id: "bili", platform: "Bilibili", handle: "Canal de IA aplicada", frontId: "bilibili", role: "Canal principal", status: "ativa" },
  { id: "tt-prika", platform: "TikTok", handle: "Conta Prika", frontId: "prika", role: "Personagem", status: "ativa" },
  { id: "yt", platform: "YouTube", handle: "Canal a conectar", frontId: "youtube", role: "Shorts e longos", status: "ativa" },
  { id: "ig-reels", platform: "Instagram", handle: "@ia.que.vende.videos", frontId: "reels", role: "Reels e novelas", status: "ativa" },
];

export const AGENTS = [
  { id: "muse", name: "Muse", role: "Geração de vídeo e tarefas no navegador", status: "sem chave", currentTask: "", usageLabel: "Limite semanal", usageUsed: 0, usageUnit: "tokens" },
  { id: "hermes", name: "Hermes", role: "Orquestra tarefas, memória e ferramentas", status: "sem chave", currentTask: "", usageLabel: "Tokens da sessão", usageUsed: 0, usageUnit: "tokens" },
  { id: "openclaw", name: "OpenClaw", role: "Opera o navegador nas contas já abertas", status: "sem chave", currentTask: "", usageLabel: "Sessões ativas", usageUsed: 0, usageUnit: "sessões" },
  { id: "dreamina", name: "Dreamina", role: "Clipes verticais com referência de imagem", status: "atencao", currentTask: "Saldo baixo: 20 créditos em 18/12", usageLabel: "Saldo Dreamina", usageUsed: 20, usageUnit: "créditos" },
  { id: "flow", name: "Google Flow", role: "Clipes verticais 9:16", status: "ocioso", currentTask: "", usageLabel: "Saldo do dia no Flow", usageUsed: 50, usageUnit: "créditos" },
  { id: "krea", name: "Krea", role: "Reserva quando Muse e Dreamina estão sem crédito", status: "ocioso", currentTask: "", usageLabel: "Créditos diários", usageUsed: 0, usageUnit: "créditos" },
  { id: "creatok", name: "CreatOK", role: "Publica no TikTok Shop com produto vinculado", status: "sem chave", currentTask: "", usageLabel: "Publicações do dia", usageUsed: 0, usageUnit: "posts" },
  { id: "montagem", name: "Montagem", role: "Monta, legenda e faz QA", status: "ocioso", currentTask: "", usageLabel: "Cortes do dia", usageUsed: 0, usageUnit: "cortes" },
];

export const LANES = [
  { id: "muse-cloud", agentId: "muse", label: "Muse, navegador na nuvem", mode: "nuvem", status: "ocioso", detail: "O Muse trabalha no computador dele e pede confirmação nas ações importantes.", url: "https://muse.ai" },
  { id: "muse-chrome", agentId: "muse", label: "Muse, seu Chrome", mode: "chrome", status: "ocioso", detail: "A extensão usa as contas já abertas, só nas abas do grupo do Muse.", url: "" },
  { id: "openclaw", agentId: "openclaw", label: "OpenClaw, Chrome conectado", mode: "chrome", status: "precisa", detail: "Login, 2FA e anexo manual de referência param a faixa até você assumir.", url: "" },
  { id: "dreamina", agentId: "dreamina", label: "Dreamina no Chrome", mode: "chrome", status: "precisa", detail: "A foto de referência precisa ser anexada por você no + de Referência.", url: "https://dreamina.capcut.com" },
];

export const CONNECTORS = [
  { id: "hermes", name: "Hermes", secret: "URL e chave da API do Hermes", how: "O servidor do Hermes precisa estar acessível. A chave fica fora do navegador." },
  { id: "openclaw", name: "OpenClaw", secret: "URL e token do Gateway", how: "O Gateway lista sessões e recebe tarefas no navegador." },
  { id: "creatok", name: "CreatOK", secret: "Chave da organização", how: "Publicação com âncora só depois da aprovação." },
  { id: "muse", name: "Muse", secret: "Sem chave", how: "O Muse entra pela faixa de navegador. O pedido fica pronto para ele executar." },
  { id: "shopee-affiliate", name: "Shopee Afiliados", secret: "AppId e Secret de Abrir API", how: "Busca oferta com a comissão exata, gera link curto com rastreio e lê cliques e comissões. Não publica vídeo." },
  { id: "shopee-video", name: "Shopee Vídeo", secret: "Open Platform", how: "Publicar Shopee Vídeo de afiliada por API fica com parceiro ou MCN aprovado. A afiliada comum no Brasil não ativa isso sozinha. A postagem segue na faixa do celular, depois da aprovação." },
];

export function gatesFor(frontId) {
  if (frontId === "bilibili") return ["tema", "roteiro", "corte", "publicar"];
  if (frontId === "tiktok-shop") return ["produto", "publicar"];
  return ["roteiro", "corte", "publicar"];
}

export function gateReady(stage, gate) {
  if (gate === "tema" || gate === "produto") return stage === "pedido" || stage === "pesquisa";
  if (gate === "roteiro") return stage === "roteiro";
  if (gate === "corte") return stage === "qa" || stage === "aprovacao";
  if (gate === "publicar") return stage === "publicacao";
  return false;
}

export function gateBefore(frontId, nextStageName) {
  const gates = gatesFor(frontId);
  if (nextStageName === "roteiro") {
    if (gates.includes("tema")) return "tema";
    if (gates.includes("produto")) return "produto";
    return "";
  }
  if (nextStageName === "geracao" && gates.includes("roteiro")) return "roteiro";
  if (nextStageName === "publicacao" && gates.includes("corte")) return "corte";
  if (nextStageName === "publicado") return "publicar";
  return "";
}

const STAGES = ["pedido", "pesquisa", "roteiro", "geracao", "qa", "aprovacao", "publicacao", "publicado"];

export function nextStage(stage) {
  const index = STAGES.indexOf(stage);
  return index >= 0 && index < STAGES.length - 1 ? STAGES[index + 1] : stage;
}

export function seedState() {
  const jobs = [
    job("bilibili", "Episódio 1 ZH: o mapa assistente, modelo ou plataforma", "serie", "aprovacao", "montagem", "bili", "Scorecard no fechamento. Aprovação do corte antes de publicar.", "corte"),
    job("bilibili", "Episódio 1 EN: Assistant, Model or Platform?", "serie", "roteiro", "hermes", "bili", "Mesmo roteiro, narração em inglês.", "roteiro"),
    job("kiwify", "Novela Ela Não Existe, episódio 1", "novela", "aprovacao", "muse", "ig-kiwify", "Publicar só em @ia.que.vende.videos depois do aprovado.", "corte"),
    job("tiktok-shop", "Próximo achadinho da fila, com âncora", "shop", "pesquisa", "openclaw", "tt-shop", "Confirmar o anúncio real. Sem preço no vídeo.", "produto"),
    job("prika", "Prika: próximo vídeo com inventário fechado", "personagem", "pedido", "muse", "tt-prika", "Mapear objetos antes de gerar.", "roteiro"),
  ];
  return {
    jobs: jobs.map((item) => item.job),
    approvals: jobs.flatMap((item) => item.approvals),
    events: jobs.map((item) => ({ id: crypto.randomUUID(), message: `Pedido de exemplo aberto: ${item.job.title}`, at: new Date().toISOString() })),
    connectors: CONNECTORS.map((item) => ({ id: item.id, status: "sem chave", detail: "Ainda não sondado neste navegador." })),
    lanes: LANES.map((item) => ({ ...item })),
  };
}

function job(front, title, kind, stage, agent, account, brief, currentGate) {
  const id = crypto.randomUUID();
  const gates = gatesFor(front);
  const current = gates.indexOf(currentGate);
  return {
    job: { id, frontId: front, title, kind, stage, agentId: agent, accountId: account, brief, needsHuman: "" },
    approvals: gates.map((gate, index) => ({
      id: crypto.randomUUID(),
      jobId: id,
      gate,
      status: index < current ? "aprovado" : "pendente",
      note: "",
    })),
  };
}
