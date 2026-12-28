import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Clapperboard,
  FileText,
  Globe,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Plug,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import { MiauLogo } from "../assets/MiauLogo";
import { Badge } from "../components/ui/badge";
import { statusVariant } from "../lib/status";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { fieldClass, Input, Label, Textarea } from "../components/ui/field";
import { go } from "../lib/utils";
import { CONNECTORS, SPECS, gateReady, gatesFor } from "./data";
import { AgentChat, AgentConnectForm } from "./ChatPanel";
import { ShopeeAffiliateForm, ShopeeAffiliateTools } from "./ShopeePanel";
import { TikTokShopForm, TikTokShopPrecheck } from "./TikTokShopPanel";
import { advanceJob, applyDesk, clipsAvailable, createJobs, currentGate, decideApproval, dispatchJob, jobError, loadDesk, loadState, planDay, probeConnectors, refreshTiktokPrecheck, resumeLane, saveShopeeAffiliate, saveTiktokShopKeys, saveState, startTiktokPrecheck, stopLane } from "./store";

const LINKS = [
  ["/forja", "Sala", LayoutDashboard],
  ["/forja/fila", "Fila", ListChecks],
  ["/forja/novo", "Novo pedido", Plus],
  ["/forja/aprovacoes", "Aprovações", ShieldCheck],
  ["/forja/frentes", "Frentes", Clapperboard],
  ["/forja/contas", "Contas", Users],
  ["/forja/navegadores", "Navegadores", Globe],
  ["/forja/conversas", "Conversas", MessageSquare],
  ["/app", "App", MessageSquare],
  ["/forja/tiktok-shop", "TikTok Shop", ShoppingBag],
  ["/forja/conectores", "Conectores", Plug],
  ["/forja/specs", "Specs", FileText],
  ["/forja/uso", "Uso", BarChart3],
];

const COLUMNS = [
  [["pedido", "pesquisa"], "Pedido e pesquisa"],
  [["roteiro", "geracao"], "Roteiro e geração"],
  [["qa", "aprovacao"], "QA e aprovação"],
  [["publicacao", "publicado"], "Publicação"],
];

