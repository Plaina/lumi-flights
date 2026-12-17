import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { montarLinkCompra } from "@/lib/flights/booking-link";
import { reaisParaCentavos } from "@/lib/money/cents";
import type { Oportunidade } from "@/types/opportunity";
import type { ConfiguracaoBusca } from "@/types/search-config";
import { buscarVoos } from "./flights/search";
import type { OportunidadeAlertavel } from "./monitoring/store";

function precoBrlCentavos(precoTotalEur: number): number {
  return reaisParaCentavos(precoTotalEur * MONITOR_DEFAULTS.eurBrlRate);
}

function idSite(ofertaId: string): string {
  return `oport-site-${ofertaId}`;
}

/**
 * Oportunidades do site: total do grupo até R$ 15.000 (SITE_PRECO_MAXIMO).
 * O alerta WhatsApp continua no limiar mais apertado (R$ 12.000).
 */
export async function listarOportunidades(
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
): Promise<Oportunidade[]> {
  const ofertas = await buscarVoos(config);
  const limiarSite = MONITOR_DEFAULTS.sitePrecoMaximoCentavos;
  const limiarAlerta = MONITOR_DEFAULTS.precoMaximoCentavos;

  const oportunidades: Oportunidade[] = [];

  for (const oferta of ofertas) {
    const brl = precoBrlCentavos(oferta.precoTotalEur);
    if (brl > limiarSite) continue;

    const economiaEstimadaEur = Math.max(
      0,
      Math.round(
        limiarSite / 100 / MONITOR_DEFAULTS.eurBrlRate - oferta.precoTotalEur,
      ),
    );

    oportunidades.push({
      id: idSite(oferta.id),
      oferta,
      motivo: brl <= limiarAlerta ? "abaixo_do_limiar" : "menor_preco_periodo",
      economiaEstimadaEur,
      detectadaEm: oferta.capturadoEm,
      isSimulated: true,
    });
  }

  return oportunidades.sort(
    (a, b) => a.oferta.precoTotalEur - b.oferta.precoTotalEur,
  );
}

/** Resolve detalhe a partir do id da lista do site (`oport-site-…`). */
export async function obterOportunidadeSitePorId(
  id: string,
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
): Promise<OportunidadeAlertavel | null> {
  const lista = await listarOportunidades(config);
  const encontrada = lista.find((o) => o.id === id);
  if (!encontrada) return null;

  const oferta = encontrada.oferta;
  const brl = precoBrlCentavos(oferta.precoTotalEur);
  const malas =
    oferta.malasDespachadasPorPassageiro *
    (CONFIGURACAO_PADRAO.passageiros.adultos +
      CONFIGURACAO_PADRAO.passageiros.criancas);
  const compra = montarLinkCompra({
    companhia: oferta.companhiaPrincipal,
    origem: oferta.origem,
    destino: oferta.destino,
    dataIda: oferta.dataIda,
  });

  return {
    id: encontrada.id,
    fingerprint: `site|${oferta.id}`,
    origem: oferta.origem,
    destino: oferta.destino,
    dataIda: oferta.dataIda,
    companhia: oferta.companhiaPrincipal,
    numeroVoo: oferta.segmentos[0]?.numeroVoo ?? "",
    escalas: oferta.escalas,
    duracaoMinutos: oferta.duracaoTotalMinutos,
    precoEurCentavos: reaisParaCentavos(oferta.precoTotalEur),
    precoBrlCentavos: brl,
    bagagemExigidaMalas: MONITOR_DEFAULTS.malasExigidasTotal,
    bagagemConfirmadaMalas: oferta.bagagemIncluida ? malas : 0,
    bagagemCustoAdicionalCentavos: 0,
    disponibilidadeConfirmada: true,
    isSimulated: Boolean(oferta.isSimulated),
    link: `${MONITOR_DEFAULTS.publicWebUrl}/#/oportunidade/${encodeURIComponent(encontrada.id)}`,
    linkCompra: compra.url,
    linksCompraExtra: compra.alternativas,
    fonteLabel: compra.fonteLabel,
    companhiaUrl: compra.companhiaUrl,
    detectadaEm: encontrada.detectadaEm,
  };
}
