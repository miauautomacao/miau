import { CONNECTORS, emptyState, gateBefore, gateReady, gatesFor, nextStage } from "./data";

const KEY = "miau-forja-v2";

export function jobError(state, input) {
  const front = (state.fronts || []).find((item) => item.id === input.frontId);
  const blob = `${input.title || ""}\n${input.brief || ""}`;
  const blocked = String(state.instagramBlocked || "").trim();
  if (blocked && new RegExp(blocked.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(blob)) {
    return "Essa conta de Instagram está bloqueada nesta operação.";
  }
  if (front?.platform === "Instagram") {
    const handle = String(state.instagramHandle || "").trim();
    if (!handle) return "Conecte a conta de Instagram no .env.forja antes de pedir.";
    if (input.accountId) {
      const account = (state.accounts || []).find((item) => item.id === input.accountId);
      if (!account || account.handle !== handle) return "Instagram só na conta conectada desta operação.";
    }
  }
  if (input.frontId === "tiktok-shop" && /r\$\s*\d|\$\s*\d|€\s*\d|\d+\s*reais|\bpor apenas\b/i.test(blob)) {
    return "O preço não entra no vídeo do TikTok Shop.";
  }
  return "";
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return withGates(JSON.parse(raw));
  } catch {
    /* estado novo */
  }
  const state = emptyState();
  saveState(state);
  return state;
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export async function loadDesk() {
  try {
    const response = await fetch("/forja-api/config");
    if (!response.ok) throw new Error("servidor");
    return await response.json();
  } catch {
    return null;
  }
}

export function applyDesk(state, desk) {
  if (!desk) return state;
  const lanes = (desk.lanes || []).map((lane) => {
    const saved = (state.lanes || []).find((item) => item.id === lane.id);
    return saved ? { ...lane, status: saved.status, detail: saved.detail || lane.detail } : { ...lane };
  });
  return withGates({
    ...state,
    fronts: desk.fronts || [],
    accounts: desk.accounts || [],
    agents: desk.agents || [],
    lanes,
    clipCosts: desk.clipCosts || { dreamina: 0, flow: 0, krea: 0 },
    instagramHandle: desk.instagramHandle || "",
    instagramBlocked: desk.instagramBlocked || "",
  });
}

export function createJobs(state, input) {
  const error = jobError(state, input);
  if (error) return { state, error };
  const count = Math.min(Math.max(Number(input.quantity) || 1, 1), 8);
  const front = (state.fronts || []).find((item) => item.id === input.frontId);
  const fallback = (state.accounts || []).find((item) => item.frontId === front?.id && item.status === "ativa");
  const accountId = input.accountId || fallback?.id || "";
  const jobs = [];
  const approvals = [];
  for (let i = 0; i < count; i += 1) {
    const id = crypto.randomUUID();
    const title = count === 1 ? input.title : `${input.title} (${i + 1}/${count})`;
    jobs.push({
      id,
      frontId: input.frontId,
      title,
      kind: input.kind,
      stage: "pedido",
      agentId: input.agentId,
      accountId,
      brief: input.brief,
      needsHuman: "",
      productUrl: "",
      productId: "",
      productTitle: "",
      anchorTitle: "",
      precheckTaskId: "",
      precheckStatus: "",
      precheckIssues: [],
    });
    for (const gate of gatesFor(input.frontId)) {
      approvals.push({ id: crypto.randomUUID(), jobId: id, gate, status: "pendente", note: "" });
    }
  }
  return {
    state: {
      ...state,
      jobs: [...jobs, ...state.jobs],
      approvals: [...approvals, ...state.approvals],
      events: [{ id: crypto.randomUUID(), message: `Pedido criado: ${input.title}`, at: new Date().toISOString() }, ...state.events],
    },
    error: "",
  };
}

export function advanceJob(state, jobId) {
  const current = state.jobs.find((job) => job.id === jobId);
  if (!current) return { state, error: "Pedido não encontrado" };
  const next = nextStage(current.stage);
  const gate = gateBefore(current.frontId, next);
  if (gate) {
    const approval = state.approvals.find((item) => item.jobId === jobId && item.gate === gate);
    if (!approval || approval.status !== "aprovado") {
      return { state, error: `A etapa ${next} espera a aprovação de ${gate}.` };
    }
  }
  if (current.frontId === "tiktok-shop" && next === "publicacao" && current.precheckStatus !== "SUCCESS") {
    return { state, error: "A publicação do TikTok Shop espera a pré-checagem do vídeo com o produto do link." };
  }
  return {
    state: {
      ...state,
      jobs: state.jobs.map((job) => (job.id === jobId ? { ...job, stage: next, needsHuman: "" } : job)),
      events: [{ id: crypto.randomUUID(), message: `Etapa: ${next}`, at: new Date().toISOString() }, ...state.events],
    },
    message: "Etapa avançada.",
  };
}

export function currentGate(state, jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return null;
  const order = gatesFor(job.frontId);
  return order
    .map((gate) => state.approvals.find((item) => item.jobId === jobId && item.gate === gate))
    .find((item) => item && item.status !== "aprovado") || null;
}

export function decideApproval(state, approvalId, status, note) {
  const approval = state.approvals.find((item) => item.id === approvalId);
  if (!approval) return state;
  const current = currentGate(state, approval.jobId);
  const job = state.jobs.find((item) => item.id === approval.jobId);
  if (!current || current.id !== approvalId || !job || !gateReady(job.stage, approval.gate)) return state;
  if (approval.gate === "precheck" && status === "aprovado" && job.precheckStatus !== "SUCCESS") return state;
  const approvals = state.approvals.map((item) =>
    item.id === approvalId ? { ...item, status, note } : item,
  );
  const jobs = state.jobs.map((item) => {
    if (item.id !== approval.jobId) return item;
    if (status === "recusado") {
      const stage = approval.gate === "tema" || approval.gate === "produto" ? "pesquisa" : "roteiro";
      return { ...item, stage, needsHuman: note || `${approval.gate} recusado. Refazer antes de apresentar de novo.` };
    }
    return item;
  });
  return {
    ...state,
    approvals,
    jobs,
    events: [
      { id: crypto.randomUUID(), message: status === "aprovado" ? `Aprovado: ${approval.gate}` : `Recusado: ${approval.gate}`, at: new Date().toISOString() },
      ...state.events,
    ],
  };
}

export function clipsAvailable(state) {
  const balance = (id) => (state.agents || []).find((agent) => agent.id === id)?.usageUsed || 0;
  const cost = state.clipCosts || {};
  const clips = (id) => (cost[id] > 0 ? Math.floor(balance(id) / cost[id]) : 0);
  return clips("dreamina") + clips("flow") + clips("krea");
}

export function planDay(state) {
  let next = state;
  let created = 0;
  let budget = clipsAvailable(state);
  const coverage = (state.fronts || []).map((front) => {
    const open = next.jobs.filter((job) => job.frontId === front.id && job.stage !== "publicado").length;
    const missing = Math.max(0, Math.min(front.dailyTarget - open, budget));
    if (missing > 0) {
      const result = createJobs(next, {
        frontId: front.id,
        title: `${front.name}: vídeo do dia`,
        kind: "diario",
        brief: front.notes,
        agentId: front.id === "tiktok-shop" ? "openclaw" : "muse",
        accountId: "",
        quantity: missing,
      });
      if (!result.error) {
        next = result.state;
        created += missing;
        budget -= missing;
      }
    }
    const nowOpen = next.jobs.filter((job) => job.frontId === front.id && job.stage !== "publicado").length;
    return { name: front.name, open: nowOpen, target: front.dailyTarget };
  });
  return { state: next, created, coverage, clips: clipsAvailable(next) };
}

function passedGates(job) {
  const order = ["pedido", "pesquisa", "roteiro", "geracao", "qa", "aprovacao", "publicacao", "publicado"];
  const index = order.indexOf(job.stage);
  const gates = gatesFor(job.frontId);
  const passed = new Set();
  if (index >= order.indexOf("roteiro")) {
    if (gates.includes("tema")) passed.add("tema");
    if (gates.includes("produto")) passed.add("produto");
  }
  if (index >= order.indexOf("geracao") && gates.includes("roteiro")) passed.add("roteiro");
  if (index >= order.indexOf("publicacao") && gates.includes("corte")) passed.add("corte");
  if (gates.includes("precheck") && (job.precheckStatus === "SUCCESS" || job.stage === "publicado") && index >= order.indexOf("publicacao")) {
    passed.add("precheck");
  }
  if (index >= order.indexOf("publicado") && gates.includes("publicar")) passed.add("publicar");
  return passed;
}

function withGates(state) {
  const approvals = [...(state.approvals || [])];
  for (const job of state.jobs || []) {
    const passed = passedGates(job);
    for (const gate of gatesFor(job.frontId)) {
      if (!approvals.some((item) => item.jobId === job.id && item.gate === gate)) {
        approvals.push({
          id: crypto.randomUUID(),
          jobId: job.id,
          gate,
          status: passed.has(gate) ? "aprovado" : "pendente",
          note: "",
        });
      }
    }
  }
  const connectors = CONNECTORS.map((item) => {
    const saved = (state.connectors || []).find((row) => row.id === item.id);
    return saved || { id: item.id, status: item.id === "shopee-video" ? "restrita" : "sem chave", detail: "Ainda não sondado neste navegador." };
  });
  return { ...emptyState(), ...state, approvals, connectors };
}

const STOP_REASONS = {
  login: "Login: a faixa parou até você assumir.",
  "2fa": "2FA: a faixa parou até você assumir.",
  anexo: "Anexo manual de referência: a faixa parou até você assumir.",
};

export function stopLane(state, laneId, reason) {
  const detail = STOP_REASONS[reason] || STOP_REASONS.login;
  return {
    ...state,
    lanes: (state.lanes || []).map((lane) => (lane.id === laneId ? { ...lane, status: "precisa", detail } : lane)),
    events: [{ id: crypto.randomUUID(), message: detail, at: new Date().toISOString() }, ...state.events],
  };
}

export function resumeLane(state, laneId) {
  return {
    ...state,
    lanes: (state.lanes || []).map((lane) =>
      lane.id === laneId ? { ...lane, status: "ocioso", detail: "Faixa liberada. O agente pode seguir." } : lane,
    ),
    events: [{ id: crypto.randomUUID(), message: "Faixa assumida e liberada.", at: new Date().toISOString() }, ...state.events],
  };
}

export async function dispatchJob(state, jobId, agentId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return { state, message: "Pedido não encontrado" };
  const lane = (state.lanes || []).find((item) => item.agentId === agentId && item.status === "precisa");
  if (lane) {
    const detail = `${lane.label} está parada. ${lane.detail}`;
    return {
      state: {
        ...state,
        jobs: state.jobs.map((item) => (item.id === jobId ? { ...item, needsHuman: detail } : item)),
        events: [{ id: crypto.randomUUID(), message: detail, at: new Date().toISOString() }, ...state.events],
      },
      message: detail,
    };
  }
  let result = { accepted: false, detail: "O servidor da Forja não respondeu. O pedido permanece na fila." };
  try {
    const response = await fetch("/forja-api/dispatch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: job.id,
        agentId,
        frontId: job.frontId,
        title: job.title,
        brief: job.brief,
      }),
    });
    result = await response.json();
  } catch {
    /* o pedido fica na fila */
  }
  const detail = result.detail || "O pedido permanece na fila.";
  return {
    state: {
      ...state,
      jobs: state.jobs.map((item) =>
        item.id === jobId
          ? {
              ...item,
              agentId,
              stage: result.accepted && item.stage === "pedido" ? "pesquisa" : item.stage,
              needsHuman: result.accepted ? "" : detail,
            }
          : item,
      ),
      events: [{ id: crypto.randomUUID(), message: detail, at: new Date().toISOString() }, ...state.events],
    },
    message: detail,
  };
}