export function ForjaApp({ path }) {
  const [state, setState] = useState(() => loadState());
  const [notice, setNotice] = useState({ text: "", view: "" });
  const [decisionNote, setDecisionNote] = useState("");

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    let active = true;
    loadDesk().then((desk) => {
      if (active && desk) setState((current) => applyDesk(current, desk));
    });
    return () => {
      active = false;
    };
  }, []);

  const view = path.replace(/\/$/, "") || "/forja";
  const specId = view.startsWith("/forja/specs/") ? view.slice("/forja/specs/".length) : "";
  const spec = SPECS.find((item) => item.id === specId);
  const message = notice.view === view ? notice.text : "";

  function update(next, text) {
    setState(next);
    if (text) setNotice({ text, view });
  }

  return (
    <div className="grid min-h-screen bg-white font-sans text-ink md:grid-cols-[250px_1fr]">
      <aside className="flex flex-col gap-5 border-b-2 border-ink bg-gray-50 px-4 py-5 md:border-b-0 md:border-r-2">
        <button type="button" onClick={() => go("/")} className="w-28 px-2 text-left">
          <MiauLogo />
          <span className="mt-2 block text-xs font-black uppercase tracking-[0.16em] text-brand">Forja</span>
        </button>
        <nav className="flex flex-row flex-wrap gap-1 md:flex-col">
          {LINKS.map(([href, label, Icon]) => {
            const active = view === href;
            return (
              <button
                key={href}
                type="button"
                onClick={() => go(href)}
                className={
                  active
                    ? "inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-sun px-3 py-2 text-sm font-bold shadow-hard"
                    : "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink/80 hover:text-brand"
                }
              >
                <Icon className="size-4" />
                {label}
              </button>
            );
          })}
        </nav>
        <p className="mt-auto hidden text-xs leading-relaxed text-gray-500 md:block">
          Serviço da MIAU. Nada publica sem a sua aprovação.
        </p>
      </aside>
      <main className="px-4 py-6 sm:px-8">
        {view === "/forja" && <Sala state={state} message={message} onPlan={(result) => update(result.state, result.text)} />}
        {view === "/forja/fila" && (
          <Fila
            state={state}
            message={message}
            onAdvance={(id) => {
              const result = advanceJob(state, id);
              update(result.state, result.error || result.message);
            }}
            onDispatch={async (id, agent) => {
              const result = await dispatchJob(state, id, agent);
              update(result.state, result.message);
            }}
          />
        )}
        {view === "/forja/novo" && (
          <Novo
            state={state}
            onCreate={(input) => {
              const result = createJobs(state, input);
              if (result.error) return result.error;
              update(result.state);
              go("/forja/fila");
              return "";
            }}
          />
        )}
        {view === "/forja/aprovacoes" && (
          <Aprovacoes
            state={state}
            message={message}
            onDecide={(id, status) => {
              const next = decideApproval(state, id, status, decisionNote);
              const changed = next !== state;
              update(
                next,
                !changed
                  ? "Esta trava espera a aprovação anterior ou a pré-checagem limpa do TikTok Shop."
                  : status === "aprovado"
                    ? "Aprovação registrada."
                    : "Recusa registrada. O pedido voltou para refazer.",
              );
            }}
            decisionNote={decisionNote}
            setDecisionNote={setDecisionNote}
          />
        )}
        {view === "/forja/frentes" && <Frentes state={state} />}
        {view === "/forja/contas" && <Contas state={state} />}
        {view === "/forja/navegadores" && (
          <Navegadores
            state={state}
            message={message}
            onStop={(id, reason) => update(stopLane(state, id, reason), "A faixa parou até você assumir.")}
            onResume={(id) => update(resumeLane(state, id), "Faixa liberada.")}
            onDesk={async () => {
              const desk = await loadDesk();
              if (desk) setState((current) => applyDesk(current, desk));
            }}
          />
        )}
        {view === "/forja/conversas" && (
          <Conversas
            state={state}
            onDesk={async () => {
              const desk = await loadDesk();
              if (desk) setState((current) => applyDesk(current, desk));
            }}
          />
        )}
        {view === "/forja/tiktok-shop" && (
          <TikTokShopPage
            state={state}
            message={message}
            onStart={async (jobId, input) => {
              const result = await startTiktokPrecheck(state, jobId, input);
              update(result.state, result.message);
            }}
            onRefresh={async (jobId) => {
              const result = await refreshTiktokPrecheck(state, jobId);
              update(result.state, result.message);
            }}
          />
        )}
        {view === "/forja/conectores" && (
          <Conectores
            state={state}
            message={message}
            onProbe={async () => update(await probeConnectors(state), "Sondagem concluída.")}
            onSaveShopee={async (input) => {
              const result = await saveShopeeAffiliate(state, input);
              update(result.state, result.message);
            }}
            onSaveTiktok={async (input) => {
              const result = await saveTiktokShopKeys(state, input);
              update(result.state, result.message);
            }}
          />
        )}
        {view === "/forja/specs" && <Specs />}
        {spec && <SpecView spec={spec} />}
        {view === "/forja/uso" && <Uso state={state} />}
      </main>
    </div>
  );
}

function Header({ title, lead, action }) {
  return (
    <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">MIAU · Forja</p>
        <h1 className="mt-1 text-4xl font-black tracking-tight">{title}</h1>
        <p className="mt-3 max-w-2xl text-gray-500">{lead}</p>
      </div>
      {action}
    </div>
  );
}

function Status({ status }) {
  return <Badge variant={statusVariant(status)}>{status}</Badge>;
}

