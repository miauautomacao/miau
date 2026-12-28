import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chatWithAgents, listPublicAgents, museStatus, removeAgent, saveAgent } from "./agents.mjs";
import {
  adminChangePassword,
  adminLogin,
  adminLogout,
  adminSession,
  adminStatus,
  clearSessionCookie,
  readSessionToken,
  sessionCookie,
} from "./admin-auth.mjs";
import { listPublicProfiles, profileContext, readProfileInbox, removeProfile, saveProfile } from "./meta.mjs";
import { deskConfig, extraConnectors } from "./desk.mjs";
import {
  makeShopeeLink,
  readShopeeReport,
  saveShopeeAffiliate,
  searchShopeeOffers,
  shopeeAffiliateStatus,
  shopeeVideoStatus,
} from "./shopee.mjs";
import {
  listShowcaseProducts,
  readTiktokPrecheck,
  saveTiktokShopKeys,
  startTiktokPrecheck,
  tiktokShopStatus,
} from "./tiktok-shop.mjs";

const ENV_PATH = resolve(process.cwd(), ".env.forja");

loadEnvFile(ENV_PATH);

const HOST = process.env.FORJA_HOST || "127.0.0.1";
const PORT = Number(process.env.FORJA_PORT || 8791);

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${HOST}:${PORT}`);
  if (request.method === "GET" && url.pathname === "/health") {
    return send(response, 200, { ok: true, service: "forja", host: HOST, port: PORT });
  }
  if (request.method === "GET" && url.pathname === "/admin/status") {
    return send(response, 200, adminStatus());
  }
  if (request.method === "GET" && url.pathname === "/admin/session") {
    return send(response, 200, adminSession(readSessionToken(request)));
  }
  if (request.method === "POST" && url.pathname === "/admin/login") {
    return post(response, request, (body) => {
      const result = adminLogin(body);
      if (result.ok) {
        send(response, 200, { ok: true, email: result.email, mustChangePassword: result.mustChangePassword }, {
          "Set-Cookie": sessionCookie(result.token),
        });
        return null;
      }
      return { ok: false, detail: result.detail };
    }, { ok: false, detail: "Não foi possível entrar no admin." });
  }
  if (request.method === "POST" && url.pathname === "/admin/logout") {
    adminLogout(readSessionToken(request));
    return send(response, 200, { ok: true }, { "Set-Cookie": clearSessionCookie() });
  }
  if (request.method === "POST" && url.pathname === "/admin/password") {
    return post(response, request, (body) => adminChangePassword(readSessionToken(request), body), {
      ok: false,
      detail: "Não foi possível alterar a senha.",
    });
  }
  if (request.method === "GET" && url.pathname === "/connectors") {
    return send(response, 200, { connectors: await connectorStatus() });
  }
  if (request.method === "GET" && url.pathname === "/config") {
    return send(response, 200, deskConfig());
  }
  if (request.method === "GET" && url.pathname === "/agents") {
    return send(response, 200, { agents: listPublicAgents() });
  }
  if (request.method === "POST" && url.pathname === "/agents") {
    return post(response, request, (body) => {
      const result = saveAgent(body);
      if (result.saved && result.id === "muse") {
        saveEnvValues({
          FORJA_MUSE_URL: String(body.url || "").trim(),
          FORJA_MUSE_KEY: String(body.key || "").trim(),
          FORJA_MUSE_MODEL: String(body.model || "muse-spark").trim(),
        });
      }
      return result;
    }, { saved: false, detail: "Não foi possível conectar o agente." });
  }
  if (request.method === "POST" && url.pathname === "/agents/remove") {
    return post(response, request, (body) => {
      const result = removeAgent(body);
      if (result.clearedMuse) saveEnvValues({ FORJA_MUSE_URL: "", FORJA_MUSE_KEY: "" });
      return result;
    }, { saved: false, detail: "Não foi possível remover o agente." });
  }
  if (request.method === "POST" && url.pathname === "/agents/chat") {
    return post(response, request, (body) => chatWithAgents({ ...body, profile: profileContext(body?.profileId) || body?.profile }), { ok: false, detail: "Pedido de conversa inválido.", replies: [] });
  }
  if (request.method === "GET" && url.pathname === "/meta/profiles") {
    return send(response, 200, { profiles: listPublicProfiles() });
  }
  if (request.method === "POST" && url.pathname === "/meta/profiles") {
    return post(response, request, saveProfile, { saved: false, detail: "Não foi possível guardar o perfil da Meta.", profiles: [] });
  }
  if (request.method === "POST" && url.pathname === "/meta/profiles/remove") {
    return post(response, request, removeProfile, { saved: false, detail: "Não foi possível remover o perfil.", profiles: [] });
  }
  if (request.method === "POST" && url.pathname === "/meta/inbox") {
    return post(response, request, readProfileInbox, { ok: false, detail: "Pedido de mensagens inválido.", messages: [] });
  }
  if (request.method === "POST" && url.pathname === "/dispatch") {
    return post(response, request, dispatchTask, { accepted: false, detail: "Pedido de despacho inválido. A tarefa ficou na fila." });
  }
  if (request.method === "POST" && url.pathname === "/shopee/affiliate") {
    return post(response, request, (body) => saveShopeeAffiliate(body, saveEnvValues), { saved: false, detail: "Não foi possível guardar a API de Afiliados." });
  }
  if (request.method === "POST" && url.pathname === "/shopee/offers") {
    return post(response, request, searchShopeeOffers, { ok: false, detail: "Busca de oferta inválida.", offers: [] });
  }
  if (request.method === "POST" && url.pathname === "/shopee/link") {
    return post(response, request, makeShopeeLink, { ok: false, detail: "Pedido de link inválido." });
  }
  if (request.method === "POST" && url.pathname === "/shopee/report") {
    return post(response, request, readShopeeReport, { ok: false, detail: "Pedido de relatório inválido.", rows: [] });
  }
  if (request.method === "POST" && url.pathname === "/tiktok-shop/keys") {
    return post(response, request, (body) => saveTiktokShopKeys(body, saveEnvValues), { saved: false, detail: "Não foi possível guardar as chaves do TikTok Shop." });
  }
  if (request.method === "GET" && url.pathname === "/tiktok-shop/showcase") {
    return send(response, 200, await listShowcaseProducts());
  }
  if (request.method === "POST" && url.pathname === "/tiktok-shop/precheck") {
    return post(response, request, readTiktokPrecheck, { ok: false, detail: "Pedido de pré-checagem inválido." });
  }
  if (request.method === "POST" && url.pathname === "/tiktok-shop/precheck/start") {
    return startPrecheck(response, request);
  }
  return send(response, 404, { error: "Rota da Forja não encontrada." });
});

server.listen(PORT, HOST, () => {
  console.log(`Forja em http://${HOST}:${PORT}`);
});

