import { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Label } from "../components/ui/field";
import { makeShopeeLink, readShopeeReport, searchShopeeOffers } from "./store";

export function ShopeeAffiliateForm({ onSave, ready }) {
  const [appId, setAppId] = useState("");
  const [secret, setSecret] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    await onSave({ appId, secret });
    setAppId("");
    setSecret("");
    setSaving(false);
  }

  return (
    <form className="mt-3 space-y-3" onSubmit={submit}>
      <p className="text-gray-500">No painel de afiliado, abra Abrir API e cole o AppId e o Secret aqui. Cada pessoa usa a própria conta.</p>
      <Label>
        AppId
        <Input value={appId} onChange={(event) => setAppId(event.target.value)} autoComplete="off" />
      </Label>
      <Label>
        Secret
        <Input type="password" value={secret} onChange={(event) => setSecret(event.target.value)} autoComplete="new-password" />
      </Label>
      <Button type="submit" disabled={saving || !appId.trim() || !secret.trim()}>
        {saving ? "Guardando…" : ready ? "Trocar AppId e Secret" : "Guardar no servidor"}
      </Button>
    </form>
  );
}

export function ShopeeAffiliateTools({ ready }) {
  const [keyword, setKeyword] = useState("");
  const [originUrl, setOriginUrl] = useState("");
  const [tracking, setTracking] = useState("");
  const [offers, setOffers] = useState([]);
  const [report, setReport] = useState([]);
  const [shortLink, setShortLink] = useState("");
  const [note, setNote] = useState("");

  async function search(event) {
    event.preventDefault();
    const result = await searchShopeeOffers(keyword);
    setOffers(result.offers || []);
    setNote(result.detail || "");
  }

  async function makeLink(event) {
    event.preventDefault();
    const subIds = tracking.split(",").map((item) => item.trim()).filter(Boolean);
    const result = await makeShopeeLink(originUrl, subIds);
    setShortLink(result.shortLink || "");
    setNote(result.detail || "");
  }

  async function loadReport() {
    const result = await readShopeeReport();
    setReport(result.rows || []);
    setNote(result.detail || "");
  }

  return (
    <div className="mt-6 grid gap-3 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Comissão do produto</CardTitle>
          <p className="text-sm text-gray-500">A API de Afiliados devolve a comissão sem a busca que bloqueia o tráfego.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={search}>
            <Input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Produto" disabled={!ready} />
            <Button type="submit" disabled={!ready || !keyword.trim()}>Buscar</Button>
          </form>
          {offers.map((offer) => (
            <div key={offer.itemId || offer.name} className="rounded-xl border border-black/10 p-3 text-sm">
              <p className="font-bold">{offer.name}</p>
              <p className="text-gray-500">{offer.shopName}</p>
              <p>
                Comissão total: {formatRate(offer.commissionRate)} · Shopee {formatRate(offer.shopeeCommissionRate)} · vendedor {formatRate(offer.sellerCommissionRate)}
              </p>
              {offer.commission ? <p>Valor estimado: {offer.commission}</p> : null}
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Link curto e relatório</CardTitle>
          <p className="text-sm text-gray-500">O rastreio pode marcar o vídeo. O relatório lê clique e comissão dos últimos 7 dias.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <form className="space-y-3" onSubmit={makeLink}>
            <Label>
              Link da Shopee
              <Input value={originUrl} onChange={(event) => setOriginUrl(event.target.value)} disabled={!ready} />
            </Label>
            <Label>
              Rastreio, separado por vírgula
              <Input value={tracking} onChange={(event) => setTracking(event.target.value)} placeholder="instagram, video" disabled={!ready} />
            </Label>
            <Button type="submit" disabled={!ready || !originUrl.trim()}>Gerar link</Button>
          </form>
          {shortLink ? <p className="text-sm font-semibold">{shortLink}</p> : null}
          <Button type="button" variant="outline" onClick={loadReport} disabled={!ready}>Ler relatório</Button>
          {report.map((row) => (
            <div key={row.conversionId} className="rounded-xl border border-black/10 p-3 text-sm">
              <p>Comissão: {row.totalCommission || "—"}</p>
              <p className="text-gray-500">Rastreio: {row.tracking || "sem marca"}</p>
            </div>
          ))}
          {note ? <p className="text-sm text-gray-600">{note}</p> : null}
          {!ready ? <p className="text-sm text-gray-500">Guarde o AppId e o Secret e sonde a API para liberar a busca.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}

function formatRate(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return value || "—";
  return `${(number * 100).toFixed(2).replace(".", ",")}%`;
}