function Sala({ state, message, onPlan }) {
  const pending = state.jobs.filter((job) => {
    const gate = currentGate(state, job.id);
    return gate && gate.status !== "aprovado" && gateReady(job.stage, gate.gate);
  }).length;
  const open = state.jobs.filter((item) => item.stage !== "publicado").length;
  const human = (state.lanes || []).filter((item) => item.status === "precisa").length;
  return (
    <>
      <Header
        title="Sala"
        lead="Muse, Hermes, OpenClaw, geradores e publicação na mesma tela."
        action={
          <Button
            onClick={() => {
              const result = planDay(state);
              const short = result.coverage.filter((item) => item.open < item.target);
              const coverage = result.coverage
                .map((item) => `${item.name}: ${item.open} ${item.open === 1 ? "aberto" : "abertos"} para meta ${item.target}`)
                .join(" · ");
              const text = result.created
                ? `${result.created} pedidos entraram na fila do dia. Saldo de geração: ${result.clips} clipes.${short.length ? " Algumas metas ficaram abaixo porque o saldo não cobre mais um clipe." : ""}`
                : short.length && result.clips === 0
                  ? `A fila do dia não pede geração: o saldo de Dreamina, Flow e Krea não cobre mais um clipe. ${coverage}`
                  : `A fila do dia já cobre as metas. Saldo de geração: ${result.clips} clipes. ${coverage}`;
              onPlan({ state: result.state, text });
            }}
          >
            Montar fila do dia
          </Button>
        }
      />
      <div className="mb-4 rounded-2xl border-2 border-ink bg-sun/40 px-4 py-3 text-sm">
        Contas, metas, saldos e chaves vêm do .env.forja no servidor. Campo vazio ainda não foi preenchido. Publicação continua travada na sua aprovação.
      </div>
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Pedidos abertos", open],
          ["Esperando você", pending],
          ["Navegador parado", human],
          ["Clipes no saldo", clipsAvailable(state)],
        ].map(([label, value]) => (
          <Card key={label} className="shadow-none">
            <CardHeader>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">{label}</p>
              <CardTitle className="text-3xl">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(state.agents || []).map((agent) => (
          <Card key={agent.id}>
            <CardHeader className="flex-row items-start justify-between">
              <CardTitle>{agent.name}</CardTitle>
              <Status status={agent.status} />
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-gray-500">
              <p>{agent.role}</p>
              <p>{agent.currentTask || "Sem tarefa agora."}</p>
              <p>
                {agent.usageLabel}: {agent.usageUsed} {agent.usageUnit}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Fila({ state, message, onAdvance, onDispatch }) {
  return (
    <>
      <Header title="Fila" lead="Cada vídeo anda uma etapa por vez. Tema, produto, pré-checagem, roteiro, corte e publicar travam o avanço até a sua aprovação." />
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      <div className="grid gap-3 xl:grid-cols-4">
        {COLUMNS.map(([stages, label]) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.jobs
                .filter((job) => stages.includes(job.stage))
                .map((job) => (
                  <article key={job.id} className="rounded-xl border border-black/10 bg-gray-50 p-3">
                    <p className="font-bold">{job.title}</p>
                    <p className="text-sm text-gray-500">
                      {job.stage} · {job.frontId}
                    </p>
                    {job.needsHuman ? <p className="mt-1 text-sm text-gray-500">{job.needsHuman}</p> : null}
                    {job.frontId === "tiktok-shop" && job.precheckStatus ? (
                      <p className="mt-1 text-sm text-gray-500">Pré-checagem: {job.precheckStatus}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => onAdvance(job.id)}>
                        Avançar
                      </Button>
                      <Button size="sm" onClick={() => onDispatch(job.id, job.agentId || "hermes")}>
                        Despachar
                      </Button>
                    </div>
                  </article>
                ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Novo({ state, onCreate }) {
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const brief = String(form.get("brief") || "").trim();
    if (title.length < 3 || brief.length < 8) return;
    const input = {
      frontId: form.get("frontId"),
      title,
      kind: form.get("kind"),
      brief,
      agentId: form.get("agentId"),
      accountId: form.get("accountId"),
      quantity: form.get("quantity"),
    };
    const problem = jobError(state, input) || onCreate(input);
    setError(problem || "");
  }
  return (
    <>
      <Header title="Novo pedido" lead="Peça um vídeo ou uma publicação. O agente recebe o spec da frente." />
      {error ? <p className="mb-3 text-sm font-semibold text-brand">{error}</p> : null}
      <Card>
        <form className="grid gap-4 p-5 md:grid-cols-2" onSubmit={submit}>
          <Label>
            Frente
            <select name="frontId" defaultValue="tiktok-shop" className={fieldClass}>
              {(state.fronts || []).map((front) => (
                <option key={front.id} value={front.id}>
                  {front.name} · {front.account}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            Conta
            <select name="accountId" defaultValue="" className={fieldClass}>
              <option value="">Conta da frente</option>
              {(state.accounts || []).map((account) => (
                <option key={account.id} value={account.id}>
                  {account.platform} {account.handle}
                </option>
              ))}
            </select>
          </Label>
          <Label className="md:col-span-2">
            Título
            <Input name="title" required minLength={3} placeholder="Ex.: novela, achadinho, reel de produto" />
          </Label>
          <Label>
            Tipo
            <select name="kind" defaultValue="video" className={fieldClass}>
              <option value="video">Vídeo</option>
              <option value="shop">TikTok Shop com produto</option>
              <option value="novela">Novela</option>
              <option value="reel">Reel</option>
              <option value="youtube">YouTube</option>
              <option value="bilibili">Bilibili</option>
            </select>
          </Label>
          <Label>
            Agente
            <select name="agentId" defaultValue="muse" className={fieldClass}>
              {(state.agents || []).map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            Quantidade
            <Input name="quantity" type="number" min={1} max={8} defaultValue={1} />
          </Label>
          <Label className="md:col-span-2">
            O que precisa cumprir
            <Textarea name="brief" required minLength={8} placeholder="Spec, produto, conta e o que não pode falhar." />
          </Label>
          <div className="md:col-span-2">
            <Button>Colocar na fila</Button>
          </div>
        </form>
      </Card>
    </>
  );
}

function Aprovacoes({ state, decisionNote, setDecisionNote, message, onDecide }) {
  const jobs = useMemo(() => new Map(state.jobs.map((job) => [job.id, job])), [state.jobs]);
  return (
    <>
      <Header title="Aprovações" lead="Tema, produto, pré-checagem, roteiro, corte e publicação. Sem o seu ok, o vídeo não sai." />
      <Label className="mb-3 max-w-xl">
        Nota da decisão
        <Input value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} placeholder="Opcional" />
      </Label>
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      <div className="space-y-3">
        {[...state.approvals]
          .sort((left, right) => {
            const leftJob = jobs.get(left.jobId);
            const rightJob = jobs.get(right.jobId);
            const title = (leftJob?.title || "").localeCompare(rightJob?.title || "", "pt-BR");
            if (title) return title;
            const order = gatesFor(leftJob?.frontId);
            return order.indexOf(left.gate) - order.indexOf(right.gate);
          })
          .map((approval) => {
            const job = jobs.get(approval.jobId);
            const current = currentGate(state, approval.jobId);
            const waiting = approval.status !== "aprovado" && current?.id === approval.id && job && gateReady(job.stage, approval.gate);
            return (
              <Card key={approval.id}>
                <CardHeader className="flex-row items-start justify-between">
                  <div>
                    <CardTitle>{job?.title || approval.jobId}</CardTitle>
                    <p className="mt-1 text-sm text-gray-500">
                      Trava: {approval.gate}
                      {job ? ` · ${job.stage}` : ""}
                    </p>
                  </div>
                  <Status status={approval.status} />
                </CardHeader>
                {waiting ? (
                  <CardContent className="flex gap-2">
                    <Button
                      variant="brand"
                      disabled={approval.gate === "precheck" && job?.precheckStatus !== "SUCCESS"}
                      onClick={() => onDecide(approval.id, "aprovado")}
                    >
                      Aprovar
                    </Button>
                    <Button variant="destructive" onClick={() => onDecide(approval.id, "recusado")}>
                      Recusar
                    </Button>
                  </CardContent>
                ) : approval.status !== "aprovado" ? (
                  <CardContent>
                    <p className="text-sm text-gray-500">
                      {current?.id === approval.id
                        ? "Esta trava abre quando o vídeo chegar nesta etapa."
                        : "Espera a trava anterior deste vídeo."}
                    </p>
                  </CardContent>
                ) : null}
              </Card>
            );
          })}
      </div>
    </>
  );
}

function Frentes({ state }) {
  return (
    <>
      <Header title="Frentes" lead="TikTok Shop, Instagram, novelas, Reels, YouTube e Bilibili." />
      <div className="grid gap-3 lg:grid-cols-2">
        {(state.fronts || []).map((front) => {
          const open = state.jobs.filter((job) => job.frontId === front.id && job.stage !== "publicado").length;
          return (
            <Card key={front.id}>
              <CardHeader>
                <Badge variant="outline" className="w-fit">{front.platform}</Badge>
                <CardTitle className="text-2xl">{front.name}</CardTitle>
                <p className="text-sm text-gray-500">{front.account}</p>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>{front.format}</p>
                <p className="text-gray-500">{front.notes}</p>
                <p className="text-gray-500">Meta: {front.dailyTarget} por dia · abertos: {open}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}

function Contas({ state }) {
  return (
    <>
      <Header title="Contas" lead="As contas vêm do .env.forja. Cada pessoa conecta as próprias contas." />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="p-3">Rede</th><th className="p-3">Conta</th><th className="p-3">Papel</th><th className="p-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {(state.accounts || []).map((account) => (
              <tr key={account.id} className="border-b border-black/5">
                <td className="p-3">{account.platform}</td>
                <td className="p-3 font-semibold">{account.handle}</td>
                <td className="p-3">{account.role}</td>
                <td className="p-3">{account.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

function Conversas({ state, onDesk }) {
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  async function saved(result) {
    setNotice(result.detail || "");
    setRefreshKey((value) => value + 1);
    if (onDesk) await onDesk();
  }
  return (
    <>
      <Header title="Conversas" lead="Conecte o Muse e os outros agentes. Fale com um ou com todos no mesmo lugar." />
      {notice ? <p className="mb-3 text-sm text-gray-600">{notice}</p> : null}
      <div className="mb-4">
        <AgentConnectForm onSaved={saved} />
      </div>
      <AgentChat jobs={state.jobs} refreshKey={refreshKey} />
    </>
  );
}

function Navegadores({ state, message, onStop, onResume, onDesk }) {
  const [refreshKey, setRefreshKey] = useState(0);
  async function saved() {
    setRefreshKey((value) => value + 1);
    if (onDesk) await onDesk();
  }
  return (
    <>
      <Header title="Navegadores" lead="Cada agente tem a sua faixa. Login, 2FA e anexo manual param a faixa até você assumir." />
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      <div className="mb-4">
        <AgentConnectForm onSaved={saved} />
      </div>
      <p className="sr-only">{refreshKey}</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {(state.lanes || []).map((lane) => (
          <Card key={lane.id}>
            <CardHeader className="flex-row items-start justify-between">
              <CardTitle>{lane.label}</CardTitle>
              <Status status={lane.status} />
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-gray-500">{lane.mode} · {lane.agentId}</p>
              <p>{lane.detail}</p>
              {lane.url ? <p className="font-semibold text-brand">{lane.url}</p> : null}
              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => onStop(lane.id, "login")}>Login</Button>
                <Button variant="outline" size="sm" onClick={() => onStop(lane.id, "2fa")}>2FA</Button>
                <Button variant="outline" size="sm" onClick={() => onStop(lane.id, "anexo")}>Anexo</Button>
                {lane.status === "precisa" ? (
                  <Button size="sm" onClick={() => onResume(lane.id)}>Assumi</Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function TikTokShopPage({ state, message, onStart, onRefresh }) {
  const ready = state.connectors.find((item) => item.id === "tiktok-shop")?.status === "pronta";
  return (
    <>
      <Header title="TikTok Shop" lead="A pré-checagem compara o vídeo com o produto do link. Sem resultado limpo, a publicação não anda." />
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      {!ready ? <p className="mb-3 text-sm text-gray-600">Guarde as chaves do TikTok Shop em Conectores para liberar a pré-checagem.</p> : null}
      <TikTokShopPrecheck state={state} ready={ready} onStart={onStart} onRefresh={onRefresh} />
    </>
  );
}

function Conectores({ state, message, onProbe, onSaveShopee, onSaveTiktok }) {
  return (
    <>
      <Header
        title="Conectores"
        lead="As chaves ficam no servidor da Forja, no PC da MIAU. Cole o AppId e o Secret só nesta tela. Eles não voltam para o navegador."
        action={<Button onClick={onProbe}>Sondar agora</Button>}
      />
      {message ? <p className="mb-3 text-sm text-gray-600">{message}</p> : null}
      <div className="grid gap-3 lg:grid-cols-2">
        {CONNECTORS.map((item) => {
          const row = state.connectors.find((connector) => connector.id === item.id);
          return (
            <Card key={item.id}>
              <CardHeader className="flex-row items-start justify-between">
                <CardTitle>{item.name}</CardTitle>
                <Status status={row?.status || (item.id === "shopee-video" ? "restrita" : "sem chave")} />
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-gray-500">{item.secret}</p>
                <p>{item.how}</p>
                {row ? <p className="text-gray-500">{row.detail}</p> : null}
                {item.id === "shopee-affiliate" ? (
                  <ShopeeAffiliateForm onSave={onSaveShopee} ready={row?.status === "pronta" || row?.status === "falhou"} />
                ) : null}
                {item.id === "tiktok-shop" ? (
                  <TikTokShopForm onSave={onSaveTiktok} ready={row?.status === "pronta" || row?.status === "falhou"} />
                ) : null}
                {item.id === "muse" ? <p className="text-gray-500">Conecte o Muse em Conversas. A chave fica no servidor.</p> : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <ShopeeAffiliateTools ready={state.connectors.find((item) => item.id === "shopee-affiliate")?.status === "pronta"} />
    </>
  );
}

function Specs() {
  return (
    <>
      <Header title="Specs" lead="As regras que os agentes seguem em cada frente." />
      <div className="space-y-3">
        {SPECS.map((item) => (
          <button key={item.id} type="button" onClick={() => go(`/forja/specs/${item.id}`)} className="block w-full text-left">
            <Card className="transition-transform hover:-translate-y-0.5">
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
                <p className="text-sm text-gray-500">Abrir o texto integral</p>
              </CardHeader>
            </Card>
          </button>
        ))}
      </div>
    </>
  );
}

function SpecView({ spec }) {
  return (
    <>
      <Header title={spec.title} lead="Texto integral, para o agente e para a aprovação." />
      <Card className="max-h-[70vh] overflow-auto p-5">
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{spec.text}</pre>
      </Card>
    </>
  );
}

function Uso({ state }) {
  const published = state.jobs.filter((job) => job.stage === "publicado").length;
  return (
    <>
      <Header title="Uso" lead="Créditos, tokens e a fila de cada serviço, lado a lado." />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="p-3">Serviço</th><th className="p-3">Estado</th><th className="p-3">Uso</th><th className="p-3">Tarefa</th>
            </tr>
          </thead>
          <tbody>
            {(state.agents || []).map((agent) => (
              <tr key={agent.id} className="border-b border-black/5">
                <td className="p-3 font-bold">{agent.name}</td>
                <td className="p-3">{agent.status}</td>
                <td className="p-3">{agent.usageLabel}: {agent.usageUsed} {agent.usageUnit}</td>
                <td className="p-3">{agent.currentTask || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 pb-4 text-sm text-gray-500">Publicados nesta sala: {published}.</p>
      </Card>
    </>
  );
}