async function connectorStatus() {
  return [
    status("hermes", Boolean(process.env.FORJA_HERMES_URL && process.env.FORJA_HERMES_KEY), "URL e chave do Hermes ficam neste servidor."),
    status("openclaw", Boolean(process.env.FORJA_OPENCLAW_URL && process.env.FORJA_OPENCLAW_TOKEN), "URL e token do OpenClaw ficam neste servidor."),
    status("creatok", Boolean(process.env.FORJA_CREATOK_KEY), "A chave do CreatOK fica neste servidor."),
    await tiktokShopStatus(),
    await shopeeAffiliateStatus(),
    shopeeVideoStatus(),
    ...extraConnectors().filter((item) => item.id !== "muse"),
    museStatus(),
  ];
}

function status(id, ready, readyDetail) {
  return {
    id,
    status: ready ? "pronta" : "sem chave",
    detail: ready ? readyDetail : "A chave ainda não está no servidor da Forja.",
  };
}

async function dispatchTask(body) {
  const agentId = body?.agentId === "openclaw" ? "openclaw" : "hermes";
  const prompt = [
    `Frente: ${body?.frontId || ""}`,
    `Pedido: ${body?.title || ""}`,
    body?.brief || "",
    "Não publique. Pare e peça aprovação antes de qualquer publicação.",
  ].join("\n");

  if (agentId === "hermes") {
    if (!process.env.FORJA_HERMES_URL || !process.env.FORJA_HERMES_KEY) {
      return { accepted: false, detail: "Hermes está sem chave. O pedido permanece na fila." };
    }
    return postJson(joinUrl(process.env.FORJA_HERMES_URL, "/v1/runs"), process.env.FORJA_HERMES_KEY, { input: prompt }, "Hermes");
  }

  if (!process.env.FORJA_OPENCLAW_URL || !process.env.FORJA_OPENCLAW_TOKEN) {
    return { accepted: false, detail: "OpenClaw está sem chave. O pedido permanece na fila." };
  }
  return postJson(
    joinUrl(process.env.FORJA_OPENCLAW_URL, "/v1/chat/completions"),
    process.env.FORJA_OPENCLAW_TOKEN,
    { model: "openclaw/main", messages: [{ role: "user", content: prompt }] },
    "OpenClaw",
  );
}

