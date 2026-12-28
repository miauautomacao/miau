import { listPublicAgents } from "./agents.mjs";

const EMPTY_ACCOUNT = "Conta ainda não conectada";

export function deskConfig() {
  const accounts = [
    account("tt-shop", "TikTok", "FORJA_ACCOUNT_TIKTOK_SHOP", "tiktok-shop", "Afiliado TikTok Shop"),
    account("ig-kiwify", "Instagram", "FORJA_ACCOUNT_INSTAGRAM", "kiwify", "Instagram"),
    account("ig-reels", "Instagram", "FORJA_ACCOUNT_REELS", "reels", "Reels e novelas"),
    account("bili", "Bilibili", "FORJA_ACCOUNT_BILIBILI", "bilibili", "Canal"),
    account("tt-prika", "TikTok", "FORJA_ACCOUNT_PRIKA", "prika", "Personagem"),
    account("yt", "YouTube", "FORJA_ACCOUNT_YOUTUBE", "youtube", "Shorts e longos"),
    account("shopee", "Shopee", "FORJA_ACCOUNT_SHOPEE", "shopee", "Afiliado Shopee"),
  ];
  const handle = (frontId) => accounts.find((item) => item.frontId === frontId)?.handle || EMPTY_ACCOUNT;
  return {
    instagramHandle: env("FORJA_ACCOUNT_INSTAGRAM") || env("FORJA_ACCOUNT_REELS"),
    instagramBlocked: env("FORJA_INSTAGRAM_BLOCKED"),
    clipCosts: {
      dreamina: numberEnv("FORJA_DREAMINA_CLIP_COST"),
      flow: numberEnv("FORJA_FLOW_CLIP_COST"),
      krea: numberEnv("FORJA_KREA_CLIP_COST"),
    },
    fronts: [
      front("tiktok-shop", "TikTok Shop", "TikTok", handle("tiktok-shop"), "Vertical 9:16, 23–28 s, âncora do produto", "FORJA_TARGET_TIKTOK_SHOP", "Publicar só com produto na vitrine e carrinho laranja. Sem preço no vídeo."),
      front("kiwify", "Instagram", "Instagram", handle("kiwify"), "Reels de venda e novela", "FORJA_TARGET_INSTAGRAM", "Publicar só na conta conectada. Corte aprovado antes de publicar."),
      front("reels", "Reels e novelas", "Instagram", handle("reels"), "Reels, propaganda e novela", "FORJA_TARGET_REELS", "Publicar só na conta conectada. Gancho, cliffhanger e CTA em cena."),
      front("bilibili", "Bilibili", "Bilibili", handle("bilibili"), "16:9, série ZH + EN, ~5 min", "FORJA_TARGET_BILIBILI", "Travas: tema, roteiro, corte final, publicar."),
      front("prika", "Prika", "TikTok", handle("prika"), "Vertical, personagem consistente", "FORJA_TARGET_PRIKA", "Inventário e micro-passos antes de gerar. Clipe estático é reprovado."),
      front("youtube", "YouTube", "YouTube", handle("youtube"), "Shorts 9:16 e vídeos longos 16:9", "FORJA_TARGET_YOUTUBE", "Mesma forja de roteiro e QA."),
    ],
    accounts,
    agents: [
      agent("muse", "Muse", "Geração de vídeo, checagem e conversa", "Limite semanal", "FORJA_MUSE_TOKENS", "tokens", Boolean(env("FORJA_MUSE_URL") && env("FORJA_MUSE_KEY"))),
      agent("hermes", "Hermes", "Orquestra tarefas, memória e ferramentas", "Tokens da sessão", "FORJA_HERMES_TOKENS", "tokens", Boolean(env("FORJA_HERMES_URL") && env("FORJA_HERMES_KEY"))),
      agent("openclaw", "OpenClaw", "Opera o navegador nas contas já abertas", "Sessões ativas", "FORJA_OPENCLAW_SESSIONS", "sessões", Boolean(env("FORJA_OPENCLAW_URL") && env("FORJA_OPENCLAW_TOKEN"))),
      agent("dreamina", "Dreamina", "Clipes verticais com referência de imagem", "Saldo Dreamina", "FORJA_DREAMINA_CREDITS", "créditos", Boolean(env("FORJA_DREAMINA_KEY"))),
      agent("flow", "Google Flow", "Clipes verticais 9:16", "Saldo do dia no Flow", "FORJA_FLOW_CREDITS", "créditos", Boolean(env("FORJA_FLOW_KEY"))),
      agent("krea", "Krea", "Reserva quando Muse e Dreamina estão sem crédito", "Créditos diários", "FORJA_KREA_CREDITS", "créditos", Boolean(env("FORJA_KREA_KEY"))),
      agent("creatok", "CreatOK", "Publica no TikTok Shop com produto vinculado", "Publicações do dia", "FORJA_CREATOK_POSTS", "posts", Boolean(env("FORJA_CREATOK_KEY"))),
      agent("montagem", "Montagem", "Monta, legenda e faz QA", "Cortes do dia", "FORJA_MONTAGEM_CUTS", "cortes", true),
    ],
    lanes: [
      lane("muse-cloud", "muse", "Muse, navegador na nuvem", "nuvem", "O Muse trabalha no computador dele e pede confirmação nas ações importantes.", env("FORJA_MUSE_URL")),
      lane("muse-chrome", "muse", "Muse, seu Chrome", "chrome", "A extensão usa as contas já abertas, só nas abas do grupo do Muse.", ""),
      lane("openclaw", "openclaw", "OpenClaw, Chrome conectado", "chrome", "Login, 2FA e anexo manual de referência param a faixa até você assumir.", env("FORJA_OPENCLAW_URL")),
      lane("dreamina", "dreamina", "Dreamina no Chrome", "chrome", "A foto de referência precisa ser anexada por você no + de Referência.", env("FORJA_DREAMINA_URL")),
      ...listPublicAgents()
        .filter((item) => item.browser && item.id !== "muse" && item.id !== "openclaw")
        .map((item) => lane(`agent-${item.id}`, item.id, `${item.name}, navegador`, "chrome", "Este agente entra na conversa e na faixa do navegador. Login, 2FA e anexo param a faixa até você assumir.", "")),
    ],
  };
}

