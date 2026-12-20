export function statusVariant(status) {
  if (["ligado", "trabalhando", "publicado", "aprovado", "pronta", "SUCCESS"].includes(status)) return "brand";
  if (["falhou", "recusado", "FAIL"].includes(status)) return "destructive";
  if (["atencao", "precisa", "pendente", "na fila", "sem chave", "restrita", "PROCESSING"].includes(status)) return "sun";
  return "default";
}
