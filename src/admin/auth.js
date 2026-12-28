const ADMIN_EMAIL = "miauautomacao@gmail.com";

export { ADMIN_EMAIL };

export async function loadAdminStatus() {
  try {
    const response = await fetch("/forja-api/admin/status", { credentials: "include" });
    if (!response.ok) return { email: ADMIN_EMAIL, passwordSet: false, offline: true };
    return { ...(await response.json()), offline: false };
  } catch {
    return { email: ADMIN_EMAIL, passwordSet: false, offline: true };
  }
}

export async function loadAdminSession() {
  try {
    const response = await fetch("/forja-api/admin/session", { credentials: "include" });
    if (!response.ok) return { ok: false };
    return response.json();
  } catch {
    return { ok: false };
  }
}

export async function loginAdmin(email, password) {
  return postAdmin("/forja-api/admin/login", { email, password }, { ok: false, detail: "O servidor do admin não respondeu." });
}

export async function logoutAdmin() {
  return postAdmin("/forja-api/admin/logout", {}, { ok: false });
}

export async function changeAdminPassword(input) {
  return postAdmin("/forja-api/admin/password", input, { ok: false, detail: "O servidor do admin não respondeu." });
}

async function postAdmin(url, body, fallback) {
  try {
    const response = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return response.json();
  } catch {
    return fallback;
  }
}
