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
  const extras = (op.linksCompraExtra || [])
    .map((l) => `• ${l.label}: ${l.url}`)
    .join("\n");

  const pax =
    MONITOR_DEFAULTS.malasExigidasTotal /
    MONITOR_DEFAULTS.malasExigidasPorPassageiro;
  const linhas = [
    "✈️ *Lumi Flights* — encontramos a passagem perfeita!",
    "",
    `*${op.origem} → ${op.destino}*`,
    op.companhia,
    `Data: ${op.dataIda}`,
    `Total do grupo (${pax} pax): *${formatarBrlDeCentavos(op.precoBrlCentavos)}*`,
    `(alerta WhatsApp se total < ${formatarBrlDeCentavos(MONITOR_DEFAULTS.precoMaximoCentavos)})`,
    `Meta bagagem: ${MONITOR_DEFAULTS.malasExigidasPorPassageiro} malas/pax = ${MONITOR_DEFAULTS.malasExigidasTotal} despachadas`,
    op.bagagemConfirmadaMalas > 0
      ? `API sugeriu bagagem incluída — *confirme as ${op.bagagemExigidaMalas} malas no site*`
      : "Bagagem: *a confirmar no site* (APIs raramente garantem malas)",
    "",
    `📍 ${op.fonteLabel}`,
    "Comparar e comprar (abre *busca* com o grupo, não reserva automática):",
    `• Google Flights: ${op.linkCompra}`,
  ];
  if (extras) linhas.push(extras);
  linhas.push(
    "",
    "Detalhes no Lumi Flights:",
    op.link,
    "",
    "⚠️ Confirme preço, datas e as 6 malas no site antes de comprar. Sem compra automática.",
  );
  return linhas.join("\n");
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
    linksCompraExtra: compra.alternativas,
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
