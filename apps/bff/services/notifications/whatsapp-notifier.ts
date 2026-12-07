/**
 * Notifier WhatsApp via serviço Baileys em apps/whatsapp (mesmo monorepo).
 * O BFF NÃO embute Baileys — só chama POST {WHATSAPP_BAILEYS_URL}/send.
 *
 * Local: npm run dev:whatsapp → http://localhost:3003
 * Cloud: Railway com Root Directory = apps/whatsapp
 *
 * Secrets (só servidor / .env.local):
 *   WHATSAPP_BAILEYS_URL
 *   WHATSAPP_BAILEYS_API_KEY
 */

export interface WhatsAppSendInput {
  /** E.164 (+5511999999999) ou só dígitos com DDI (5511999999999). */
  number: string;
  text: string;
}

export interface WhatsAppSendResult {
  enviado: boolean;
  provider: "whatsapp_baileys";
  providerMessageId: string | null;
  statusCode: number | null;
  motivo: string;
}

function obterConfigBaileys(): { url: string; apiKey: string } | null {
  const url = process.env.WHATSAPP_BAILEYS_URL?.trim();
  const apiKey = process.env.WHATSAPP_BAILEYS_API_KEY?.trim();
  if (!url || !apiKey) return null;
  return { url: url.replace(/\/$/, ""), apiKey };
}

/** Converte E.164 (+55...) para o formato do Baileys (só dígitos com DDI). */
export function normalizarNumeroBaileys(number: string): string {
  const digits = number.replace(/\D/g, "");
  if (!digits) {
    throw new Error("Número WhatsApp vazio ou inválido.");
  }
  return digits;
}

export function isWhatsAppBaileysConfigured(): boolean {
  return obterConfigBaileys() !== null;
}

/**
 * Envia texto via Baileys externo.
 * Não regista na BD — isso fica a cargo do notification-manager (etapas seguintes).
 */
export async function enviarWhatsAppTexto(
  input: WhatsAppSendInput,
): Promise<WhatsAppSendResult> {
  const config = obterConfigBaileys();
  if (!config) {
    return {
      enviado: false,
      provider: "whatsapp_baileys",
      providerMessageId: null,
      statusCode: null,
      motivo:
        "WhatsApp Baileys não configurado. Defina WHATSAPP_BAILEYS_URL e WHATSAPP_BAILEYS_API_KEY no .env.local do BFF.",
    };
  }

  let number: string;
  try {
    number = normalizarNumeroBaileys(input.number);
  } catch (err) {
    return {
      enviado: false,
      provider: "whatsapp_baileys",
      providerMessageId: null,
      statusCode: null,
      motivo: err instanceof Error ? err.message : "Número inválido.",
    };
  }

  const endpoint = `${config.url}/send`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        number,
        text: input.text,
      }),
    });

    const raw = await response.text();
    let parsed: { id?: string; messageId?: string; error?: string } = {};
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {};
    } catch {
      // corpo não-JSON — usar texto cru no motivo
    }

    if (!response.ok) {
      return {
        enviado: false,
        provider: "whatsapp_baileys",
        providerMessageId: null,
        statusCode: response.status,
        motivo:
          parsed.error ||
          raw ||
          `Falha HTTP ${response.status} ao chamar ${endpoint}`,
      };
    }

    return {
      enviado: true,
      provider: "whatsapp_baileys",
      providerMessageId: parsed.messageId || parsed.id || null,
      statusCode: response.status,
      motivo: "Mensagem aceite pelo serviço Baileys.",
    };
  } catch (err) {
    return {
      enviado: false,
      provider: "whatsapp_baileys",
      providerMessageId: null,
      statusCode: null,
      motivo:
        err instanceof Error
          ? `Erro de rede ao contactar Baileys (${config.url}): ${err.message}`
          : "Erro de rede desconhecido ao contactar Baileys.",
    };
  }
}
