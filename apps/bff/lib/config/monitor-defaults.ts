/**
 * Defaults do monitor de alertas (editáveis via env, sem republish da app).
 * Valores monetários em centavos BRL.
 */

export const MONITOR_DEFAULTS = {
  /** Alerta WhatsApp: R$ 12.000,00 */
  precoMaximoCentavos: Number(
    process.env.MONITOR_PRECO_MAXIMO_CENTAVOS || 1_200_000,
  ),
  /** Destaque no site: R$ 15.000,00 (mais amplo que o alerta). */
  sitePrecoMaximoCentavos: Number(
    process.env.SITE_PRECO_MAXIMO_CENTAVOS || 1_500_000,
  ),
  /** Destinatário dos alertas (DDI+DDD+número). */
  whatsappDestino: (
    process.env.MONITOR_WHATSAPP_DESTINO || "5524988362454"
  ).replace(/\D/g, ""),
  /** URL do site Flutter Web (deep link das oportunidades). */
  publicWebUrl: (
    process.env.PUBLIC_WEB_URL || "http://localhost:8080"
  ).replace(/\/$/, ""),
  /**
   * Taxa EUR→BRL só para dados simulados (mock em EUR).
   * Não inventa tarifas reais — só converte o mock para comparar com limiar BRL.
   */
  eurBrlRate: Number(process.env.EUR_BRL_RATE || 6),
  /**
   * Meta do grupo: 2 malas despachadas × 3 passageiros = 6.
   * Limiares (12k/15k) comparam o TOTAL das 3 passagens, não o preço por pessoa.
   * As APIs quase nunca garantem as 6 malas — confirmação é no site de compra.
   */
  malasExigidasTotal: 6,
  malasExigidasPorPassageiro: 2,
} as const;
