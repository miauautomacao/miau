import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const STORE = resolve(process.cwd(), ".forja-meta.json");
const NETWORKS = new Set(["instagram", "facebook", "whatsapp", "threads"]);

export function listPublicProfiles() {
  return readStore().map(publicProfile);
}

export function saveProfile(body) {
  const name = cleanText(body?.name, 40);
  const handle = cleanHandle(body?.handle);
  const network = NETWORKS.has(String(body?.network || "").toLowerCase()) ? String(body.network).toLowerCase() : "";
  const accountId = cleanText(body?.accountId, 80);
  const token = cleanSecret(body?.token, 800);
  if (!name || !handle || !network) {
    return { saved: false, detail: "Informe nome, rede e perfil da Meta.", profiles: listPublicProfiles() };
  }
  const profiles = readStore();
  const id = cleanId(body?.id) || uniqueId(handle, profiles);
  const previous = profiles.find((item) => item.id === id);
  const next = profiles.filter((item) => item.id !== id);
  next.push({
    id,
    name,
    handle,
    network,
    accountId: accountId || previous?.accountId || "",
    token: token || previous?.token || "",
  });
  writeStore(next);
  return {
    saved: true,
    detail: `${name} entrou na tela de chat. O token fica neste servidor.`,
    profiles: listPublicProfiles(),
  };
}

export function removeProfile(body) {
  const id = cleanId(body?.id);
  if (!id) return { saved: false, detail: "Perfil inválido.", profiles: listPublicProfiles() };
  writeStore(readStore().filter((item) => item.id !== id));
  return { saved: true, detail: "Perfil removido deste servidor.", profiles: listPublicProfiles() };
}

export async function readProfileInbox(body) {
  const id = cleanId(body?.id);
  const profile = readStore().find((item) => item.id === id);
  if (!profile) return { ok: false, detail: "Perfil não encontrado.", messages: [] };
  if (!profile.token) {
    return {
      ok: true,
      detail: "Este perfil já aparece no chat. Cole o token no servidor para ler as mensagens da Meta.",
      messages: [],
    };
  }
  try {
    const url = new URL("https://graph.facebook.com/v21.0/me/conversations");
    url.searchParams.set("fields", "participants,updated_time,messages.limit(12){message,from,created_time}");
    url.searchParams.set("limit", "8");
    if (profile.network === "instagram") url.searchParams.set("platform", "instagram");
    const response = await fetch(url, { headers: { Authorization: `Bearer ${profile.token}` } });
    const payload = await response.json();
    if (!response.ok) {
      return { ok: false, detail: "A Meta recusou a leitura deste perfil. Confira o token no servidor.", messages: [] };
    }
    const messages = [];
    for (const thread of payload.data || []) {
      for (const item of thread.messages?.data || []) {
        messages.push({
          id: item.id || crypto.randomUUID(),
          from: item.from?.name || item.from?.username || profile.handle,
          text: item.message || "",
          at: item.created_time || thread.updated_time || "",
        });
      }
    }
    return {
      ok: true,
      detail: messages.length ? "Mensagens deste perfil da Meta." : "Este perfil ainda não tem mensagens novas.",
      messages: messages.slice(0, 24),
    };
  } catch {
    return { ok: false, detail: "Não foi possível ler as mensagens deste perfil agora.", messages: [] };
  }
}

export function profileContext(id) {
  const profile = readStore().find((item) => item.id === cleanId(id));
  if (!profile) return null;
  return { id: profile.id, name: profile.name, handle: profile.handle, network: profile.network };
}

function publicProfile(profile) {
  return {
    id: profile.id,
    name: profile.name,
    handle: profile.handle,
    network: profile.network,
    accountId: profile.accountId || "",
    status: profile.token ? "pronta" : "sem token",
  };
}

function readStore() {
  try {
    const data = JSON.parse(readFileSync(STORE, "utf8"));
    return Array.isArray(data) ? data.filter((item) => item?.id && item?.handle && item?.network) : [];
  } catch {
    return [];
  }
}

function writeStore(profiles) {
  writeFileSync(STORE, `${JSON.stringify(profiles, null, 2)}\n`, "utf8");
}

function uniqueId(handle, profiles) {
  const base = slug(handle) || "perfil";
  const taken = new Set(profiles.map((item) => item.id));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`.slice(0, 40);
}

function cleanHandle(value) {
  return String(value || "")
    .trim()
    .replace(/^@/, "")
    .slice(0, 60);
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
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}