export function extraConnectors() {
  return [
    keyStatus("muse", env("FORJA_MUSE_URL") && env("FORJA_MUSE_KEY"), "URL e chave do Muse ficam neste servidor."),
    keyStatus("dreamina", env("FORJA_DREAMINA_KEY"), "A chave da Dreamina fica neste servidor."),
    keyStatus("flow", env("FORJA_FLOW_KEY"), "A chave do Flow fica neste servidor."),
    keyStatus("krea", env("FORJA_KREA_KEY"), "A chave da Krea fica neste servidor."),
    keyStatus("instagram", env("FORJA_INSTAGRAM_ACCESS_TOKEN"), "O token do Instagram fica neste servidor."),
    keyStatus("tiktok", env("FORJA_TIKTOK_ACCESS_TOKEN"), "O token do TikTok fica neste servidor."),
    keyStatus("youtube", env("FORJA_YOUTUBE_CLIENT_ID") && env("FORJA_YOUTUBE_CLIENT_SECRET") && env("FORJA_YOUTUBE_REFRESH_TOKEN"), "Cliente e refresh token do YouTube ficam neste servidor."),
    keyStatus("bilibili", env("FORJA_BILIBILI_ACCESS_TOKEN"), "O token do Bilibili fica neste servidor."),
  ];
}

function account(id, platform, key, frontId, role) {
  const handle = env(key);
  return {
    id,
    platform,
    handle: handle || EMPTY_ACCOUNT,
    frontId,
    role,
    status: handle ? "ativa" : "desconectada",
  };
}

function front(id, name, platform, accountHandle, format, targetKey, notes) {
  return { id, name, platform, account: accountHandle, format, dailyTarget: numberEnv(targetKey), notes };
}

function agent(id, name, role, usageLabel, usageKey, usageUnit, ready) {
  const configured = env(usageKey) !== "";
  return {
    id,
    name,
    role,
    status: ready ? "pronta" : configured ? "ocioso" : "sem chave",
    currentTask: "",
    usageLabel,
    usageUsed: numberEnv(usageKey),
    usageUnit,
  };
}

function lane(id, agentId, label, mode, detail, url) {
  return { id, agentId, label, mode, status: "ocioso", detail, url };
}

function keyStatus(id, ready, readyDetail) {
  return {
    id,
    status: ready ? "pronta" : "sem chave",
    detail: ready ? readyDetail : "A chave ainda não está no servidor da Forja.",
  };
}

function env(key) {
  return String(process.env[key] || "").trim();
}

function numberEnv(key) {
  const value = Number(env(key));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
