import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { montarLinkCompra } from "@/lib/flights/booking-link";
import { jsonError, jsonOk, optionsOk } from "@/lib/api/cors";
import { obterOportunidadeSitePorId } from "@/services/opportunities";
import {
  excluirOportunidadePersistida,
  obterOportunidadePersistida,
} from "@/services/monitoring/opportunity-repository";

export function OPTIONS() {
  return optionsOk();
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: rawId } = await context.params;
  const id = decodeURIComponent(rawId);

  let oportunidade = await obterOportunidadePersistida(id);

  if (!oportunidade) {
    oportunidade = await obterOportunidadeSitePorId(id, CONFIGURACAO_PADRAO);
  }

  if (!oportunidade) {
    return jsonError(
      "Oportunidade não encontrada ou já foi excluída.",
      404,
    );
  }

  const compra = montarLinkCompra({
    companhia: oportunidade.companhia,
    origem: oportunidade.origem,
    destino: oportunidade.destino,
    dataIda: oportunidade.dataIda,
  });
  oportunidade = {
    ...oportunidade,
    linkCompra: oportunidade.linkCompra || compra.url,
    linksCompraExtra: oportunidade.linksCompraExtra || compra.alternativas,
    fonteLabel: oportunidade.fonteLabel || compra.fonteLabel,
    companhiaUrl: oportunidade.companhiaUrl || compra.companhiaUrl,
  };

  const eAlerta =
    oportunidade.precoBrlCentavos <= MONITOR_DEFAULTS.precoMaximoCentavos;
  const simulada = Boolean(oportunidade.isSimulated);

  return jsonOk({
    isSimulated: simulada,
    oportunidade,
    eAlertaWhatsApp: eAlerta,
    aviso: simulada
      ? "Esta oferta pode ser de dados de teste. Confirme preço e malas no site antes de comprar — sem compra automática."
      : "O botão abre uma busca (Google/Kayak/Decolar) com a mesma rota e data. Preço e malas podem mudar — confirme no site. Sem compra automática.",
  });
}

/** Soft-delete: some da lista e não volta a notificar. */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: rawId } = await context.params;
  const id = decodeURIComponent(rawId);

  const resultado = await excluirOportunidadePersistida(id);
  if (!resultado.ok) {
    return jsonError(resultado.motivo, 404);
  }

  return jsonOk({
    excluida: true,
    id,
    motivo: resultado.motivo,
  });
}
