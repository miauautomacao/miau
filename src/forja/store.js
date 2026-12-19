import { FRONTS, nextStage, seedState } from "./data";

const KEY = "miau-forja-v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* estado novo */
  }
  const state = seedState();
  saveState(state);
  return state;
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function createJobs(state, input) {
  const count = Math.min(Math.max(Number(input.quantity) || 1, 1), 8);
  const front = FRONTS.find((item) => item.id === input.frontId);
  const gate = front?.id === "tiktok-shop" ? "produto" : front?.id === "bilibili" ? "tema" : "roteiro";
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
      accountId: input.accountId,
      brief: input.brief,
      needsHuman: "",
    });
    approvals.push({ id: crypto.randomUUID(), jobId: id, gate, status: "pendente", note: "" });
  }
  return {
    ...state,
    jobs: [...jobs, ...state.jobs],
    approvals: [...approvals, ...state.approvals],
    events: [{ id: crypto.randomUUID(), message: `Pedido criado: ${input.title}`, at: new Date().toISOString() }, ...state.events],
  };
}

export function advanceJob(state, jobId) {
  const current = state.jobs.find((job) => job.id === jobId);
  if (!current) return { state, error: "Pedido não encontrado" };
  const next = nextStage(current.stage);
  if (next === "publicacao" || next === "publicado" || current.stage === "aprovacao") {
    const pending = state.approvals.some((item) => item.jobId === jobId && item.status !== "aprovado");
    if (pending) return { state, error: "Publicação bloqueada até a aprovação deste vídeo." };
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

export function decideApproval(state, approvalId, status, note) {
  const approval = state.approvals.find((item) => item.id === approvalId);
  if (!approval) return state;
  const approvals = state.approvals.map((item) =>
    item.id === approvalId ? { ...item, status, note } : item,
  );
  const stillPending = approvals.some((item) => item.jobId === approval.jobId && item.status !== "aprovado");
  const jobs = state.jobs.map((job) => {
    if (job.id !== approval.jobId) return job;
    if (status === "recusado") return { ...job, stage: "roteiro", needsHuman: note || "Corte recusado. Refazer antes de apresentar de novo." };
    if (!stillPending && job.stage === "aprovacao") return { ...job, stage: "publicacao" };
    return job;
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

export function planDay(state) {
  let next = state;
  let created = 0;
  const coverage = FRONTS.map((front) => {
    const open = next.jobs.filter((job) => job.frontId === front.id && job.stage !== "publicado").length;
    const missing = Math.max(0, front.dailyTarget - open);
    if (missing > 0) {
      next = createJobs(next, {
        frontId: front.id,
        title: `${front.name}: vídeo do dia`,
        kind: "diario",
        brief: front.notes,
        agentId: front.id === "tiktok-shop" ? "openclaw" : "muse",
        accountId: "",
        quantity: missing,
      });
      created += missing;
    }
    return { name: front.name, open: open + missing, target: front.dailyTarget };
  });
  return { state: next, created, coverage };
}

export function dispatchJob(state, jobId, agentId) {
  const detail = "O conector ainda não está ligado neste navegador. A tarefa ficou na fila.";
  return {
    ...state,
    jobs: state.jobs.map((job) =>
      job.id === jobId
        ? { ...job, agentId, stage: job.stage === "pedido" ? "pesquisa" : job.stage, needsHuman: detail }
        : job,
    ),
    events: [{ id: crypto.randomUUID(), message: detail, at: new Date().toISOString() }, ...state.events],
  };
}

export function probeConnectors(state) {
  return {
    ...state,
    connectors: state.connectors.map((item) => ({
      ...item,
      status: "sem chave",
      detail: "A chave fica no servidor da MIAU, não neste navegador.",
    })),
    events: [{ id: crypto.randomUUID(), message: "Sondagem concluída. Conectores ainda sem chave.", at: new Date().toISOString() }, ...state.events],
  };
}