export async function probeConnectors(state) {
  try {
    const response = await fetch("/forja-api/connectors");
    if (!response.ok) throw new Error("servidor");
    const payload = await response.json();
    const rows = Array.isArray(payload.connectors) ? payload.connectors : [];
    return {
      ...state,
      connectors: CONNECTORS.map((item) => {
        const row = rows.find((connector) => connector.id === item.id);
        const saved = (state.connectors || []).find((connector) => connector.id === item.id);
        return row
          ? { id: item.id, status: row.status, detail: row.detail }
          : saved || { id: item.id, status: item.id === "shopee-video" ? "restrita" : "sem chave", detail: "Ainda não sondado neste navegador." };
      }),
      events: [{ id: crypto.randomUUID(), message: "Sondagem concluída no servidor da Forja.", at: new Date().toISOString() }, ...state.events],
    };
  } catch {
    return {
      ...state,
      connectors: CONNECTORS.map((item) => ({
        id: item.id,
        status: item.id === "shopee-video" ? "restrita" : "sem chave",
        detail: "O servidor da Forja não respondeu. A chave continua fora deste navegador.",
      })),
      events: [{ id: crypto.randomUUID(), message: "Sondagem sem servidor. Conectores seguem sem chave.", at: new Date().toISOString() }, ...state.events],
    };
  }
}

