import type {
  AlertaPreco,
  PreferenciasNotificacao,
  ResultadoEnvioEmail,
} from "@/types/notification";

/**
 * Stub de notificações por e-mail.
 * Não envia mensagens reais — apenas prepara a estrutura para integração futura
 * (Resend, SendGrid, Supabase Edge Functions, etc.).
 */
export async function enviarAlertaPreco(
  alerta: AlertaPreco,
  preferencias: PreferenciasNotificacao,
): Promise<ResultadoEnvioEmail> {
  if (!preferencias.ativo) {
    return {
      enviado: false,
      motivo: "Notificações desativadas nas preferências.",
    };
  }

  if (!preferencias.email.trim()) {
    return {
      enviado: false,
      motivo: "E-mail de destino não configurado.",
    };
  }

  if (alerta.precoEur > preferencias.limiarPrecoEur) {
    return {
      enviado: false,
      motivo: "Preço acima do limiar configurado.",
    };
  }

  // Integração real ainda não implementada de propósito.
  console.info("[Lumi Flights] Alerta simulado (não enviado):", {
    para: preferencias.email,
    assunto: alerta.assunto,
    precoEur: alerta.precoEur,
    rota: `${alerta.origem} → ${alerta.destino}`,
  });

  return {
    enviado: false,
    motivo:
      "Camada de e-mail preparada, mas o envio real ainda não está ligado. Nenhum e-mail foi enviado.",
  };
}

export function montarAlertaPreco(params: {
  email: string;
  origem: string;
  destino: string;
  precoEur: number;
}): AlertaPreco {
  return {
    para: params.email,
    assunto: `[Lumi Flights] Oportunidade: ${params.origem} → ${params.destino}`,
    corpo: `Foi detectado um preço simulado de €${params.precoEur} na rota ${params.origem} → ${params.destino}. Este alerta é apenas estrutural — nenhum e-mail real é enviado nesta fase.`,
    precoEur: params.precoEur,
    origem: params.origem,
    destino: params.destino,
    isSimulated: true,
  };
}
