import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Label, Textarea } from "../components/ui/field";
import { chatWithAgents, loadAgents, removeConnectedAgent, saveConnectedAgent } from "./store";

const CHAT_KEY = "miau-forja-chat-v1";

export function AgentConnectForm({ onSaved }) {
  const [name, setName] = useState("Muse");
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [model, setModel] = useState("muse-spark");
  const [browser, setBrowser] = useState(true);
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const result = await saveConnectedAgent({ name, url, key, model, browser });
    setKey("");
    setSaving(false);
    onSaved(result);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conectar agente</CardTitle>
        <p className="text-sm text-gray-500">Cole a URL e a chave do app. A chave fica no servidor e não volta para esta tela.</p>
      </CardHeader>
      <CardContent>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={submit}>
          <Label>
            Nome
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </Label>
          <Label>
            Modelo
            <Input value={model} onChange={(event) => setModel(event.target.value)} />
          </Label>
          <Label className="md:col-span-2">
            URL
            <Input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://seu-muse ou http://127.0.0.1:8787" />
          </Label>
          <Label className="md:col-span-2">
            Chave
            <Input type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="new-password" />
          </Label>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-600">
            <input type="checkbox" checked={browser} onChange={(event) => setBrowser(event.target.checked)} />
            Este agente trabalha no navegador
          </label>
          <div className="md:col-span-2">
            <Button type="submit" disabled={saving || !name.trim() || !url.trim() || !key.trim()}>
              {saving ? "Conectando…" : "Conectar no servidor"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function AgentChat({ jobs, refreshKey = 0 }) {
  const [agents, setAgents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState(() => loadChat());
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadAgents().then((rows) => {
      setAgents(rows);
      setSelected((current) => {
        const ids = rows.map((item) => item.id);
        const kept = current.filter((id) => ids.includes(id));
        return kept.length ? kept : ids;
      });
    });
  }, [refreshKey]);

  useEffect(() => {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  }, [messages]);

  async function send(check) {
    const typed = text.trim();
    if (!typed || !selected.length) return;
    const job = (jobs || []).find((item) => item.frontId === "tiktok-shop" && item.stage !== "publicado") || (jobs || []).find((item) => item.stage !== "publicado");
    const message = check && job
      ? [typed, `Pedido: ${job.title}`, job.productUrl ? `Produto: ${job.productUrl}` : "", job.brief || ""].filter(Boolean).join("\n")
      : typed;
    setBusy(true);
    const history = messages.filter((item) => item.role === "user" || item.role === "assistant").slice(-12);
    const result = await chatWithAgents({ agentIds: selected, message, history, check });
    const next = [
      ...messages,
      { id: crypto.randomUUID(), role: "user", name: "Você", text: typed },
      ...(result.replies || []).map((reply) => ({
        id: crypto.randomUUID(),
        role: "assistant",
        name: reply.name,
        text: reply.text,
      })),
    ];
    setMessages(next);
    setNotice(result.detail || "");
    setText("");
    setBusy(false);
  }

  async function disconnect(id) {
    const result = await removeConnectedAgent(id);
    setAgents(result.agents || []);
    setSelected((current) => current.filter((item) => item !== id));
    setNotice(result.detail || "");
  }

  const shopJobs = (jobs || []).filter((job) => job.frontId === "tiktok-shop" && job.stage !== "publicado");

  return (
    <div className="grid gap-4 xl:grid-cols-[280px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Agentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {!agents.length ? <p className="text-sm text-gray-500">Nenhum agente conectado ainda.</p> : null}
          {agents.map((agent) => (
            <label key={agent.id} className="flex items-start justify-between gap-2 text-sm">
              <span className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={selected.includes(agent.id)}
                  onChange={(event) =>
                    setSelected((current) => (event.target.checked ? [...current, agent.id] : current.filter((id) => id !== agent.id)))
                  }
                />
                <span>
                  <strong>{agent.name}</strong>
                  <span className="block text-gray-500">{agent.browser ? "Navegador" : "Conversa"} · {agent.model}</span>
                </span>
              </span>
              <button type="button" className="text-xs font-semibold text-brand" onClick={() => disconnect(agent.id)}>
                Remover
              </button>
            </label>
          ))}
          <Button type="button" variant="outline" onClick={() => setSelected(agents.map((item) => item.id))} disabled={!agents.length}>
            Falar com todos
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Conversa</CardTitle>
          <p className="text-sm text-gray-500">A mesma mensagem pode ir para um agente ou para todos no mesmo lugar.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="max-h-[420px] space-y-3 overflow-auto rounded-xl border border-black/10 bg-gray-50 p-3">
            {!messages.length ? <p className="text-sm text-gray-500">A conversa começa quando você enviar a primeira mensagem.</p> : null}
            {messages.map((item) => (
              <article key={item.id} className="rounded-xl bg-white p-3 text-sm">
                <p className="font-bold">{item.name}</p>
                <p className="whitespace-pre-wrap text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
          {shopJobs.length ? (
            <p className="text-sm text-gray-500">
              Pedido aberto: {shopJobs[0].title}. Use a checagem para pedir aos agentes que confiram o vídeo com o produto do link.
            </p>
          ) : null}
          <Label>
            Mensagem
            <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Escreva para os agentes selecionados." />
          </Label>
          {notice ? <p className="text-sm text-gray-500">{notice}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy || !text.trim() || !selected.length} onClick={() => send(false)}>
              {busy ? "Enviando…" : "Enviar"}
            </Button>
            <Button type="button" variant="outline" disabled={busy || !text.trim() || !selected.length} onClick={() => send(true)}>
              Pedir checagem
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function loadChat() {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
