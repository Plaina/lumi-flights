import { resolverConfiguracao } from "@/lib/config/resolve-search";
import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { formatarBrlDeCentavos } from "@/lib/money/cents";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { jsonOk, optionsOk } from "@/lib/api/cors";
import { listarOportunidades } from "@/services/opportunities";
import { listarOportunidadesPersistidas } from "@/services/monitoring/opportunity-repository";
import type { OportunidadeAlertavel } from "@/services/monitoring/store";

export function OPTIONS() {
  return optionsOk();
}

function alertavelParaLista(op: OportunidadeAlertavel) {
  const limiarAlerta = MONITOR_DEFAULTS.precoMaximoCentavos;
  return {
    id: op.id,
    motivo:
      op.precoBrlCentavos <= limiarAlerta
        ? "abaixo_do_limiar"
        : "menor_preco_periodo",
    economiaEstimadaEur: Math.max(
      0,
      Math.round(
        MONITOR_DEFAULTS.sitePrecoMaximoCentavos /
          100 /
          MONITOR_DEFAULTS.eurBrlRate -
          op.precoEurCentavos / 100,
      ),
    ),
    detectadaEm: op.detectadaEm,
    isSimulated: true,
    linkCompra: op.linkCompra,
    fonteLabel: op.fonteLabel,
    precoBrlCentavos: op.precoBrlCentavos,
    oferta: {
      id: op.id,
      origem: op.origem,
      destino: op.destino,
      dataIda: op.dataIda,
      companhiaPrincipal: op.companhia,
      precoTotalEur: op.precoEurCentavos / 100,
      duracaoTotalMinutos: op.duracaoMinutos,
      escalas: op.escalas,
      capturadoEm: op.detectadaEm,
    },
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = resolverConfiguracao(url.searchParams);

  const persistidas = await listarOportunidadesPersistidas({
    origem: config.origem,
    destino: config.destino,
  });

  // Preferir BD/memória de alertas; se vazio, fallback mock do site
  const oportunidades =
    persistidas.length > 0
      ? persistidas.map(alertavelParaLista)
      : await listarOportunidades(config);

  return jsonOk({
    isSimulated: true,
    fonte: persistidas.length > 0
      ? isSupabaseConfigured()
        ? "supabase"
        : "memoria"
      : "mock",
    limiarOportunidadeEur: config.limiarOportunidadeEur,
    limiarSiteCentavos: MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
    limiarSiteBrl: formatarBrlDeCentavos(
      MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
    ),
    limiarAlertaCentavos: MONITOR_DEFAULTS.precoMaximoCentavos,
    limiarAlertaBrl: formatarBrlDeCentavos(
      MONITOR_DEFAULTS.precoMaximoCentavos,
    ),
    configuracao: config,
    total: oportunidades.length,
    oportunidades,
  });
}
