import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const STORE = resolve(process.cwd(), ".forja-agents.json");

export function listPublicAgents() {
  return allAgents().map(publicAgent);
}

export function saveAgent(body) {
  const name = cleanText(body?.name, 40);
  const url = cleanUrl(body?.url);
  const key = cleanSecret(body?.key, 400);
  const model = cleanText(body?.model, 80) || "muse-spark";
  const browser = Boolean(body?.browser);
  const kind = cleanKind(body?.kind, name, model);
  if (!name || !url || !key) {
    return { saved: false, detail: "Informe nome, URL e chave do agente." };
  }
  const agents = readStore();
  const sameUrl = allAgents().find((item) => item.url === url && item.kind === kind);
  const id = cleanId(body?.id) || sameUrl?.id || uniqueAgentId(name, kind);
  const next = agents.filter((item) => item.id !== id);
  next.push({ id, name, url, key, model, browser, kind });
  writeStore(next);
  if (id === "muse") {
    process.env.FORJA_MUSE_URL = url;
    process.env.FORJA_MUSE_KEY = key;
  }
  return { saved: true, id, detail: `${name} ficou conectado no servidor. A chave não volta para o navegador.`, agents: listPublicAgents() };
}

export function removeAgent(body) {
  const id = cleanId(body?.id);
  if (!id) return { saved: false, detail: "Agente inválido.", agents: listPublicAgents() };
  writeStore(readStore().filter((item) => item.id !== id));
  if (id === "muse") {
    delete process.env.FORJA_MUSE_URL;
    delete process.env.FORJA_MUSE_KEY;
  }
  return { saved: true, detail: "Agente removido deste servidor.", agents: listPublicAgents(), clearedMuse: id === "muse" };
}

export async function chatWithAgents(body) {
  const message = cleanText(body?.message, 4000);
  const history = Array.isArray(body?.history) ? body.history.slice(-12) : [];
  const ids = Array.isArray(body?.agentIds) ? body.agentIds.map(cleanId).filter(Boolean) : [];
  if (!message) return { ok: false, detail: "Escreva a mensagem.", replies: [] };
  const agents = allAgents().filter((item) => !ids.length || ids.includes(item.id));
  if (!agents.length) return { ok: false, detail: "Conecte pelo menos um agente para conversar.", replies: [] };
  const replies = [];
  for (const agent of agents) {
    replies.push(await askAgent(agent, message, history, body?.check, body?.profile));
  }
  return { ok: true, detail: "Respostas dos agentes conectados.", replies };
}

export function museStatus() {
  const muses = allAgents().filter((item) => item.kind === "muse" || item.id === "muse" || item.id.startsWith("muse-"));
  if (!muses.length) {
    return { id: "muse", status: "sem chave", detail: "Conecte o app Muse com URL e chave. A chave fica neste servidor." };
  }
  return { id: "muse", status: "pronta", detail: `${muses.length} chat${muses.length > 1 ? "s" : ""} do Muse conectado${muses.length > 1 ? "s" : ""} neste servidor.` };
}

function allAgents() {
  const stored = readStore();
  const seeded = [
    envAgent("muse", "Muse", "FORJA_MUSE_URL", "FORJA_MUSE_KEY", process.env.FORJA_MUSE_MODEL || "muse-spark", true),
    envAgent("hermes", "Hermes", "FORJA_HERMES_URL", "FORJA_HERMES_KEY", "hermes", false),
    envAgent("openclaw", "OpenClaw", "FORJA_OPENCLAW_URL", "FORJA_OPENCLAW_TOKEN", "openclaw/main", true),
  ].filter(Boolean);
  const byId = new Map(seeded.map((item) => [item.id, item]));
  for (const item of stored) byId.set(item.id, item);
  return [...byId.values()];
}

function envAgent(id, name, urlKey, secretKey, model, browser) {
  const url = cleanUrl(process.env[urlKey]);
  const key = cleanSecret(process.env[secretKey], 400);
  if (!url || !key) return null;
  return { id, name, url, key, model, browser, kind: id === "muse" || id.startsWith("muse-") ? "muse" : "ai" };
}