async function postJson(url, token, payload, name) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return { accepted: false, detail: `${name} recusou o despacho. O pedido permanece na fila.` };
    }
    return { accepted: true, detail: `${name} recebeu a tarefa. Publicação continua travada na aprovação.` };
  } catch {
    return { accepted: false, detail: `${name} não respondeu. O pedido permanece na fila.` };
  }
}

function joinUrl(base, path) {
  return `${String(base).replace(/\/$/, "")}${path}`;
}

function saveEnvValues(updates) {
  let lines = [];
  try {
    lines = readFileSync(ENV_PATH, "utf8").split(/\r?\n/);
  } catch {
    lines = ["# Chaves da Forja no PC da MIAU. Não coloque estes valores no navegador."];
  }
  const seen = new Set();
  const next = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return line;
    const index = trimmed.indexOf("=");
    if (index < 1) return line;
    const key = trimmed.slice(0, index).trim();
    if (!(key in updates)) return line;
    seen.add(key);
    return `${key}=${updates[key]}`;
  });
  for (const [key, value] of Object.entries(updates)) {
    if (!seen.has(key)) next.push(`${key}=${value}`);
  }
  writeFileSync(ENV_PATH, `${next.filter((line, index) => line !== "" || index < next.length - 1).join("\n")}\n`, "utf8");
}

async function startPrecheck(response, request) {
  try {
    const form = await readMultipart(request, 105 * 1024 * 1024);
    const result = await startTiktokPrecheck({
      video: form.file?.buffer,
      filename: form.file?.filename,
      mime: form.file?.mime,
      productUrl: form.fields.productUrl,
      anchorTitle: form.fields.anchorTitle,
    });
    return send(response, 200, result);
  } catch {
    return send(response, 400, { ok: false, detail: "Não foi possível ler o vídeo da pré-checagem." });
  }
}

function readMultipart(request, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("grande"));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(parseMultipart(Buffer.concat(chunks), request.headers["content-type"] || ""));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function parseMultipart(buffer, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!match) throw new Error("boundary");
  const boundary = Buffer.from(`--${match[1] || match[2]}`);
  const fields = {};
  let file = null;
  let start = buffer.indexOf(boundary) + boundary.length;
  while (start > boundary.length - 1 && start < buffer.length) {
    if (buffer[start] === 45 && buffer[start + 1] === 45) break;
    if (buffer[start] === 13 && buffer[start + 1] === 10) start += 2;
    const headerEnd = buffer.indexOf("\r\n\r\n", start);
    if (headerEnd < 0) break;
    const headers = buffer.slice(start, headerEnd).toString("utf8");
    const next = buffer.indexOf(boundary, headerEnd + 4);
    if (next < 0) break;
    const body = buffer.slice(headerEnd + 4, next - 2);
    const name = /name="([^"]+)"/.exec(headers)?.[1];
    const filename = /filename="([^"]*)"/.exec(headers)?.[1];
    const mime = /Content-Type:\s*([^\r\n]+)/i.exec(headers)?.[1]?.trim();
    if (filename) file = { filename, mime: mime || "application/octet-stream", buffer: body };
    else if (name) fields[name] = body.toString("utf8");
    start = next + boundary.length;
  }
  return { fields, file };
}

async function post(response, request, handler, fallback) {
  try {
    const body = await readJson(request);
    const result = await handler(body);
    if (result === null) return;
    return send(response, 200, result);
  } catch {
    return send(response, 400, fallback);
  }
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 64000) {
        reject(new Error("grande"));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function send(response, code, body, headers = {}) {
  response.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers,
  });
  response.end(JSON.stringify(body));
}

function loadEnvFile(path) {
  try {
    const text = readFileSync(path, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const index = trimmed.indexOf("=");
      if (index < 1) continue;
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim();
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    /* sem arquivo local */
  }
}
