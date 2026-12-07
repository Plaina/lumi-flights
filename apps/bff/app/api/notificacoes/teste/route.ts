import {
  PREFERENCIAS_NOTIFICACAO_PADRAO,
  CONFIGURACAO_PADRAO,
} from "@/lib/config/defaults";
import { jsonError, jsonOk, optionsOk } from "@/lib/api/cors";
import {
  enviarAlertaPreco,
  montarAlertaPreco,
} from "@/services/notifications/email";

export function OPTIONS() {
  return optionsOk();
}

export async function POST(request: Request) {
  let body: { email?: string; ativo?: boolean; limiarPrecoEur?: number } = {};

  try {
    body = await request.json();
  } catch {
    return jsonError("JSON inválido no corpo do pedido.");
  }

  const preferencias = {
    ...PREFERENCIAS_NOTIFICACAO_PADRAO,
    email: body.email ?? "",
    ativo: body.ativo ?? false,
    limiarPrecoEur:
      body.limiarPrecoEur ?? PREFERENCIAS_NOTIFICACAO_PADRAO.limiarPrecoEur,
  };

  const alerta = montarAlertaPreco({
    email: preferencias.email,
    origem: CONFIGURACAO_PADRAO.origem,
    destino: CONFIGURACAO_PADRAO.destino,
    precoEur: preferencias.limiarPrecoEur - 50,
  });

  const resultado = await enviarAlertaPreco(alerta, preferencias);

  return jsonOk({
    isSimulated: true,
    resultado,
  });
}
