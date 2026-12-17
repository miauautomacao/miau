import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, X, Package, Clock, Truck, Wallet } from "lucide-react";
import { MiauLogo } from "../assets/MiauLogo";
import { STATUS, CANAIS, listarPedidos } from "../data/pedidos";

const LARANJA = "#F88C39";
const ROSA = "#F82D8C";

const moeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const dataHora = (iso) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

function StatusBadge({ status }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ${s.className}`}>
      {s.label}
    </span>
  );
}

function Resumo({ icon: Icon, label, valor, cor }) {
  return (
    <div className="rounded-2xl bg-gray-100 p-5 flex items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl border-2 border-black flex items-center justify-center flex-shrink-0"
        style={{ background: cor }}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-black">{valor}</p>
      </div>
    </div>
  );
}

function DetalhePedido({ pedido, onClose, onStatus }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside
        className="relative w-full max-w-md h-full bg-white shadow-xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label={`Pedido #${pedido.id}`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <p className="text-sm text-gray-500">{dataHora(pedido.criadoEm)}</p>
            <h2 className="text-2xl font-black">Pedido #{pedido.id}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100" aria-label="Fechar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <section>
            <h3 className="font-bold mb-2">Cliente</h3>
            <p className="font-medium">{pedido.cliente}</p>
            <p className="text-sm text-gray-500">{pedido.telefone}</p>
            <p className="text-sm text-gray-500">Canal: {CANAIS[pedido.canal]}</p>
          </section>

          <section>
            <h3 className="font-bold mb-2">Itens</h3>
            <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {pedido.itens.map((item) => (
                <li key={item.nome} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <span>
                    {item.qtd}× {item.nome}
                  </span>
                  <span className="font-semibold whitespace-nowrap">{moeda(item.qtd * item.preco)}</span>
                </li>
              ))}
              <li className="flex justify-between px-4 py-3 font-black">
                <span>Total</span>
                <span>{moeda(pedido.total)}</span>
              </li>
            </ul>
            <p className="text-sm text-gray-500 mt-2">Pagamento: {pedido.pagamento}</p>
          </section>

          {pedido.observacao && (
            <section>
              <h3 className="font-bold mb-2">Observação</h3>
              <p className="text-sm bg-yellow-50 rounded-xl p-4">{pedido.observacao}</p>
            </section>
          )}

          <section>
            <label htmlFor="status-pedido" className="font-bold block mb-2">
              Status
            </label>
            <select
              id="status-pedido"
              value={pedido.status}
              onChange={(e) => onStatus(pedido.id, e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-900 rounded-xl font-semibold bg-white"
            >
              {Object.entries(STATUS).map(([valor, s]) => (
                <option key={valor} value={valor}>
                  {s.label}
                </option>
              ))}
            </select>
          </section>
        </div>
      </aside>
    </div>
  );
}

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [busca, setBusca] = useState("");
  const [selecionadoId, setSelecionadoId] = useState(null);

  useEffect(() => {
    listarPedidos().then((dados) => {
      setPedidos(dados);
      setCarregando(false);
    });
  }, []);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const digitos = termo.replace(/\D/g, "");
    return pedidos
      .filter((p) => filtro === "todos" || p.status === filtro)
      .filter(
        (p) =>
          !termo ||
          p.cliente.toLowerCase().includes(termo) ||
          p.id.includes(termo) ||
          (digitos && p.telefone.replace(/\D/g, "").includes(digitos))
      )
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  }, [pedidos, filtro, busca]);

  const contagem = useMemo(() => {
    const c = { todos: pedidos.length };
    for (const p of pedidos) c[p.status] = (c[p.status] || 0) + 1;
    return c;
  }, [pedidos]);

  const faturamento = pedidos
    .filter((p) => p.status !== "cancelado")
    .reduce((soma, p) => soma + p.total, 0);

  const selecionado = pedidos.find((p) => p.id === selecionadoId);

  const mudarStatus = (id, status) =>
    setPedidos((lista) => lista.map((p) => (p.id === id ? { ...p, status } : p)));

  return (
    <div className="min-h-screen bg-white text-gray-900" style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif" }}>
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#/" className="w-32" aria-label="Voltar para o início">
            <MiauLogo />
          </a>
          <a href="#/" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-pink-500 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Voltar ao site
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-4xl md:text-5xl font-black mb-2" style={{ letterSpacing: "-1px" }}>
          Pedidos
        </h1>
        <p className="text-gray-500 mb-8">Acompanhe e atualize os pedidos que chegam pelos seus canais.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <Resumo icon={Package} label="Total de pedidos" valor={contagem.todos} cor="#fff" />
          <Resumo icon={Clock} label="Novos" valor={contagem.novo || 0} cor={LARANJA} />
          <Resumo icon={Truck} label="Em preparo / enviados" valor={(contagem.preparando || 0) + (contagem.enviado || 0)} cor="#FDE68A" />
          <Resumo icon={Wallet} label="Faturamento" valor={moeda(faturamento)} cor={ROSA} />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {[["todos", "Todos"], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])].map(([valor, label]) => {
              const ativo = filtro === valor;
              return (
                <button
                  key={valor}
                  onClick={() => setFiltro(valor)}
                  aria-pressed={ativo}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-colors ${
                    ativo ? "border-black" : "border-gray-200 hover:border-gray-900"
                  }`}
                  style={ativo ? { background: LARANJA } : undefined}
                >
                  {label} <span className="opacity-60">{contagem[valor] || 0}</span>
                </button>
              );
            })}
          </div>
          <div className="relative lg:ml-auto lg:w-80">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por cliente, nº ou telefone"
              aria-label="Buscar pedidos"
              className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-gray-900 outline-none"
            />
          </div>
        </div>

        {carregando ? (
          <p className="text-gray-500 py-16 text-center">Carregando pedidos…</p>
        ) : visiveis.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-200 py-16 text-center">
            <p className="font-bold text-lg mb-1">Nenhum pedido encontrado</p>
            <p className="text-gray-500 text-sm">Tente outro filtro ou termo de busca.</p>
          </div>
        ) : (
          <>
            {/* Tabela (telas médias e grandes) */}
            <div className="hidden md:block rounded-3xl border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left text-gray-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Pedido</th>
                    <th className="px-6 py-3 font-semibold">Cliente</th>
                    <th className="px-6 py-3 font-semibold">Canal</th>
                    <th className="px-6 py-3 font-semibold">Data</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visiveis.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelecionadoId(p.id)}
                      className="cursor-pointer hover:bg-orange-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-bold">
                        <button className="hover:underline" onClick={() => setSelecionadoId(p.id)}>
                          #{p.id}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{p.cliente}</p>
                        <p className="text-gray-500 text-xs">{p.telefone}</p>
                      </td>
                      <td className="px-6 py-4">{CANAIS[p.canal]}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{dataHora(p.criadoEm)}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-6 py-4 text-right font-bold whitespace-nowrap">{moeda(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cartões (celular) */}
            <ul className="md:hidden space-y-3">
              {visiveis.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setSelecionadoId(p.id)}
                    className="w-full text-left rounded-2xl bg-gray-100 p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black">#{p.id}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <div>
                      <p className="font-medium">{p.cliente}</p>
                      <p className="text-gray-500 text-xs">
                        {CANAIS[p.canal]} · {dataHora(p.criadoEm)}
                      </p>
                    </div>
                    <p className="font-bold">{moeda(p.total)}</p>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      {selecionado && (
        <DetalhePedido pedido={selecionado} onClose={() => setSelecionadoId(null)} onStatus={mudarStatus} />
      )}
    </div>
  );
}
