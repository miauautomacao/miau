import { createHmac } from "node:crypto";

const HOST = "https://open-api.tiktokglobalshop.com";
const VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-msvideo", "video/x-matroska"]);
const MAX_VIDEO = 100 * 1024 * 1024;

export function tiktokShopReady() {
  return Boolean(
    process.env.FORJA_TIKTOK_SHOP_APP_KEY &&
      process.env.FORJA_TIKTOK_SHOP_APP_SECRET &&
      process.env.FORJA_TIKTOK_SHOP_ACCESS_TOKEN,
  );
}

export async function tiktokShopStatus() {
  if (!tiktokShopReady()) {
    return {
      id: "tiktok-shop",
      status: "sem chave",
      detail: "App Key, App Secret e token do criador ficam neste servidor. A pré-checagem compara o vídeo com o produto do link.",
    };
  }
  const probe = await listShowcase(1);
  if (!probe.ok) return { id: "tiktok-shop", status: "falhou", detail: probe.detail };
  return {
    id: "tiktok-shop",
    status: "pronta",
    detail: "A API do TikTok Shop respondeu. A pré-checagem do vídeo com o produto vinculado fica neste servidor.",
  };
}

export function saveTiktokShopKeys(body, saveEnvValues) {
  const appKey = cleanSecret(body?.appKey);
  const appSecret = cleanSecret(body?.appSecret);
  const accessToken = cleanSecret(body?.accessToken, 400);
  if (!appKey || !appSecret || !accessToken) {
    return { saved: false, detail: "Cole App Key, App Secret e o token do criador." };
  }
  saveEnvValues({
    FORJA_TIKTOK_SHOP_APP_KEY: appKey,
    FORJA_TIKTOK_SHOP_APP_SECRET: appSecret,
    FORJA_TIKTOK_SHOP_ACCESS_TOKEN: accessToken,
  });
  process.env.FORJA_TIKTOK_SHOP_APP_KEY = appKey;
  process.env.FORJA_TIKTOK_SHOP_APP_SECRET = appSecret;
  process.env.FORJA_TIKTOK_SHOP_ACCESS_TOKEN = accessToken;
  return { saved: true, detail: "As chaves do TikTok Shop ficaram no servidor. Elas não voltam para o navegador." };
}

export async function listShowcaseProducts() {
  if (!tiktokShopReady()) return { ok: false, detail: "O TikTok Shop ainda está sem chave.", products: [] };
  const products = [];
  let pageToken = "";
  for (let page = 0; page < 20; page += 1) {
    const result = await listShowcase(20, pageToken);
    if (!result.ok) return { ok: false, detail: result.detail, products: [] };
    products.push(...result.products);
    if (!result.nextPageToken) break;
    pageToken = result.nextPageToken;
  }
  return { ok: true, detail: products.length ? "Produtos da vitrine." : "A vitrine ainda não tem produto.", products };
}

export async function startTiktokPrecheck({ video, filename, mime, productUrl, anchorTitle }) {
  if (!tiktokShopReady()) return { ok: false, detail: "O TikTok Shop ainda está sem chave." };
  const productId = productIdFromLink(productUrl);
  if (!productId) return { ok: false, detail: "Cole o link do anúncio no TikTok Shop ou o ID do produto." };
  const title = cleanTitle(anchorTitle);
  if (!title) return { ok: false, detail: "O título da âncora precisa ter até 30 caracteres, sem pontuação nem emoji." };
  if (!video?.length) return { ok: false, detail: "Envie o vídeo final para comparar com o produto." };
  if (video.length > MAX_VIDEO) return { ok: false, detail: "O vídeo passa de 100 MB." };
  if (mime && !VIDEO_TYPES.has(mime) && !/\.(mp4|mov|webm|avi|mkv)$/i.test(filename || "")) {
    return { ok: false, detail: "Envie o vídeo em MP4, MOV, WEBM, AVI ou MKV." };
  }

  const showcase = await listShowcaseProducts();
  if (!showcase.ok) return { ok: false, detail: showcase.detail };
  const product = showcase.products.find((item) => item.id === productId);
  if (!product) {
    return { ok: false, detail: "Esse produto não está na vitrine da conta. Coloque o anúncio exato na vitrine antes da pré-checagem." };
  }

  const uploaded = await uploadVideo(video, filename || "video.mp4", mime || "video/mp4");
  if (!uploaded.ok) return uploaded;

  const created = await tiktokRequest("POST", "/affiliate_creator/202511/videos/precheck_task", {}, {
    video_info: { file_id: uploaded.fileId },
    product_link_info: { product_id: productId, title },
  });
  if (!created.ok) return created;
  const taskId = text(created.data?.precheck?.task_id);
  if (!taskId) return { ok: false, detail: "O TikTok Shop não devolveu a tarefa de pré-checagem." };
  return {
    ok: true,
    detail: "Pré-checagem enviada. O TikTok Shop compara o vídeo com o produto do link.",
    taskId,
    fileId: uploaded.fileId,
    productId,
    productTitle: product.title,
    anchorTitle: title,
    status: "PROCESSING",
    issues: [],
  };
}

