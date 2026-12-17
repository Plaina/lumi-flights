import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { formatarBrlDeCentavos } from "@/lib/money/cents";
import { buscarVoos, obterFlightProvider } from "@/services/flights/search";
import type { ConfiguracaoBusca } from "@/types/search-config";
import {
  notificarOportunidade,
  persistirOportunidade,
} from "./notification-manager";
import { analisarOferta } from "./price-analyzer";
import { jaNotificadoPersistido } from "./opportunity-repository";

export interface MonitorRunResult {
  startedAt: string;
  finishedAt: string;
  limiarBrl: string;
  limiarCentavos: number;
  limiarSiteCentavos: number;
  destinatario: string;
  ofertasPesquisadas: number;
  ofertasElegiveis: number;
  oportunidadesPersistidas: number;
  notificacoesEnviadas: number;
  notificacoesFalhadas: number;
  oportunidades: Array<{
    id: string;
    rota: string;
    precoBrl: string;
    link: string;
    linkCompra: string;
    whatsappEnviado: boolean;
    motivoWhatsapp: string;
  }>;
  isSimulated: boolean;
}

export async function executarMonitor(
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
): Promise<MonitorRunResult> {
  const startedAt = new Date().toISOString();
  const ofertas = await buscarVoos(config);

  // Até R$ 15k → guardar no site; WhatsApp só < R$ 12k e ainda não notificada
  const noSite = ofertas
    .map((o) =>
      analisarOferta(o, {
        precoMaximoCentavos: MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
        ignorarIdempotencia: true,
      }),
    )
    .filter((a) => a.elegivel)
    .sort((a, b) => a.precoBrlCentavos - b.precoBrlCentavos);

  let persistidas = 0;
  for (const item of noSite) {
    await persistirOportunidade(item);
    persistidas += 1;
  }

  const candidatasAlerta = [];
  for (const item of noSite) {
    if (item.precoBrlCentavos > MONITOR_DEFAULTS.precoMaximoCentavos) continue;
    if (await jaNotificadoPersistido(item.fingerprint)) continue;
    candidatasAlerta.push(item);
  }

  const oportunidades: MonitorRunResult["oportunidades"] = [];
  let enviadas = 0;
  let falhadas = 0;

  // Até 3 alertas por ciclo (as mais baratas ainda não notificadas).
  for (const candidata of candidatasAlerta.slice(0, 3)) {
    const { oportunidade, whatsapp } = await notificarOportunidade(candidata);
    if (whatsapp.enviado) enviadas += 1;
    else falhadas += 1;

    oportunidades.push({
      id: oportunidade.id,
      rota: `${oportunidade.origem} → ${oportunidade.destino}`,
      precoBrl: formatarBrlDeCentavos(oportunidade.precoBrlCentavos),
      link: oportunidade.link,
      linkCompra: oportunidade.linkCompra,
      whatsappEnviado: whatsapp.enviado,
      motivoWhatsapp: whatsapp.motivo,
    });
  }

  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    limiarBrl: formatarBrlDeCentavos(MONITOR_DEFAULTS.precoMaximoCentavos),
    limiarCentavos: MONITOR_DEFAULTS.precoMaximoCentavos,
    limiarSiteCentavos: MONITOR_DEFAULTS.sitePrecoMaximoCentavos,
    destinatario: MONITOR_DEFAULTS.whatsappDestino,
    ofertasPesquisadas: ofertas.length,
    ofertasElegiveis: candidatasAlerta.length,
    oportunidadesPersistidas: persistidas,
    notificacoesEnviadas: enviadas,
    notificacoesFalhadas: falhadas,
    oportunidades,
    isSimulated: obterFlightProvider().isSimulated,
  };
}