async function askAgent(agent, message, history, check, profile) {
  const profileLine = profile?.handle
    ? `Perfil Meta ativo: @${String(profile.handle).replace(/^@/, "")} (${profile.network || "meta"}). Trabalhe só neste perfil.`
    : "";
  const prompt = check
    ? [
        "Faça a checagem deste pedido. Não publique.",
        "Confira se o vídeo e o texto batem com o produto do link.",
        "Aponte risco de penalidade, preço no vídeo e divergência do anúncio.",
        profileLine,
        message,
      ].filter(Boolean).join("\n")
    : [profileLine, message].filter(Boolean).join("\n");
  const messages = [
    { role: "system", content: "Você é um agente da MIAU. Responda em português. Não publique nada sem aprovação." },
    ...history
      .filter((item) => item?.role === "user" || item?.role === "assistant")
      .map((item) => ({ role: item.role, content: cleanText(item.content, 4000) })),
    { role: "user", content: prompt },
  ];
  try {
    const chat = await postJson(joinUrl(agent.url, "/v1/chat/completions"), agent.key, {
      model: agent.model,
      messages,
    });
    const text = chat?.choices?.[0]?.message?.content;
    if (text) return { id: agent.id, name: agent.name, ok: true, text: String(text) };
    if (agent.id === "hermes") {
      const run = await postJson(joinUrl(agent.url, "/v1/runs"), agent.key, { input: prompt });
      return { id: agent.id, name: agent.name, ok: true, text: String(run?.output || run?.detail || "Hermes recebeu a mensagem.") };
    }
    return { id: agent.id, name: agent.name, ok: false, text: `${agent.name} respondeu sem texto.` };
  } catch {
    return { id: agent.id, name: agent.name, ok: false, text: `${agent.name} não respondeu. Confira a URL e a chave no servidor.` };
  }
}

async function postJson(url, token, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("recusou");
  return response.json();
}

function publicAgent(agent) {
  return {
    id: agent.id,
    name: agent.name,
    model: agent.model,
    browser: Boolean(agent.browser),
    kind: agent.kind || (agent.id === "muse" || String(agent.id).startsWith("muse-") ? "muse" : "ai"),
    status: "pronta",
  };
}

function uniqueAgentId(name, kind) {
  const taken = new Set(allAgents().map((item) => item.id));
  let base = slug(name);
  if (kind === "muse" && !base.startsWith("muse")) base = `muse-${base}`.slice(0, 40);
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`.slice(0, 40);
}

function cleanKind(value, name, model) {
  const kind = String(value || "").trim().toLowerCase();
  if (kind === "muse" || kind === "ai") return kind;
  if (/muse/i.test(`${name} ${model}`)) return "muse";
  return "ai";
}

function readStore() {
  try {
    const data = JSON.parse(readFileSync(STORE, "utf8"));
    return Array.isArray(data)
      ? data
          .filter((item) => item?.id && item?.url && item?.key)
          .map((item) => ({ ...item, kind: item.kind || (item.id === "muse" || String(item.id).startsWith("muse-") ? "muse" : "ai") }))
      : [];
  } catch {
    return [];
  }
}

function writeStore(agents) {
  writeFileSync(STORE, `${JSON.stringify(agents, null, 2)}\n`, "utf8");
}

function joinUrl(base, path) {
  return `${String(base).replace(/\/$/, "")}${path}`;
}

function cleanUrl(value) {
  try {
    const url = new URL(String(value || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

function cleanSecret(value, max) {
  const text = String(value || "").trim();
  if (!text || text.length > max || /[\r\n]/.test(text)) return "";
  return text;
}

function cleanText(value, max) {
  return String(value || "").trim().slice(0, max);
}

function cleanId(value) {
  const id = String(value || "").trim().toLowerCase();
  return /^[a-z0-9-]{2,40}$/.test(id) ? id : "";
}

function slug(value) {
  const id = String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return id || `agente-${Date.now()}`;
}
