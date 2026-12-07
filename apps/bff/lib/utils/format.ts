export function formatarEuro(valor: number): string {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(valor);
}

export function formatarDuracao(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}

export function formatarData(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatarDataHora(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function rotuloEscalas(escalas: number): string {
  if (escalas === 0) return "Direto";
  if (escalas === 1) return "1 escala";
  return `${escalas} escalas`;
}

export function rotuloMotivoOportunidade(
  motivo: "abaixo_do_limiar" | "menor_preco_periodo" | "direto_com_bom_preco",
): string {
  switch (motivo) {
    case "abaixo_do_limiar":
      return "Abaixo do limiar";
    case "menor_preco_periodo":
      return "Menor preço do período";
    case "direto_com_bom_preco":
      return "Direto com bom preço";
  }
}
