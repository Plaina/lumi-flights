import { jsonError, jsonOk, optionsOk } from "@/lib/api/cors";
import {
  enviarWhatsAppTexto,
  isWhatsAppBaileysConfigured,
} from "@/services/notifications/whatsapp-notifier";

export function OPTIONS() {
  return optionsOk();
}

/**
 * Teste manual do Baileys (só servidor).
 * POST { "number": "5599999999999", "text": "Olá" }
 * Não expõe a API key ao Flutter — a key fica no .env.local do BFF.
 */
export async function POST(request: Request) {
  if (!isWhatsAppBaileysConfigured()) {
    return jsonError(
      "WHATSAPP_BAILEYS_URL / WHATSAPP_BAILEYS_API_KEY em falta no BFF.",
      503,
    );
  }

  let body: { number?: string; text?: string } = {};
  try {
    body = await request.json();
  } catch {
    return jsonError("JSON inválido.");
  }

  if (!body.number?.trim() || !body.text?.trim()) {
    return jsonError('Campos obrigatórios: "number" e "text".');
  }

  const resultado = await enviarWhatsAppTexto({
    number: body.number.trim(),
    text: body.text.trim(),
  });

  return jsonOk({
    provider: "whatsapp_baileys",
    resultado,
  });
}