export async function readTiktokPrecheck(body) {
  if (!tiktokShopReady()) return { ok: false, detail: "O TikTok Shop ainda está sem chave." };
  const taskId = String(body?.taskId || "").trim();
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(taskId)) return { ok: false, detail: "Tarefa de pré-checagem inválida." };
  const result = await tiktokRequest("GET", `/affiliate_creator/202511/videos/precheck_tasks/${taskId}`);
  if (!result.ok) return result;
  const task = result.data?.precheck_task || {};
  const status = text(task.violation_check_result?.status || task.result || "PROCESSING").toUpperCase();
  const issues = list(task.violation_check_result?.issues || task.issues).map((item) => ({
    risk: text(item.risk),
    suggestions: text(item.suggestions),
  }));
  if (status === "PROCESSING") {
    return { ok: true, status, issues, detail: "A pré-checagem ainda está em andamento." };
  }
  if (status === "SUCCESS") {
    return { ok: true, status, issues, detail: "O TikTok Shop não apontou risco entre o vídeo e o produto do link." };
  }
  return {
    ok: true,
    status: "FAIL",
    issues,
    detail: "A pré-checagem apontou risco. O vídeo não pode publicar até corrigir.",
  };
}

export function productIdFromLink(value) {
  const raw = String(value || "").trim();
  if (/^\d{8,30}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (!host.endsWith("tiktok.com") && host !== "vt.tiktok.com" && host !== "vm.tiktok.com") return "";
    const fromQuery = url.searchParams.get("product_id") || url.searchParams.get("productId");
    if (fromQuery && /^\d{8,30}$/.test(fromQuery)) return fromQuery;
    const match = `${url.pathname}${url.search}`.match(/(\d{8,30})/);
    return match ? match[1] : "";
  } catch {
    return "";
  }
}

async function listShowcase(pageSize, pageToken = "") {
  const query = { page_size: String(pageSize), origin: "SHOWCASE" };
  if (pageToken) query.page_token = pageToken;
  const result = await tiktokRequest("GET", "/affiliate_creator/202405/showcases/products", query);
  if (!result.ok) return result;
  const products = list(result.data?.products).map((item) => ({
    id: text(item.id || item.product_id),
    title: text(item.title || item.product_name),
  })).filter((item) => item.id);
  return { ok: true, products, nextPageToken: text(result.data?.next_page_token) };
}

async function uploadVideo(buffer, filename, mime) {
  const boundary = `----miau${Date.now()}`;
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="data"; filename="${safeName(filename)}"\r\nContent-Type: ${mime}\r\n\r\n`,
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([head, buffer, tail]);
  const result = await tiktokRequest("POST", "/affiliate_creator/202505/videos/video_files", {}, body, `multipart/form-data; boundary=${boundary}`);
  if (!result.ok) return result;
  const fileId = text(result.data?.video_file?.id);
  if (!fileId) return { ok: false, detail: "O TikTok Shop não devolveu o arquivo do vídeo." };
  return { ok: true, fileId };
}

async function tiktokRequest(method, path, query = {}, body = null, contentType = "application/json") {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { app_key: process.env.FORJA_TIKTOK_SHOP_APP_KEY, timestamp, ...query };
  const payload = body && contentType === "application/json" ? JSON.stringify(body) : "";
  const sign = signRequest(path, params, contentType.startsWith("multipart/form-data") ? "" : payload);
  const search = new URLSearchParams({ ...params, sign });
  try {
    const response = await fetch(`${HOST}${path}?${search}`, {
      method,
      headers: {
        "x-tts-access-token": process.env.FORJA_TIKTOK_SHOP_ACCESS_TOKEN,
        "content-type": contentType,
      },
      body: method === "GET" ? undefined : contentType === "application/json" ? payload : body,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || Number(data.code) !== 0) {
      return { ok: false, detail: tiktokError(data) };
    }
    return { ok: true, data: data.data || {} };
  } catch {
    return { ok: false, detail: "A API do TikTok Shop não respondeu." };
  }
}

function signRequest(path, params, body) {
  const secret = process.env.FORJA_TIKTOK_SHOP_APP_SECRET;
  const joined = Object.keys(params)
    .filter((key) => key !== "sign" && key !== "access_token")
    .sort()
    .map((key) => `${key}${params[key]}`)
    .join("");
  const input = `${secret}${path}${joined}${body}${secret}`;
  return createHmac("sha256", secret).update(input).digest("hex");
}

function tiktokError(data) {
  const code = Number(data?.code);
  if (code === 170001019) return "A cota diária de pré-checagem acabou. Tente de novo amanhã.";
  if (code === 170001011 || code === 170001012) return "O produto do link não está disponível no TikTok Shop.";
  if (code === 16011007) return "O título da âncora precisa ter até 30 caracteres.";
  if (code === 16011069) return "O título da âncora não pode ter pontuação nem emoji.";
  return text(data?.message) || "O TikTok Shop recusou a pré-checagem. Confira as chaves no servidor.";
}

function cleanTitle(value) {
  const title = String(value || "").trim();
  if (!title || title.length > 30) return "";
  if (/[^\p{L}\p{N} ]/u.test(title)) return "";
  return title;
}

function cleanSecret(value, max = 200) {
  const textValue = String(value || "").trim();
  if (!textValue || textValue.length > max || /[\r\n=]/.test(textValue)) return "";
  return textValue;
}

function safeName(value) {
  return String(value || "video.mp4").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function text(value) {
  return String(value || "");
}
