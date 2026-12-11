import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { reaisParaCentavos } from "@/lib/money/cents";
import { buildOpportunityFingerprint } from "@/lib/monitoring/fingerprint";
import type { OfertaVoo } from "@/types/flight";
import { jaNotificado } from "./store";

export interface OfertaAnalisada {
  oferta: OfertaVoo;
  fingerprint: string;
  precoEurCentavos: number;
  precoBrlCentavos: number;
  bagagemExigidaMalas: number;
  bagagemConfirmadaMalas: number;
  bagagemCustoAdicionalCentavos: number;
  disponibilidadeConfirmada: boolean;
  elegivel: boolean;
  motivos: string[];
}

function eurParaBrlCentavos(precoEur: number, rate: number): number {
  return reaisParaCentavos(precoEur * rate);
}

/**
 * Avalia se o total do grupo (3 pax) cabe no limiar BRL,
 * com bagagem confirmada e ainda não notificada.
 */
export function analisarOferta(
  oferta: OfertaVoo,
  opts?: {
    precoMaximoCentavos?: number;
    eurBrlRate?: number;
    malasExigidas?: number;
    /** Se true, não marca como inelegível por já ter sido notificada. */
    ignorarIdempotencia?: boolean;
  },
): OfertaAnalisada {
  const precoMaximo =
    opts?.precoMaximoCentavos ?? MONITOR_DEFAULTS.precoMaximoCentavos;
  const rate = opts?.eurBrlRate ?? MONITOR_DEFAULTS.eurBrlRate;
  const malasExigidas =
    opts?.malasExigidas ?? MONITOR_DEFAULTS.malasExigidasTotal;

  // Mock: se bagagemIncluida, confirmamos as malas exigidas; senão 0 (não elegível).
  const bagagemConfirmadaMalas = oferta.bagagemIncluida ? malasExigidas : 0;
  const bagagemCustoAdicionalCentavos = 0;
  const disponibilidadeConfirmada = true;

  // Após normalizarOfertaParaBrl, preços já vêm em BRL (moeda=BRL).
  const precoBrlCentavos =
    (oferta.moeda === "BRL"
      ? reaisParaCentavos(oferta.precoTotalEur)
      : eurParaBrlCentavos(oferta.precoTotalEur, rate)) +
    bagagemCustoAdicionalCentavos;
  const precoEurCentavos =
    oferta.moeda === "BRL"
      ? reaisParaCentavos(oferta.precoTotalEur / rate)
      : reaisParaCentavos(oferta.precoTotalEur);

  const numeroVoo = oferta.segmentos[0]?.numeroVoo ?? "";
  const itinerarioKey = oferta.segmentos
    .map((s) => `${s.origem}-${s.destino}-${s.numeroVoo}`)
    .join(">");

  const fingerprint = buildOpportunityFingerprint({
    origem: oferta.origem,
    destino: oferta.destino,
    dataPartidaIso:
      oferta.segmentos[0]?.partida ?? `${oferta.dataIda}T00:00:00.000Z`,
    companhia: oferta.companhiaPrincipal,
    numeroVoo,
    itinerarioKey,
    classeTarifaria: "economy",
    bagagemExigidaMalas: malasExigidas,
    bagagemConfirmadaMalas,
    bagagemCustoAdicionalCentavos,
  });

  const motivos: string[] = [];
  if (precoBrlCentavos > precoMaximo) motivos.push("acima_do_limiar");
  if (bagagemConfirmadaMalas < malasExigidas) {
    motivos.push("bagagem_nao_confirmada");
  }
  if (!disponibilidadeConfirmada) {
    motivos.push("disponibilidade_nao_confirmada");
  }
  if (!opts?.ignorarIdempotencia && jaNotificado(fingerprint)) {
    motivos.push("ja_notificado");
  }

  return {
    oferta,
    fingerprint,
    precoEurCentavos,
    precoBrlCentavos,
    bagagemExigidaMalas: malasExigidas,
    bagagemConfirmadaMalas,
    bagagemCustoAdicionalCentavos,
    disponibilidadeConfirmada,
    elegivel: motivos.length === 0,
    motivos,
  };
}
