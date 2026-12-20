import { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Label } from "../components/ui/field";

export function TikTokShopForm({ onSave, ready }) {
  const [appKey, setAppKey] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    await onSave({ appKey, appSecret, accessToken });
    setAppKey("");
    setAppSecret("");
    setAccessToken("");
    setSaving(false);
  }

  return (
    <form className="mt-3 space-y-3" onSubmit={submit}>
      <p className="text-gray-500">No Partner Center, copie App Key, App Secret e o token do criador. Cada pessoa usa a própria conta. As chaves não voltam para esta tela.</p>
      <Label>
        App Key
        <Input value={appKey} onChange={(event) => setAppKey(event.target.value)} autoComplete="off" />
      </Label>
      <Label>
        App Secret
        <Input type="password" value={appSecret} onChange={(event) => setAppSecret(event.target.value)} autoComplete="new-password" />
      </Label>
      <Label>
        Token do criador
        <Input type="password" value={accessToken} onChange={(event) => setAccessToken(event.target.value)} autoComplete="new-password" />
      </Label>
      <Button type="submit" disabled={saving || !appKey.trim() || !appSecret.trim() || !accessToken.trim()}>
        {saving ? "Guardando…" : ready ? "Trocar chaves" : "Guardar no servidor"}
      </Button>
    </form>
  );
}

export function TikTokShopPrecheck({ state, ready, onStart, onRefresh }) {
  const jobs = (state.jobs || []).filter((job) => job.frontId === "tiktok-shop" && job.stage !== "publicado");
  const [jobId, setJobId] = useState(jobs[0]?.id || "");
  const [productUrl, setProductUrl] = useState("");
  const [anchorTitle, setAnchorTitle] = useState("");
  const [video, setVideo] = useState(null);
  const [busy, setBusy] = useState(false);
  const job = jobs.find((item) => item.id === jobId) || jobs[0];

  async function submit(event) {
    event.preventDefault();
    if (!job || !video) return;
    setBusy(true);
    await onStart(job.id, { productUrl, anchorTitle, video });
    setBusy(false);
  }

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Pré-checagem do TikTok Shop</CardTitle>
        <p className="text-sm text-gray-500">
          O navegador do TikTok não faz esta conferência. A MIAU envia o vídeo e o produto do link para a API oficial e trava a publicação se houver risco.
        </p>
      </CardHeader>
      <CardContent>
        {!jobs.length ? <p className="text-sm text-gray-500">Abra um pedido de TikTok Shop na fila para conferir o vídeo.</p> : null}
        {jobs.length ? (
          <form className="grid gap-3" onSubmit={submit}>
            <Label>
              Pedido
              <select className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2" value={job?.id || ""} onChange={(event) => setJobId(event.target.value)} disabled={!ready}>
                {jobs.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
            </Label>
            <Label>
              Link do produto
              <Input value={productUrl} onChange={(event) => setProductUrl(event.target.value)} placeholder="Link do anúncio ou ID do produto" disabled={!ready} />
            </Label>
            <Label>
              Título da âncora
              <Input value={anchorTitle} onChange={(event) => setAnchorTitle(event.target.value)} placeholder="Até 30 caracteres" maxLength={30} disabled={!ready} />
            </Label>
            <Label>
              Vídeo final
              <Input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,video/x-matroska" onChange={(event) => setVideo(event.target.files?.[0] || null)} disabled={!ready} />
            </Label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={!ready || busy || !job || !video || !productUrl.trim() || !anchorTitle.trim()}>
                {busy ? "Enviando…" : "Verificar vídeo e produto"}
              </Button>
              <Button type="button" variant="outline" disabled={!ready || !job?.precheckTaskId} onClick={() => onRefresh(job.id)}>
                Ler resultado
              </Button>
            </div>
          </form>
        ) : null}
        {job?.precheckStatus ? (
          <div className="mt-4 space-y-2 text-sm">
            <p className="font-semibold">Resultado: {job.precheckStatus}</p>
            {job.productTitle ? <p>Produto da vitrine: {job.productTitle}</p> : null}
            {(job.precheckIssues || []).map((issue) => (
              <p key={`${issue.risk}-${issue.suggestions}`} className="text-gray-500">
                {issue.risk}: {issue.suggestions}
              </p>
            ))}
            {job.precheckStatus === "SUCCESS" ? <p>A trava de pré-checagem já pode ser aprovada.</p> : null}
            {job.precheckStatus === "FAIL" ? <p>Corrija o vídeo ou o produto do link antes de publicar.</p> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
