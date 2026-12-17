// Dados de exemplo. Quando existir a tabela de pedidos no Supabase,
// troque `listarPedidos` por uma consulta real mantendo o mesmo formato.

export const STATUS = {
  novo: { label: "Novo", className: "bg-blue-100 text-blue-800 border-blue-300" },
  preparando: { label: "Em preparo", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  enviado: { label: "Enviado", className: "bg-orange-100 text-orange-800 border-orange-300" },
  entregue: { label: "Entregue", className: "bg-green-100 text-green-800 border-green-300" },
  cancelado: { label: "Cancelado", className: "bg-gray-100 text-gray-600 border-gray-300" },
};

export const CANAIS = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  site: "Site",
};

const pedidos = [
  {
    id: "1048",
    cliente: "Mariana Souza",
    telefone: "(11) 98765-4321",
    canal: "whatsapp",
    status: "novo",
    criadoEm: "2026-12-16T10:42:00",
    pagamento: "Pix",
    itens: [
      { nome: "Kit Higiene Felina", qtd: 1, preco: 89.9 },
      { nome: "Areia Biodegradável 4kg", qtd: 2, preco: 34.5 },
    ],
    observacao: "Entregar após as 18h.",
  },
  {
    id: "1047",
    cliente: "Rafael Lima",
    telefone: "(11) 91234-5678",
    canal: "instagram",
    status: "preparando",
    criadoEm: "2026-12-16T09:15:00",
    pagamento: "Cartão de crédito",
    itens: [{ nome: "Arranhador Torre", qtd: 1, preco: 219.0 }],
  },
  {
    id: "1046",
    cliente: "Juliana Prado",
    telefone: "(13) 99876-1122",
    canal: "whatsapp",
    status: "enviado",
    criadoEm: "2026-12-15T17:30:00",
    pagamento: "Pix",
    itens: [
      { nome: "Ração Premium 3kg", qtd: 1, preco: 129.9 },
      { nome: "Sachê Salmão (cx 12)", qtd: 1, preco: 48.0 },
    ],
  },
  {
    id: "1045",
    cliente: "Carlos Mendes",
    telefone: "(41) 98888-0001",
    canal: "site",
    status: "entregue",
    criadoEm: "2026-12-15T11:05:00",
    pagamento: "Boleto",
    itens: [{ nome: "Fonte de Água 2L", qtd: 1, preco: 159.9 }],
  },
  {
    id: "1044",
    cliente: "Beatriz Nunes",
    telefone: "(11) 97777-3344",
    canal: "whatsapp",
    status: "cancelado",
    criadoEm: "2026-12-14T19:48:00",
    pagamento: "Pix",
    itens: [{ nome: "Cama Nuvem M", qtd: 1, preco: 139.0 }],
    observacao: "Cliente desistiu da compra.",
  },
  {
    id: "1043",
    cliente: "Thiago Alves",
    telefone: "(21) 96666-5566",
    canal: "whatsapp",
    status: "entregue",
    criadoEm: "2026-12-14T14:20:00",
    pagamento: "Cartão de crédito",
    itens: [
      { nome: "Brinquedo Varinha Pena", qtd: 3, preco: 19.9 },
      { nome: "Petisco Natural", qtd: 2, preco: 24.9 },
    ],
  },
  {
    id: "1042",
    cliente: "Fernanda Rocha",
    telefone: "(11) 95555-7788",
    canal: "instagram",
    status: "novo",
    criadoEm: "2026-12-16T11:02:00",
    pagamento: "Pix",
    itens: [{ nome: "Coleira com Guizo", qtd: 2, preco: 29.9 }],
  },
];

export function totalDoPedido(pedido) {
  return pedido.itens.reduce((soma, item) => soma + item.qtd * item.preco, 0);
}

export async function listarPedidos() {
  return pedidos.map((p) => ({ ...p, total: totalDoPedido(p) }));
}
