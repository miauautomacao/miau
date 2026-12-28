import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export const ADMIN_EMAIL = "miauautomacao@gmail.com";

const STORE = resolve(process.cwd(), ".forja-admin.json");
const sessions = new Map();

export function adminStatus() {
  const store = readStore();
  return {
    email: ADMIN_EMAIL,
    passwordSet: Boolean(store.hash),
  };
}

export function adminLogin(body) {
  const email = String(body?.email || "").trim().toLowerCase();
  if (email !== ADMIN_EMAIL) {
    return { ok: false, detail: "Este e-mail não entra no admin." };
  }
  const store = readStore();
  if (!store.hash) {
    const token = openSession({ mustChangePassword: true });
    return { ok: true, token, email: ADMIN_EMAIL, mustChangePassword: true };
  }
  const password = String(body?.password || "");
  if (!password || !passwordMatches(password, store)) {
    return { ok: false, detail: "E-mail ou senha incorretos." };
  }
  const token = openSession({ mustChangePassword: Boolean(store.mustChangePassword) });
  return {
    ok: true,
    token,
    email: ADMIN_EMAIL,
    mustChangePassword: Boolean(store.mustChangePassword),
  };
}

export function adminSession(token) {
  const session = sessions.get(token);
  if (!session) return { ok: false, email: "", mustChangePassword: false };
  return { ok: true, email: ADMIN_EMAIL, mustChangePassword: session.mustChangePassword };
}

export function adminLogout(token) {
  if (token) sessions.delete(token);
  return { ok: true };
}

export function adminChangePassword(token, body) {
  const session = sessions.get(token);
  if (!session) return { ok: false, detail: "Entre de novo para alterar a senha." };
  const next = String(body?.next || "");
  const confirm = String(body?.confirm || "");
  if (next.length < 8) return { ok: false, detail: "A senha nova precisa ter pelo menos 8 caracteres." };
  if (next !== confirm) return { ok: false, detail: "A confirmação não confere com a senha nova." };
  const store = readStore();
  if (store.hash && !session.mustChangePassword) {
    const current = String(body?.current || "");
    if (!passwordMatches(current, store)) return { ok: false, detail: "A senha atual não confere." };
  }
  const salt = randomBytes(16).toString("hex");
  writeStore({
    email: ADMIN_EMAIL,
    salt,
    hash: hashPassword(next, salt),
    mustChangePassword: false,
  });
  session.mustChangePassword = false;
  return { ok: true, detail: "Senha atualizada." };
}

export function readSessionToken(request) {
  const header = String(request.headers.authorization || "");
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  const cookie = String(request.headers.cookie || "");
  const match = /(?:^|;\s*)miau_admin_session=([^;]+)/.exec(cookie);
  return match ? decodeURIComponent(match[1]) : "";
}

export function sessionCookie(token) {
  return `miau_admin_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/`;
}

export function clearSessionCookie() {
  return "miau_admin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0";
}

function openSession({ mustChangePassword }) {
  const token = randomBytes(24).toString("hex");
  sessions.set(token, { mustChangePassword });
  return token;
}

function readStore() {
  try {
    const data = JSON.parse(readFileSync(STORE, "utf8"));
    return {
      email: ADMIN_EMAIL,
      salt: String(data.salt || ""),
      hash: String(data.hash || ""),
      mustChangePassword: Boolean(data.mustChangePassword),
    };
  } catch {
    return { email: ADMIN_EMAIL, salt: "", hash: "", mustChangePassword: true };
  }
}

function writeStore(data) {
  writeFileSync(STORE, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function hashPassword(password, salt) {
  return scryptSync(password, salt, 32).toString("hex");
}

function passwordMatches(password, store) {
  if (!store.hash || !store.salt) return false;
  const next = Buffer.from(hashPassword(password, store.salt), "hex");
  const current = Buffer.from(store.hash, "hex");
  return next.length === current.length && timingSafeEqual(next, current);
}
