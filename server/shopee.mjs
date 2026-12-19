import { createHash } from "node:crypto";

const SHOPEE_AFFILIATE_URL = "https://open-api.affiliate.shopee.com.br/graphql";
const SHOPEE_LINK = /^https:\/\/(([a-z0-9-]+\.)*shopee\.com\.br|shope\.ee)\//i;

export function shopeeReady() {
  return Boolean(process.env.FORJA_SHOPEE_APP_ID && process.env.FORJA_SHOPEE_SECRET);
}

export async function shopeeAffiliateStatus() {
  if (!shopeeReady()) {
    return {
      id: "shopee-affiliate",
      status: "sem chave",
      detail: "AppId e Secret de Abrir API ficam neste servidor. A API busca oferta, gera link e lê comissão. Ela não publica vídeo.",
    };
  }
  const probe = await shopeeGraphql("{ productOfferV2(listType: 0, sortType: 1, page: 1, limit: 1) { nodes { itemId } } }");
  if (!probe.ok) {
    return { id: "shopee-affiliate", status: "falhou", detail: probe.detail };
  }
  return {
    id: "shopee-affiliate",
    status: "pronta",
    detail: "API de Afiliados respondeu. Oferta, link curto e relatório ficam neste servidor.",
  };
}

export function shopeeVideoStatus() {
  const partner = Boolean(process.env.FORJA_SHOPEE_VIDEO_PARTNER_ID && process.env.FORJA_SHOPEE_VIDEO_PARTNER_KEY);
  return {
    id: "shopee-video",
    status: partner ? "pronta" : "restrita",
    detail: partner
      ? "Partner ID e chave da Open Platform estão neste servidor. A publicação continua travada na aprovação."
      : "A Open Platform publica vídeo de anúncio de vendedor. Shopee Vídeo de afiliada por API fica com parceiro ou MCN aprovado. No Brasil, a afiliada comum não ativa isso sozinha.",
  };
}

export function saveShopeeAffiliate(body, saveEnvValues) {
  const appId = cleanSecret(body?.appId);
  const secret = cleanSecret(body?.secret);
  if (!appId || !secret) {
    return { saved: false, detail: "Cole o AppId e o Secret de Abrir API." };
  }
  saveEnvValues({
    FORJA_SHOPEE_APP_ID: appId,
    FORJA_SHOPEE_SECRET: secret,
  });
  process.env.FORJA_SHOPEE_APP_ID = appId;
  process.env.FORJA_SHOPEE_SECRET = secret;
  return { saved: true, detail: "API de Afiliados guardada no servidor da Forja. O Secret não volta para o navegador." };
}

export async function searchShopeeOffers(body) {
  if (!shopeeReady()) return { ok: false, detail: "A API de Afiliados ainda está sem AppId e Secret.", offers: [] };
  const keyword = String(body?.keyword || "").trim().slice(0, 80);
  if (!keyword) return { ok: false, detail: "Digite o produto para buscar a comissão.", offers: [] };
  const query = `{ productOfferV2(keyword: ${JSON.stringify(keyword)}, listType: 1, sortType: 5, page: 1, limit: 8) { nodes { itemId productName offerLink commissionRate sellerCommissionRate shopeeCommissionRate commission shopName } } }`;
  const result = await shopeeGraphql(query);
  if (!result.ok) return { ok: false, detail: result.detail, offers: [] };
  const offers = list(result.data?.productOfferV2?.nodes).map((item) => ({
    itemId: text(item.itemId),
    name: text(item.productName),
    shopName: text(item.shopName),
    offerLink: text(item.offerLink),
    commissionRate: text(item.commissionRate),
    sellerCommissionRate: text(item.sellerCommissionRate),
    shopeeCommissionRate: text(item.shopeeCommissionRate),
    commission: text(item.commission),
  }));
  return { ok: true, detail: offers.length ? "Ofertas com a comissão da API." : "A API não devolveu oferta para essa busca.", offers };
}

export async function makeShopeeLink(body) {
  if (!shopeeReady()) return { ok: false, detail: "A API de Afiliados ainda está sem AppId e Secret." };
  const originUrl = String(body?.originUrl || "").trim();
  if (!SHOPEE_LINK.test(originUrl)) return { ok: false, detail: "Cole um link da Shopee Brasil." };
  const subIds = list(body?.subIds)
    .map((item) => String(item || "").trim())
    .filter((item) => /^[a-zA-Z0-9_-]{1,40}$/.test(item))
    .slice(0, 5);
  const query = `mutation { generateShortLink(input: { originUrl: ${JSON.stringify(originUrl)}, subIds: ${JSON.stringify(subIds)} }) { shortLink } }`;
  const result = await shopeeGraphql(query);
  if (!result.ok) return { ok: false, detail: result.detail };
  const shortLink = result.data?.generateShortLink?.shortLink;
  if (!shortLink) return { ok: false, detail: "A API não gerou o link curto." };
  return { ok: true, detail: "Link curto gerado com rastreio.", shortLink: String(shortLink) };
}

export async function readShopeeReport(body) {
  if (!shopeeReady()) return { ok: false, detail: "A API de Afiliados ainda está sem AppId e Secret.", rows: [] };
  const days = Math.min(Math.max(Number(body?.days) || 7, 1), 30);
  const end = Math.floor(Date.now() / 1000);
  const start = end - days * 24 * 60 * 60;
  const query = `{ conversionReport(purchaseTimeStart: ${start}, purchaseTimeEnd: ${end}, limit: 20) { nodes { conversionId clickTime purchaseTime totalCommission utmContent orders { orderId orderStatus items { itemName itemTotalCommission } } } } }`;
  const result = await shopeeGraphql(query);
  if (!result.ok) return { ok: false, detail: result.detail, rows: [] };
  const rows = list(result.data?.conversionReport?.nodes).map((item) => ({
    conversionId: text(item.conversionId),
    clickTime: Number(item.clickTime) || 0,
    purchaseTime: Number(item.purchaseTime) || 0,
    totalCommission: text(item.totalCommission),
    tracking: text(item.utmContent),
    orders: list(item.orders).map((order) => ({
      orderId: text(order.orderId),
      status: text(order.orderStatus),
      items: list(order.items).map((entry) => ({
        name: text(entry.itemName),
        commission: text(entry.itemTotalCommission),
      })),
    })),
  }));
  return { ok: true, detail: rows.length ? "Relatório de cliques e comissões." : "Nenhuma conversão neste período.", rows };
}

async function shopeeGraphql(query) {
  const payload = JSON.stringify({ query });
  const timestamp = Math.floor(Date.now() / 1000);
  const appId = process.env.FORJA_SHOPEE_APP_ID;
  const secret = process.env.FORJA_SHOPEE_SECRET;
  const signature = createHash("sha256").update(`${appId}${timestamp}${payload}${secret}`).digest("hex");
  try {
    const response = await fetch(SHOPEE_AFFILIATE_URL, {
      method: "POST",
      headers: {
        Authorization: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
        "Content-Type": "application/json",
      },
      body: payload,
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || body.errors) {
      return { ok: false, detail: "A Shopee recusou a API de Afiliados. Confira o AppId e o Secret no servidor." };
    }
    return { ok: true, data: body.data || {} };
  } catch {
    return { ok: false, detail: "A API de Afiliados da Shopee não respondeu." };
  }
}

function cleanSecret(value) {
  const textValue = String(value || "").trim();
  if (!textValue || textValue.length > 200 || /[\r\n=]/.test(textValue)) return "";
  return textValue;
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function text(value) {
  return String(value || "");
}
