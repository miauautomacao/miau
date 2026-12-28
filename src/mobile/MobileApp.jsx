import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Plus, Sparkles, Users } from "lucide-react";
import { MiauLogo } from "../assets/MiauLogo";
import { Button } from "../components/ui/button";
import { Input, Label, Textarea } from "../components/ui/field";
import {
  chatWithAgents,
  loadAgents,
  loadMetaInbox,
  loadMetaProfiles,
  removeConnectedAgent,
  removeMetaProfile,
  saveConnectedAgent,
  saveMetaProfile,
} from "../forja/store";

const CHAT_KEY = "miau-app-chats-v1";
const OPEN_KEY = "miau-app-open-v1";

export function MobileApp() {
  const [tab, setTab] = useState("chats");
  const [agents, setAgents] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [openIds, setOpenIds] = useState(() => loadOpen());
  const [threads, setThreads] = useState(() => loadThreads());
  const [drafts, setDrafts] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  async function refresh() {
    const [nextAgents, nextProfiles] = await Promise.all([loadAgents(), loadMetaProfiles()]);
    setAgents(nextAgents);
    setProfiles(nextProfiles);
    setProfileId((current) => current || nextProfiles[0]?.id || "");
    setOpenIds((current) => {
      const valid = current.filter((id) => threadExists(id, nextAgents, nextProfiles));
      if (valid.length) return valid;
      return nextAgents.slice(0, 2).map((agent) => agentThread(agent));
    });
  }

  useEffect(() => {
    let active = true;
    Promise.all([loadAgents(), loadMetaProfiles()]).then(([nextAgents, nextProfiles]) => {
      if (!active) return;
      setAgents(nextAgents);
      setProfiles(nextProfiles);
      setProfileId((current) => current || nextProfiles[0]?.id || "");
      setOpenIds((current) => {
        const valid = current.filter((id) => threadExists(id, nextAgents, nextProfiles));
        if (valid.length) return valid;
        return nextAgents.slice(0, 2).map((agent) => agentThread(agent));
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(CHAT_KEY, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem(OPEN_KEY, JSON.stringify(openIds));
  }, [openIds]);

  const chats = useMemo(() => {
    const muse = agents.filter((item) => item.kind === "muse").map((agent) => chatItem(agentThread(agent), agent.name, "Muse"));
    const others = agents.filter((item) => item.kind !== "muse").map((agent) => chatItem(agentThread(agent), agent.name, "IA"));
    const meta = profiles.map((profile) => chatItem(metaThread(profile), profile.name, profile.network));
    return [...muse, ...meta, ...others];
  }, [agents, profiles]);

  const activeProfile = profiles.find((item) => item.id === profileId) || null;

  function toggleChat(id) {
    setOpenIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      return [...current, id].slice(-4);
    });
    setTab("chats");
  }

  async function send(threadId, check) {
    const text = String(drafts[threadId] || "").trim();
    if (!text) return;
    if (threadId.startsWith("meta:")) {
      setThreads((current) => append(current, threadId, { role: "user", name: "Você", text }));
      setDrafts((current) => ({ ...current, [threadId]: "" }));
      setNotice("Anotação guardada neste perfil. Para responder na Meta, o token precisa estar no servidor.");
      return;
    }
    const agentId = threadId.split(":")[1];
    setBusy(threadId);
    const history = (threads[threadId] || []).slice(-12);
    const result = await chatWithAgents({
      agentIds: [agentId],
      message: text,
      history,
      check,
      profileId,
    });
    const reply = result.replies?.[0];
    setThreads((current) =>
      append(append(current, threadId, { role: "user", name: "Você", text }), threadId, {
        role: "assistant",
        name: reply?.name || "Agente",
        text: reply?.text || result.detail || "Sem resposta.",
      }),
    );
    setDrafts((current) => ({ ...current, [threadId]: "" }));
    setNotice(result.detail || "");
    setBusy("");
  }

  async function sendOpen() {
    const targets = openIds.filter((id) => !id.startsWith("meta:"));
    const text = String(drafts.shared || "").trim();
    if (!text || !targets.length) return;
    setBusy("shared");
    for (const threadId of targets) {
      const agentId = threadId.split(":")[1];
      const history = (threads[threadId] || []).slice(-12);
      const result = await chatWithAgents({ agentIds: [agentId], message: text, history, profileId });
      const reply = result.replies?.[0];
      setThreads((current) =>
        append(append(current, threadId, { role: "user", name: "Você", text }), threadId, {
          role: "assistant",
          name: reply?.name || "Agente",
          text: reply?.text || result.detail || "Sem resposta.",
        }),
      );
    }
    setDrafts((current) => ({ ...current, shared: "" }));
    setBusy("");
  }

  async function openMeta(threadId) {
    const id = threadId.split(":")[1];
    const result = await loadMetaInbox(id);
    if (result.messages?.length) {
      setThreads((current) => ({
        ...current,
        [threadId]: result.messages.map((item) => ({
          id: item.id,
          role: "assistant",
          name: item.from,
          text: item.text,
        })),
      }));
    }
    setNotice(result.detail || "");
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-[#fff7fb] text-ink">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="w-20">
            <MiauLogo />
          </div>
          <p className="text-xs font-bold uppercase tracking-wide text-brand">App</p>
        </div>
        <p className="mt-2 text-sm text-gray-600">Vários chats do Muse, perfis da Meta e outras IAs na mesma tela.</p>
      </header>

      <main className="flex-1 overflow-hidden px-3 pb-24 pt-3">
        {tab === "chats" ? (
          <ChatScreen
            chats={chats}
            openIds={openIds}
            threads={threads}
            drafts={drafts}
            busy={busy}
            notice={notice}
            profiles={profiles}
            profileId={profileId}
            activeProfile={activeProfile}
            onProfile={setProfileId}
            onToggle={toggleChat}
            onDraft={(id, value) => setDrafts((current) => ({ ...current, [id]: value }))}
            onSend={send}
            onSendOpen={sendOpen}
            onOpenMeta={openMeta}
          />
        ) : null}
        {tab === "perfis" ? (
          <ProfilesScreen
            profiles={profiles}
            notice={notice}
            onSaved={async (result) => {
              setNotice(result.detail || "");
              await refresh();
            }}
            onOpen={(id) => {
              setProfileId(id);
              toggleChat(`meta:${id}`);
            }}
            onRemove={async (id) => {
              const result = await removeMetaProfile(id);
              setNotice(result.detail || "");
              await refresh();
            }}
          />
        ) : null}
        {tab === "ias" ? (
          <AgentsScreen
            agents={agents}
            notice={notice}
            onSaved={async (result) => {
              setNotice(result.detail || "");
              await refresh();
            }}
            onOpen={(agent) => toggleChat(agentThread(agent))}
            onRemove={async (id) => {
              const result = await removeConnectedAgent(id);
              setNotice(result.detail || "");
              await refresh();
            }}
          />
        ) : null}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-md grid-cols-3 border-t border-black/10 bg-white px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
        <NavButton active={tab === "chats"} icon={MessageCircle} label="Chats" onClick={() => setTab("chats")} />
        <NavButton active={tab === "perfis"} icon={Users} label="Meta" onClick={() => setTab("perfis")} />
        <NavButton active={tab === "ias"} icon={Sparkles} label="IAs" onClick={() => setTab("ias")} />
      </nav>
    </div>
  );
}

function ChatScreen({
  chats,
  openIds,
  threads,
  drafts,
  busy,
  notice,
  profiles,
  profileId,
  activeProfile,
  onProfile,
  onToggle,
  onDraft,
  onSend,
  onSendOpen,
  onOpenMeta,
}) {
  return (
    <div className="flex h-[calc(100dvh-168px)] flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {profiles.map((profile) => (
          <button
            key={profile.id}
            type="button"
            onClick={() => onProfile(profile.id)}
            className={`shrink-0 rounded-full border-2 px-3 py-1 text-xs font-bold ${profileId === profile.id ? "border-ink bg-brand text-white" : "border-ink bg-white"}`}
          >
            @{profile.handle}
          </button>
        ))}
        {!profiles.length ? <p className="text-xs text-gray-500">Adicione perfis da Meta na aba Meta.</p> : null}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {chats.map((chat) => (
          <button
            key={chat.id}
            type="button"
            onClick={() => onToggle(chat.id)}
            className={`shrink-0 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${openIds.includes(chat.id) ? "border-ink bg-sun" : "border-black/15 bg-white"}`}
          >
            <span className="block">{chat.name}</span>
            <span className="font-semibold text-gray-600">{chat.kind}</span>
          </button>
        ))}
        {!chats.length ? <p className="text-sm text-gray-500">Conecte um Muse ou outra IA para começar.</p> : null}
      </div>
      {activeProfile ? (
        <p className="text-xs font-semibold text-gray-600">
          Perfil ativo: @{activeProfile.handle} · {activeProfile.network}
        </p>
      ) : null}
      <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto snap-x snap-mandatory">
        {openIds.map((id) => {
          const chat = chats.find((item) => item.id === id);
          if (!chat) return null;
          return (
            <section key={id} className="flex w-[86%] shrink-0 snap-center flex-col rounded-2xl border-2 border-ink bg-white">
              <div className="flex items-center justify-between border-b border-black/10 px-3 py-2">
                <div>
                  <p className="text-sm font-extrabold">{chat.name}</p>
                  <p className="text-xs text-gray-500">{chat.kind}</p>
                </div>
                {id.startsWith("meta:") ? (
                  <Button type="button" size="sm" variant="outline" onClick={() => onOpenMeta(id)}>
                    Atualizar
                  </Button>
                ) : null}
              </div>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-2">
                {!(threads[id] || []).length ? <p className="text-sm text-gray-500">Este chat ainda está vazio.</p> : null}
                {(threads[id] || []).map((item) => (
                  <article key={item.id} className={`rounded-xl px-3 py-2 text-sm ${item.role === "user" ? "bg-pink-50" : "bg-gray-50"}`}>
                    <p className="font-bold">{item.name}</p>
                    <p className="whitespace-pre-wrap text-gray-700">{item.text}</p>
                  </article>
                ))}
              </div>
              <div className="space-y-2 border-t border-black/10 p-2">
                <Textarea
                  className="min-h-16"
                  value={drafts[id] || ""}
                  onChange={(event) => onDraft(id, event.target.value)}
                  placeholder={`Escreva para ${chat.name}`}
                />
                <div className="flex gap-2">
                  <Button type="button" size="sm" disabled={busy === id || !(drafts[id] || "").trim()} onClick={() => onSend(id, false)}>
                    Enviar
                  </Button>
                  {!id.startsWith("meta:") ? (
                    <Button type="button" size="sm" variant="outline" disabled={busy === id || !(drafts[id] || "").trim()} onClick={() => onSend(id, true)}>
                      Checagem
                    </Button>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      {openIds.filter((id) => !id.startsWith("meta:")).length > 1 ? (
        <div className="rounded-2xl border-2 border-ink bg-white p-2">
          <Label>
            Mesma mensagem para os chats abertos
            <Textarea className="min-h-14" value={drafts.shared || ""} onChange={(event) => onDraft("shared", event.target.value)} />
          </Label>
          <Button className="mt-2" type="button" size="sm" disabled={busy === "shared" || !(drafts.shared || "").trim()} onClick={onSendOpen}>
            Enviar para os chats abertos
          </Button>
        </div>
      ) : null}
      {notice ? <p className="text-xs text-gray-500">{notice}</p> : null}
    </div>
  );
}

function ProfilesScreen({ profiles, notice, onSaved, onOpen, onRemove }) {
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [network, setNetwork] = useState("instagram");
  const [accountId, setAccountId] = useState("");
  const [token, setToken] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const result = await saveMetaProfile({ name, handle, network, accountId, token });
    setToken("");
    setSaving(false);
    onSaved(result);
  }

  return (
    <div className="space-y-3 overflow-y-auto pb-4">
      <form className="space-y-3 rounded-2xl border-2 border-ink bg-white p-3" onSubmit={submit}>
        <p className="font-extrabold">Novo perfil da Meta</p>
        <Label>
          Nome
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Label>
        <Label>
          Perfil
          <Input value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="usuario" />
        </Label>
        <Label>
          Rede
          <select className="h-10 rounded-xl border-2 border-ink bg-white px-3 text-sm" value={network} onChange={(event) => setNetwork(event.target.value)}>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="threads">Threads</option>
          </select>
        </Label>
        <Label>
          ID da conta, se tiver
          <Input value={accountId} onChange={(event) => setAccountId(event.target.value)} />
        </Label>
        <Label>
          Token
          <Input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="new-password" />
        </Label>
        <p className="text-xs text-gray-500">O token fica no servidor e não volta para o celular.</p>
        <Button type="submit" disabled={saving || !name.trim() || !handle.trim()}>
          Guardar perfil
        </Button>
      </form>
      {notice ? <p className="text-xs text-gray-500">{notice}</p> : null}
      {profiles.map((profile) => (
        <article key={profile.id} className="rounded-2xl border-2 border-ink bg-white p-3">
          <p className="font-extrabold">{profile.name}</p>
          <p className="text-sm text-gray-600">
            @{profile.handle} · {profile.network} · {profile.status}
          </p>
          <div className="mt-2 flex gap-2">
            <Button type="button" size="sm" onClick={() => onOpen(profile.id)}>
              Abrir no chat
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => onRemove(profile.id)}>
              Remover
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

function AgentsScreen({ agents, notice, onSaved, onOpen, onRemove }) {
  const [kind, setKind] = useState("muse");
  const [name, setName] = useState("Muse");
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [model, setModel] = useState("muse-spark");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const result = await saveConnectedAgent({ name, url, key, model, browser: true, kind });
    setKey("");
    setSaving(false);
    onSaved(result);
  }

  return (
    <div className="space-y-3 overflow-y-auto pb-4">
      <form className="space-y-3 rounded-2xl border-2 border-ink bg-white p-3" onSubmit={submit}>
        <p className="font-extrabold">Conectar Muse ou outra IA</p>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={kind === "muse" ? "brand" : "outline"} onClick={() => { setKind("muse"); setName("Muse"); setModel("muse-spark"); }}>
            Muse
          </Button>
          <Button type="button" size="sm" variant={kind === "ai" ? "brand" : "outline"} onClick={() => { setKind("ai"); setName(""); setModel(""); }}>
            Outra IA
          </Button>
        </div>
        <Label>
          Nome do chat
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Muse da loja" />
        </Label>
        <Label>
          Modelo
          <Input value={model} onChange={(event) => setModel(event.target.value)} />
        </Label>
        <Label>
          URL
          <Input value={url} onChange={(event) => setUrl(event.target.value)} />
        </Label>
        <Label>
          Chave
          <Input type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="new-password" />
        </Label>
        <p className="text-xs text-gray-500">Cada URL vira um chat separado. A chave fica no servidor.</p>
        <Button type="submit" disabled={saving || !name.trim() || !url.trim() || !key.trim()}>
          <Plus size={16} />
          Conectar chat
        </Button>
      </form>
      {notice ? <p className="text-xs text-gray-500">{notice}</p> : null}
      {agents.map((agent) => (
        <article key={agent.id} className="rounded-2xl border-2 border-ink bg-white p-3">
          <p className="font-extrabold">{agent.name}</p>
          <p className="text-sm text-gray-600">
            {agent.kind === "muse" ? "Muse" : "IA"} · {agent.model}
          </p>
          <div className="mt-2 flex gap-2">
            <Button type="button" size="sm" onClick={() => onOpen(agent)}>
              Abrir no chat
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => onRemove(agent.id)}>
              Remover
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

function NavButton({ active, icon: Icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`flex flex-col items-center gap-1 py-1 text-xs font-bold ${active ? "text-brand" : "text-gray-500"}`}>
      <Icon size={20} />
      {label}
    </button>
  );
}

function chatItem(id, name, kind) {
  return { id, name, kind };
}

function agentThread(agent) {
  return `${agent.kind === "muse" ? "muse" : "ai"}:${agent.id}`;
}

function metaThread(profile) {
  return `meta:${profile.id}`;
}

function threadExists(id, agents, profiles) {
  const [kind, raw] = id.split(":");
  if (kind === "meta") return profiles.some((item) => item.id === raw);
  return agents.some((item) => item.id === raw);
}

function append(threads, id, message) {
  return {
    ...threads,
    [id]: [...(threads[id] || []), { id: crypto.randomUUID(), ...message }],
  };
}

function loadThreads() {
  try {
    return JSON.parse(localStorage.getItem(CHAT_KEY) || "{}");
  } catch {
    return {};
  }
}

function loadOpen() {
  try {
    const value = JSON.parse(localStorage.getItem(OPEN_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