export async function saveShopeeAffiliate(state, input) {
  const result = await forjaPost("/forja-api/shopee/affiliate", { appId: input.appId, secret: input.secret }, {
    saved: false,
    detail: "O servidor da Forja não respondeu. O Secret ficou fora deste navegador.",
  });
  const next = result.saved ? await probeConnectors(state) : state;
  return {
    state: {
      ...next,
      events: [{ id: crypto.randomUUID(), message: result.detail, at: new Date().toISOString() }, ...next.events],
    },
    message: result.detail,
  };
}

export function searchShopeeOffers(keyword) {
  return forjaPost("/forja-api/shopee/offers", { keyword }, { ok: false, detail: "O servidor da Forja não respondeu.", offers: [] });
}

export function makeShopeeLink(originUrl, tracking) {
  return forjaPost("/forja-api/shopee/link", { originUrl, subIds: tracking }, { ok: false, detail: "O servidor da Forja não respondeu." });
}

export function readShopeeReport() {
  return forjaPost("/forja-api/shopee/report", { days: 7 }, { ok: false, detail: "O servidor da Forja não respondeu.", rows: [] });
}

export async function saveTiktokShopKeys(state, input) {
  const result = await forjaPost("/forja-api/tiktok-shop/keys", input, {
    saved: false,
    detail: "O servidor da Forja não respondeu. As chaves ficaram fora deste navegador.",
  });
  const next = result.saved ? await probeConnectors(state) : state;
  return {
    state: {
      ...next,
      events: [{ id: crypto.randomUUID(), message: result.detail, at: new Date().toISOString() }, ...next.events],
    },
    message: result.detail,
  };
}

