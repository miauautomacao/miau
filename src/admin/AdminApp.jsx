import { MiauLogo } from "../assets/MiauLogo";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { go } from "../lib/utils";
import { APPROACH, BRAND_PLAN, COMBOS, MARKETS, PRICES, PRODUCTS, RULES, VALUE_RANK } from "./brandPlan";
import {
  APPROACH as MUDATECA_APPROACH,
  CATEGORIES,
  CHARGE,
  CUSTOMERS,
  MARKET_FIGURES,
  MUDATECA_PLAN,
  PAYMENTS,
  PRICE_RULE,
  PRODUCTS as MUDATECA_PRODUCTS,
  STORE_FACTS,
  TODAY_OFFERS,
  VALUE_RANK as MUDATECA_VALUE,
} from "./mudatecaPlan";
import {
  ACTIONS,
  CHANNELS,
  EMPTY_NOW,
  LIVE_NOW,
  MARKETING_PLAN,
  MESSAGES,
  SHELVES,
  UNAVAILABLE,
} from "./marketingPlan";

const DOCS = [
  {
    path: "/admin/planejamento-de-marca/miau",
    title: BRAND_PLAN.title,
    text: "Produtos, mercados, valor, abordagem e preços da MIAU.",
  },
  {
    path: "/admin/planejamento-de-marca/mudateca",
    title: MUDATECA_PLAN.title,
    text: "Produtos da loja, clientes possíveis, valor, abordagem e preço.",
  },
  {
    path: "/admin/planejamento-de-marca/marketing",
    title: MARKETING_PLAN.title,
    text: "O que a loja já mostra, o que está vazio e o que dá para fazer sem inventar venda.",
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
  const mudateca = view === "/admin/planejamento-de-marca/mudateca";
  const marketing = view === "/admin/planejamento-de-marca/marketing";
  const hub = docsArea && !miau && !mudateca && !marketing;

  return (
    <div className="min-h-screen bg-[#fff7fb] font-sans text-ink">
      <header className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <button type="button" onClick={() => go("/admin")} className="w-24 text-left">
            <MiauLogo />
          </button>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">Admin</p>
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
          {mudateca ? <MudatecaPlan /> : null}
          {marketing ? <MarketingPlan /> : null}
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
          <p className="text-sm text-gray-600">Documentos internos da MIAU e da Mudateca.</p>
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

function MudatecaPlan() {
  return (
    <article className="space-y-6">
      <Card>
        <CardHeader>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">Planejamento de marca</p>
          <CardTitle className="text-3xl">{MUDATECA_PLAN.title}</CardTitle>
          <p className="text-gray-600">{MUDATECA_PLAN.subtitle}</p>
          <p className="text-sm text-gray-500">Atualizado em {MUDATECA_PLAN.updated}</p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>{MUDATECA_PLAN.note}</p>
          <p>
            Loja publicada:{" "}
            <a className="font-bold text-brand underline" href={MUDATECA_PLAN.store}>
              {MUDATECA_PLAN.store}
            </a>
          </p>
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

      <Section title="A loja">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {STORE_FACTS.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="1. Produtos que estão na loja">
        <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((item) => (
            <Card key={item.name}>
              <CardContent className="p-4">
                <p className="text-2xl font-black text-brand">{item.count}</p>
                <p className="text-sm font-bold">{item.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="overflow-x-auto rounded-2xl border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Produto</th>
                <th className="whitespace-nowrap p-3">Categoria</th>
                <th className="whitespace-nowrap p-3">Custo</th>
                <th className="whitespace-nowrap p-3">Frete</th>
                <th className="whitespace-nowrap p-3">Venda</th>
                <th className="whitespace-nowrap p-3">Lucro</th>
              </tr>
            </thead>
            <tbody>
              {MUDATECA_PRODUCTS.map((item) => (
                <tr key={item.id} className="border-t border-black/10">
                  <td className="p-3">
                    <p className="font-bold">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.id}</p>
                  </td>
                  <td className="whitespace-nowrap p-3">{item.category}</td>
                  <td className="whitespace-nowrap p-3">{item.cost}</td>
                  <td className="whitespace-nowrap p-3">{item.freight}</td>
                  <td className="whitespace-nowrap p-3 font-bold">{item.price}</td>
                  <td className="whitespace-nowrap p-3">{item.profit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Ofertas do dia em 28 de dezembro de 2026">
        <div className="overflow-x-auto rounded-2xl border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Produto</th>
                <th className="p-3">Selo</th>
                <th className="p-3">Preço anterior</th>
                <th className="p-3">Preço do dia</th>
              </tr>
            </thead>
            <tbody>
              {TODAY_OFFERS.map((item) => (
                <tr key={item.title} className="border-t border-black/10">
                  <td className="p-3 font-bold">{item.title}</td>
                  <td className="p-3">{item.off}</td>
                  <td className="p-3">{item.from}</td>
                  <td className="p-3">{item.to}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="2. Clientes possíveis">
        <div className="grid gap-3">
          {CUSTOMERS.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle className="text-lg">{item.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.why}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="3. O que tem mais valor de mercado">
        <div className="space-y-3">
          {MUDATECA_VALUE.map((item) => (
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
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {MARKET_FIGURES.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="4. Como abordar esses clientes">
        <div className="grid gap-3 md:grid-cols-2">
          {MUDATECA_APPROACH.map((item) => (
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
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {PRICE_RULE.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
        <div className="grid gap-3 md:grid-cols-2">
          {CHARGE.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.text}</CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {PAYMENTS.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle className="text-lg">{item.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.detail}</CardContent>
            </Card>
          ))}
        </div>
      </Section>
    </article>
  );
}

function MarketingPlan() {
  return (
    <article className="space-y-6">
      <Card>
        <CardHeader>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-brand">Planejamento de marca</p>
          <CardTitle className="text-3xl">{MARKETING_PLAN.title}</CardTitle>
          <p className="text-gray-600">{MARKETING_PLAN.subtitle}</p>
          <p className="text-sm text-gray-500">Atualizado em {MARKETING_PLAN.updated}</p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>{MARKETING_PLAN.note}</p>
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

      <Section title="1. O que já está no ar">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {LIVE_NOW.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="2. O que está vazio ou indisponível">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {EMPTY_NOW.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="3. Canais publicados">
        <div className="grid gap-3 md:grid-cols-2">
          {CHANNELS.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle className="text-lg">{item.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.fact}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="4. Faixas para usar">
        <div className="grid gap-3">
          {SHELVES.map((item) => (
            <Card key={item.name}>
              <CardHeader>
                <CardTitle className="text-lg">{item.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.use}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="5. Mensagens permitidas">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {MESSAGES.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="6. O que fazer">
        <div className="grid gap-3 md:grid-cols-2">
          {ACTIONS.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700">{item.text}</CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="7. Números que não estão disponíveis">
        <Card>
          <CardContent className="space-y-2 p-5 text-sm text-gray-700">
            {UNAVAILABLE.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </CardContent>
        </Card>
      </Section>
    </article>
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
