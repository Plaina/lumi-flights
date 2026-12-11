import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import type { OfertaVoo } from "@/types/flight";

/**
 * Converte o preço da oferta para BRL (campo precoTotalEur passa a guardar R$).
 * Providers podem devolver EUR ou BRL via `moeda`.
 */
export function normalizarOfertaParaBrl(oferta: OfertaVoo): OfertaVoo {
  if (oferta.moeda === "BRL") return oferta;

  const rate = MONITOR_DEFAULTS.eurBrlRate;
  const total = Number(oferta.precoTotalEur) * rate;
  const porPax = Number(oferta.precoPorPassageiroEur) * rate;

  return {
    ...oferta,
    precoTotalEur: Math.round(total * 100) / 100,
    precoPorPassageiroEur: Math.round(porPax * 100) / 100,
    moeda: "BRL",
  };
}

export function normalizarOfertasParaBrl(ofertas: OfertaVoo[]): OfertaVoo[] {
  return ofertas.map(normalizarOfertaParaBrl);
}
