export function statusVariant(status) {
  if (["ligado", "trabalhando", "publicado", "aprovado", "pronta"].includes(status)) return "brand";
  if (["falhou", "recusado"].includes(status)) return "destructive";
  if (["atencao", "precisa", "pendente", "na fila", "sem chave", "restrita"].includes(status)) return "sun";
  return "default";
}
