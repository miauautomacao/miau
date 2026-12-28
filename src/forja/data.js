import bilibili from "./specs/bilibili-canal.md?raw";
import kiwify from "./specs/kiwify-instagram.md?raw";
import prika from "./specs/prika.md?raw";
import escola from "./specs/prompt-escola-ia.md?raw";
import serie from "./specs/serie-comparativo-ias.md?raw";
import tiktok from "./specs/tiktok-shop.md?raw";
import appCelular from "./specs/app-celular.md?raw";

export const SPECS = [
  { id: "app-celular", title: "App de celular", text: appCelular },
  { id: "tiktok-shop", title: "TikTok Shop", text: tiktok },
  { id: "kiwify-instagram", title: "Instagram", text: kiwify },
  { id: "prompt-escola-ia", title: "Prompt mestre Escola da IA", text: escola },
  { id: "bilibili-canal", title: "Produção do canal no Bilibili", text: bilibili },
  { id: "serie-comparativo-ias", title: "Série comparativo de IAs", text: serie },
  { id: "prika", title: "Vídeos da Prika", text: prika },
];

export const CONNECTORS = [
  { id: "hermes", name: "Hermes", secret: "URL e chave da API do Hermes", how: "O servidor do Hermes precisa estar acessível. A chave fica fora do navegador." },
  { id: "openclaw", name: "OpenClaw", secret: "URL e token do Gateway", how: "O Gateway lista sessões e recebe tarefas no navegador." },
  { id: "creatok", name: "CreatOK", secret: "URL e chave da organização", how: "Publicação com âncora só depois da aprovação." },
  { id: "shopee-affiliate", name: "Shopee Afiliados", secret: "AppId e Secret de Abrir API", how: "Busca oferta com a comissão exata, gera link curto com rastreio e lê cliques e comissões. Não publica vídeo." },
  { id: "shopee-video", name: "Shopee Vídeo", secret: "Partner ID e chave da Open Platform", how: "Publicar Shopee Vídeo de afiliada por API fica com parceiro ou MCN aprovado. Sem esse acesso, a postagem segue na faixa do celular, depois da aprovação." },
  { id: "muse", name: "Muse", secret: "URL e chave do Muse", how: "Conecte o app Muse no servidor. Ele entra na conversa e pode fazer a checagem." },
  { id: "dreamina", name: "Dreamina", secret: "Chave da Dreamina", how: "O saldo e a chave ficam no servidor da Forja." },
  { id: "flow", name: "Google Flow", secret: "Chave do Flow", how: "O saldo e a chave ficam no servidor da Forja." },
  { id: "krea", name: "Krea", secret: "Chave da Krea", how: "O saldo e a chave ficam no servidor da Forja." },
  { id: "instagram", name: "Instagram", secret: "Token de acesso", how: "A publicação usa a conta conectada no .env.forja." },
  { id: "tiktok", name: "TikTok", secret: "Token de acesso", how: "A publicação usa a conta conectada no .env.forja." },
  { id: "tiktok-shop", name: "TikTok Shop", secret: "App Key, App Secret e token do criador", how: "A pré-checagem oficial compara o vídeo com o produto do link antes de publicar. Sem resultado limpo, o vídeo não sai." },
  { id: "youtube", name: "YouTube", secret: "Cliente, secret e refresh token", how: "A publicação usa o canal conectado no .env.forja." },
  { id: "bilibili", name: "Bilibili", secret: "Token de acesso", how: "A publicação usa o canal conectado no .env.forja." },
];

export function gatesFor(frontId) {
  if (frontId === "bilibili") return ["tema", "roteiro", "corte", "publicar"];
  if (frontId === "tiktok-shop") return ["produto", "precheck", "publicar"];
  return ["roteiro", "corte", "publicar"];
}

export function gateReady(stage, gate) {
  if (gate === "tema" || gate === "produto") return stage === "pedido" || stage === "pesquisa";
  if (gate === "roteiro") return stage === "roteiro";
  if (gate === "corte" || gate === "precheck") return stage === "qa" || stage === "aprovacao" || stage === "publicacao";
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
  if (nextStageName === "publicacao" && gates.includes("precheck")) return "precheck";
  if (nextStageName === "publicado") return "publicar";
  return "";
}

const STAGES = ["pedido", "pesquisa", "roteiro", "geracao", "qa", "aprovacao", "publicacao", "publicado"];

export function nextStage(stage) {
  const index = STAGES.indexOf(stage);
  return index >= 0 && index < STAGES.length - 1 ? STAGES[index + 1] : stage;
}

export function emptyState() {
  return {
    jobs: [],
    approvals: [],
    events: [],
    connectors: CONNECTORS.map((item) => ({
      id: item.id,
      status: item.id === "shopee-video" ? "restrita" : "sem chave",
      detail: "Ainda não sondado neste navegador.",
    })),
    lanes: [],
    fronts: [],
    accounts: [],
    agents: [],
    clipCosts: { dreamina: 0, flow: 0, krea: 0 },
    instagramHandle: "",
    instagramBlocked: "",
  };
}
