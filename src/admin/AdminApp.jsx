import { useEffect, useState } from "react";
import { MiauLogo } from "../assets/MiauLogo";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Label } from "../components/ui/field";
import { go } from "../lib/utils";
import {
  ADMIN_EMAIL,
  changeAdminPassword,
  loadAdminSession,
  loadAdminStatus,
  loginAdmin,
  logoutAdmin,
} from "./auth";
import { APPROACH, BRAND_PLAN, COMBOS, MARKETS, PRICES, PRODUCTS, RULES, VALUE_RANK } from "./brandPlan";

const DOCS = [
  {
    path: "/admin/planejamento-de-marca/miau",
    title: BRAND_PLAN.title,
    text: "Produtos, mercados, valor, abordagem e preços da MIAU.",
  },
];

export function AdminApp({ path }) {
  const view = path.replace(/\/$/, "") || "/admin";
  const docsArea =
    view === "/admin" ||
    view === "/admin/planejamento-de-marca" ||
    view === "/admin/planejamento" ||
    view.startsWith("/admin/planejamento-de-marca/");
  const miau = view === "/admin/planejamento-de-marca/miau";
  const passwordView = view === "/admin/senha";
  const hub = docsArea && !miau;
  const [gate, setGate] = useState("loading");
  const [passwordSet, setPasswordSet] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadAdminStatus(), loadAdminSession()]).then(([status, session]) => {
      if (!active) return;
      setPasswordSet(Boolean(status.passwordSet));
      setOffline(Boolean(status.offline));
      if (session.ok) {
        setMustChangePassword(Boolean(session.mustChangePassword));
        setGate(session.mustChangePassword ? "password" : "ready");
        return;
      }
      setGate("login");
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(email, password) {
    const result = await loginAdmin(email, password);
    if (!result.ok) return result.detail || "Não foi possível entrar.";
    setMustChangePassword(Boolean(result.mustChangePassword));
    setGate(result.mustChangePassword ? "password" : "ready");
    if (result.mustChangePassword) go("/admin/senha");
    else go("/admin");
    return "";
  }

  async function handlePassword(input) {
    const result = await changeAdminPassword(input);
    if (!result.ok) return result.detail || "Não foi possível alterar a senha.";
    setPasswordSet(true);
    setMustChangePassword(false);
    setGate("ready");
    go("/admin");
    return "";
  }

  async function handleLogout() {
    await logoutAdmin();
    setMustChangePassword(false);
    setGate("login");
    go("/admin");
  }

  if (gate === "loading") {
    return <p className="p-8 font-sans text-ink">Abrindo o admin…</p>;
  }

  if (gate === "login") {
    return <AdminLogin passwordSet={passwordSet} offline={offline} onLogin={handleLogin} />;
  }

  if (gate === "password" || passwordView) {
    return (
      <AdminPassword
        firstAccess={mustChangePassword || !passwordSet}
        onSave={handlePassword}
        onCancel={mustChangePassword ? null : () => go("/admin")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fff7fb] font-sans text-ink">
      <header className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <button type="button" onClick={() => go("/admin")} className="w-24 text-left">
            <MiauLogo />
          </button>
          <div className="flex items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">Admin</p>
            <Button type="button" variant="outline" size="sm" onClick={() => go("/admin/senha")}>
              Alterar senha
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
              Sair
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border-2 border-ink bg-white p-3">
          <p className="px-2 pb-2 text-xs font-black uppercase tracking-[0.14em] text-gray-500">Menu</p>
          <button
            type="button"
            onClick={() => go("/admin/planejamento-de-marca")}
            className={`block w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${hub ? "border-2 border-ink bg-sun shadow-hard" : "hover:text-brand"}`}
          >
            Planejamento de marca
          </button>
          <div className="mt-2 space-y-1">
            {DOCS.map((item) => {
              const active = view === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`block w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${active ? "border-2 border-ink bg-sun shadow-hard" : "hover:text-brand"}`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </aside>
        <main>
          {miau ? <BrandPlan /> : null}
          {hub ? <DocsHome /> : null}
        </main>
      </div>
    </div>
  );
}

function DocsHome() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Planejamento de marca</CardTitle>
          <p className="text-sm text-gray-600">Documento interno da MIAU.</p>
        </CardHeader>
      </Card>
      <div className="grid gap-3">
        {DOCS.map((item) => (
          <Card key={item.path}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <p className="text-sm text-gray-600">{item.text}</p>
            </CardHeader>
            <CardContent>
              <Button type="button" onClick={() => go(item.path)}>
                Abrir documento
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BrandPlan() {
  return (
    <article className="space-y-6">
      <Card>
        <CardHeader>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">Planejamento de marca</p>
          <CardTitle className="text-3xl">{BRAND_PLAN.title}</CardTitle>
          <p className="text-gray-600">{BRAND_PLAN.subtitle}</p>
          <p className="text-sm text-gray-500">Atualizado em {BRAND_PLAN.updated}</p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>
            A MIAU tira o operacional do caminho. No WhatsApp, a equipe atende no mesmo número. Nas redes, a marca produz e publica com aprovação. No celular, vários Muse, perfis da Meta e outras IAs ficam na mesma tela.
          </p>
          <p>{BRAND_PLAN.note}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => go("/admin/planejamento-de-marca")}>
              Voltar aos documentos
            </Button>
            <Button type="button" variant="outline" onClick={() => window.print()}>
              Imprimir ou salvar em PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <Section title="1. Produtos">
        <div className="grid gap-3">
          {PRODUCTS.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle>{item.name}</CardTitle>
                <p className="text-sm font-semibold text-brand">{item.also}</p>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-700">
                <p>{item.what}</p>
                <p><strong>Para quem:</strong> {item.forWho}</p>
                <p><strong>Valor:</strong> {item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="2. Mercados possíveis">
        <div className="overflow-x-auto rounded-2xl border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Mercado</th>
                <th className="p-3">Exemplos</th>
                <th className="p-3">Por que compra</th>
                <th className="p-3">Oferta</th>
              </tr>
            </thead>
            <tbody>
              {MARKETS.map((item) => (
                <tr key={item.name} className="border-t border-black/10">
                  <td className="p-3 font-bold">{item.name}</td>
                  <td className="p-3">{item.examples}</td>
                  <td className="p-3">{item.why}</td>
                  <td className="p-3">{item.offer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="3. O que tem mais valor de mercado">
        <div className="space-y-3">
          {VALUE_RANK.map((item) => (
            <Card key={item.rank}>
              <CardContent className="flex gap-4 p-5">
                <p className="text-2xl font-black text-brand">{item.rank}</p>
                <div>
                  <p className="font-black">{item.name}</p>
                  <p className="mt-1 text-sm text-gray-700">{item.why}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="4. Como abordar os clientes">
        <div className="grid gap-3 md:grid-cols-2">
          {APPROACH.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.text}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="5. Quanto cobrar">
        <div className="space-y-4">
          {PRICES.map((item) => (
            <Card key={item.product}>
              <CardHeader>
                <CardTitle>{item.product}</CardTitle>
                <p className="text-sm text-gray-600">Implantação: {item.setup}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {item.plans.map((plan) => (
                  <div key={plan.name} className="rounded-xl border border-black/10 p-3">
                    <p className="font-black">{plan.name} · {plan.price}</p>
                    <p className="text-sm text-gray-600">{plan.includes}</p>
                  </div>
                ))}
                <p className="text-sm text-gray-600">{item.extra}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="6. Combos">
        <div className="grid gap-3 md:grid-cols-3">
          {COMBOS.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle>{item.name}</CardTitle>
                <p className="text-xl font-black text-brand">{item.price}</p>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.includes}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="7. Regras comerciais">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {RULES.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>
    </article>
  );
}

function AdminLogin({ passwordSet, offline, onLogin }) {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [detail, setDetail] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setDetail("");
    const message = await onLogin(email, password);
    setSending(false);
    if (message) setDetail(message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fff7fb] px-4 font-sans text-ink">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-3 w-24">
            <MiauLogo />
          </div>
          <CardTitle>Acesso ao admin</CardTitle>
          <p className="text-sm text-gray-600">
            {passwordSet
              ? "Entre com o e-mail e a senha do admin."
              : "No primeiro acesso, entre com o e-mail. Em seguida você define a senha."}
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <Label>
              E-mail
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </Label>
            {passwordSet ? (
              <Label>
                Senha
                <Input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </Label>
            ) : null}
            {offline ? <p className="text-sm text-gray-600">O servidor do admin precisa estar ligado para entrar.</p> : null}
            {detail ? <p className="text-sm font-semibold text-brand">{detail}</p> : null}
            <Button type="submit" className="w-full" disabled={sending || offline}>
              Entrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminPassword({ firstAccess, onSave, onCancel }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [detail, setDetail] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setDetail("");
    const message = await onSave({ current, next, confirm });
    setSending(false);
    if (message) setDetail(message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fff7fb] px-4 font-sans text-ink">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{firstAccess ? "Defina a senha do admin" : "Alterar senha"}</CardTitle>
          <p className="text-sm text-gray-600">
            {firstAccess
              ? "Este é o primeiro acesso. Escolha a senha que vai usar daqui para frente."
              : "Informe a senha atual e a senha nova."}
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            {firstAccess ? null : (
              <Label>
                Senha atual
                <Input
                  type="password"
                  value={current}
                  onChange={(event) => setCurrent(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </Label>
            )}
            <Label>
              Senha nova
              <Input
                type="password"
                value={next}
                onChange={(event) => setNext(event.target.value)}
                autoComplete="new-password"
                required
              />
            </Label>
            <Label>
              Confirmar senha
              <Input
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="new-password"
                required
              />
            </Label>
            {detail ? <p className="text-sm font-semibold text-brand">{detail}</p> : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={sending}>
                Salvar senha
              </Button>
              {onCancel ? (
                <Button type="button" variant="outline" onClick={onCancel}>
                  Voltar
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-black">{title}</h2>
      {children}
    </section>
  );
}
