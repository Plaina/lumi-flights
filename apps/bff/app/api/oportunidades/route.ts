import { resolverConfiguracao } from "@/lib/config/resolve-search";
import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { formatarBrlDeCentavos } from "@/lib/money/cents";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { jsonOk, optionsOk } from "@/lib/api/cors";
import { listarOportunidades } from "@/services/opportunities";
import { listarOportunidadesPersistidas } from "@/services/monitoring/opportunity-repository";
import type { OportunidadeAlertavel } from "@/services/monitoring/store";
import { obterFlightProvider } from "@/services/flights/search";

export function OPTIONS() {
  return optionsOk();
}

function alertavelParaLista(op: OportunidadeAlertavel) {
  const limiarAlerta = MONITOR_DEFAULTS.precoMaximoCentavos;
  const precoBrl = op.precoBrlCentavos / 100;
  const totalPax =
    MONITOR_DEFAULTS.malasExigidasTotal /
    MONITOR_DEFAULTS.malasExigidasPorPassageiro;
  return {
    id: op.id,
    motivo:
      op.precoBrlCentavos <= limiarAlerta
        ? "abaixo_do_limiar"
        : "menor_preco_periodo",
    economiaEstimadaEur: Math.max(
      0,
      Math.round(
        MONITOR_DEFAULTS.sitePrecoMaximoCentavos / 100 - precoBrl,
      ),
    ),
    detectadaEm: op.detectadaEm,
    isSimulated: Boolean(op.isSimulated),
    linkCompra: op.linkCompra,
    fonteLabel: op.fonteLabel,
    precoBrlCentavos: op.precoBrlCentavos,
    bagagemExigidaMalas: op.bagagemExigidaMalas,
    bagagemConfirmadaMalas: op.bagagemConfirmadaMalas,
    oferta: {
      id: op.id,
      origem: op.origem,
      destino: op.destino,
      dataIda: op.dataIda,
      companhiaPrincipal: op.companhia,
      // Campo histórico: valor TOTAL do grupo em BRL para a UI
      precoTotalEur: precoBrl,
      precoPorPassageiroEur: precoBrl / totalPax,
      moeda: "BRL",
      duracaoTotalMinutos: op.duracaoMinutos,
      escalas: op.escalas,
      isSimulated: Boolean(op.isSimulated),
      capturadoEm: op.detectadaEm,
      bagagemIncluida: op.bagagemConfirmadaMalas > 0,
      malasDespachadasPorPassageiro:
        MONITOR_DEFAULTS.malasExigidasPorPassageiro,
    },
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = resolverConfiguracao(url.searchParams);

  const provider = obterFlightProvider();
  const persistidasRaw = await listarOportunidadesPersistidas({
    origem: config.origem,
    destino: config.destino,
  });

  // Com APIs reais, escondemos ofertas mock antigas (ex.: SIM1117) da lista.
  const persistidas = provider.isSimulated
    ? persistidasRaw
    : persistidasRaw.filter((op) => !op.isSimulated);

  // Preferir BD/memória de alertas reais; se vazio, fallback da pesquisa live
  const oportunidades =
    persistidas.length > 0
      ? persistidas.map(alertavelParaLista)
      : await listarOportunidades(config);

  const totalPax =
    config.passageiros.adultos + config.passageiros.criancas;
  const malasTotais =
    totalPax * config.bagagem.malasDespachadasPorPassageiro;

  return jsonOk({
    isSimulated: provider.isSimulated,
    fonte:
      persistidas.length > 0
        ? isSupabaseConfigured()
          ? "supabase"
          : "memoria"
        : provider.isSimulated
          ? "mock"
          : "live",
    limiarOportunidadeEur: config.limiarOportunidadeEur,
    limiarSiteCentavos: MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
    limiarSiteBrl: formatarBrlDeCentavos(
      MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
    ),
    limiarAlertaCentavos: MONITOR_DEFAULTS.precoMaximoCentavos,
    limiarAlertaBrl: formatarBrlDeCentavos(
      MONITOR_DEFAULTS.precoMaximoCentavos,
    ),
    /** Limiares = total das 3 passagens (2 adultos + 1 criança), não por pessoa. */
    grupo: {
      adultos: config.passageiros.adultos,
      criancas: config.passageiros.criancas,
      totalPassageiros: totalPax,
      malasPorPassageiro: config.bagagem.malasDespachadasPorPassageiro,
      malasDespachadasTotais: malasTotais,
      limiarEhTotalDoGrupo: true,
    },
    configuracao: config,
    total: oportunidades.length,
    oportunidades,
  });
}