export async function startTiktokPrecheck(state, jobId, input) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return { state, message: "Pedido não encontrado." };
  const form = new FormData();
  form.set("productUrl", input.productUrl);
  form.set("anchorTitle", input.anchorTitle);
  form.set("video", input.video);
  let result = { ok: false, detail: "O servidor da Forja não respondeu." };
  try {
    const response = await fetch("/forja-api/tiktok-shop/precheck/start", { method: "POST", body: form });
    result = await response.json();
  } catch {
    /* o pedido permanece sem pré-checagem */
  }
  return applyPrecheck(state, jobId, input, result);
}

export async function refreshTiktokPrecheck(state, jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job?.precheckTaskId) return { state, message: "Este pedido ainda não tem pré-checagem." };
  const result = await forjaPost("/forja-api/tiktok-shop/precheck", { taskId: job.precheckTaskId }, {
    ok: false,
    detail: "O servidor da Forja não respondeu.",
  });
  return applyPrecheck(state, jobId, { productUrl: job.productUrl, anchorTitle: job.anchorTitle }, result);
}

function applyPrecheck(state, jobId, input, result) {
  const status = result.status || (result.ok ? "PROCESSING" : "");
  const jobs = state.jobs.map((job) =>
    job.id === jobId
      ? {
          ...job,
          productUrl: input.productUrl || job.productUrl,
          anchorTitle: input.anchorTitle || job.anchorTitle,
          productId: result.productId || job.productId,
          productTitle: result.productTitle || job.productTitle,
          precheckTaskId: result.taskId || job.precheckTaskId,
          precheckStatus: status || job.precheckStatus,
          precheckIssues: result.issues || job.precheckIssues || [],
          needsHuman: status === "FAIL" ? result.detail : job.needsHuman,
        }
      : job,
  );
  return {
    state: {
      ...state,
      jobs,
      events: [{ id: crypto.randomUUID(), message: result.detail, at: new Date().toISOString() }, ...state.events],
    },
    message: result.detail,
  };
}

export async function loadAgents() {
  try {
    const response = await fetch("/forja-api/agents");
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload.agents) ? payload.agents : [];
  } catch {
    return [];
  }
}

export function saveConnectedAgent(input) {
  return forjaPost("/forja-api/agents", input, { saved: false, detail: "O servidor da Forja não respondeu. A chave ficou fora deste navegador.", agents: [] });
}

export function removeConnectedAgent(id) {
  return forjaPost("/forja-api/agents/remove", { id }, { saved: false, detail: "O servidor da Forja não respondeu.", agents: [] });
}

export function chatWithAgents(input) {
  return forjaPost("/forja-api/agents/chat", input, { ok: false, detail: "O servidor da Forja não respondeu.", replies: [] });
}

export async function loadMetaProfiles() {
  try {
    const response = await fetch("/forja-api/meta/profiles");
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload.profiles) ? payload.profiles : [];
  } catch {
    return [];
  }
}

export function saveMetaProfile(input) {
  return forjaPost("/forja-api/meta/profiles", input, { saved: false, detail: "O servidor da Forja não respondeu. O token ficou fora deste celular.", profiles: [] });
}

export function removeMetaProfile(id) {
  return forjaPost("/forja-api/meta/profiles/remove", { id }, { saved: false, detail: "O servidor da Forja não respondeu.", profiles: [] });
}

export function loadMetaInbox(id) {
  return forjaPost("/forja-api/meta/inbox", { id }, { ok: false, detail: "O servidor da Forja não respondeu.", messages: [] });
}

async function forjaPost(path, body, fallback) {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) return fallback;
    return await response.json();
  } catch {
    return fallback;
  }
}
