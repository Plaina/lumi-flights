import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { montarLinkCompra } from "@/lib/flights/booking-link";
import { formatarBrlDeCentavos } from "@/lib/money/cents";
import { enviarWhatsAppTexto } from "@/services/notifications/whatsapp-notifier";
import type { OfertaAnalisada } from "./price-analyzer";
import {
  guardarOportunidadePersistida,
  marcarNotificadoPersistido,
} from "./opportunity-repository";
import type { OportunidadeAlertavel } from "./store";

function montarLink(id: string): string {
  return `${MONITOR_DEFAULTS.publicWebUrl}/#/oportunidade/${encodeURIComponent(id)}`;
}

function montarMensagem(op: OportunidadeAlertavel): string {
  return [
    "✈️ *Lumi Flights* — encontramos a passagem perfeita!",
    "",
    `*${op.origem} → ${op.destino}*`,
    op.companhia,
    `Data: ${op.dataIda}`,
    `Total do grupo: *${formatarBrlDeCentavos(op.precoBrlCentavos)}*`,
    `(limiar: ${formatarBrlDeCentavos(MONITOR_DEFAULTS.precoMaximoCentavos)})`,
    "",
    `📍 Origem da oferta: *${op.fonteLabel}*`,
    "Abrir para confirmar e comprar:",
    op.linkCompra,
    "",
    "Detalhes no Lumi Flights:",
    op.link,
    "",
    "⚠️ Dados simulados nesta fase — confirme a tarifa antes de comprar. Sem compra automática.",
  ].join("\n");
}

export function construirOportunidade(
  analisada: OfertaAnalisada,
): OportunidadeAlertavel {
  const id = `op-${analisada.fingerprint.slice(0, 24).replace(/\|/g, "-")}-${analisada.oferta.id}`;
  const link = montarLink(id);
  const compra = montarLinkCompra({
    companhia: analisada.oferta.companhiaPrincipal,
    origem: analisada.oferta.origem,
    destino: analisada.oferta.destino,
    dataIda: analisada.oferta.dataIda,
  });

  return {
    id,
    fingerprint: analisada.fingerprint,
    origem: analisada.oferta.origem,
    destino: analisada.oferta.destino,
    dataIda: analisada.oferta.dataIda,
    companhia: analisada.oferta.companhiaPrincipal,
    numeroVoo: analisada.oferta.segmentos[0]?.numeroVoo ?? "",
    escalas: analisada.oferta.escalas,
    duracaoMinutos: analisada.oferta.duracaoTotalMinutos,
    precoEurCentavos: analisada.precoEurCentavos,
    precoBrlCentavos: analisada.precoBrlCentavos,
    bagagemExigidaMalas: analisada.bagagemExigidaMalas,
    bagagemConfirmadaMalas: analisada.bagagemConfirmadaMalas,
    bagagemCustoAdicionalCentavos: analisada.bagagemCustoAdicionalCentavos,
    disponibilidadeConfirmada: analisada.disponibilidadeConfirmada,
    isSimulated: Boolean(analisada.oferta.isSimulated),
    link,
    linkCompra: compra.url,
    fonteLabel: compra.fonteLabel,
    companhiaUrl: compra.companhiaUrl,
    detectadaEm: new Date().toISOString(),
  };
}

/** Guarda no Supabase/memória sem enviar WhatsApp (ofertas até R$ 15k). */
export async function persistirOportunidade(
  analisada: OfertaAnalisada,
): Promise<OportunidadeAlertavel> {
  const oportunidade = construirOportunidade(analisada);
  await guardarOportunidadePersistida(oportunidade);
  return oportunidade;
}

export async function notificarOportunidade(
  analisada: OfertaAnalisada,
  destinoWhatsapp = MONITOR_DEFAULTS.whatsappDestino,
): Promise<{
  oportunidade: OportunidadeAlertavel;
  whatsapp: Awaited<ReturnType<typeof enviarWhatsAppTexto>>;
}> {
  const oportunidade = await persistirOportunidade(analisada);

  const whatsapp = await enviarWhatsAppTexto({
    number: destinoWhatsapp,
    text: montarMensagem(oportunidade),
  });

  if (whatsapp.enviado) {
    await marcarNotificadoPersistido(analisada.fingerprint);
  }

  return { oportunidade, whatsapp };
}
