/**
 * Tipos do sistema de monitorização / alertas (Etapa 1).
 * Valores monetários: sempre centavos inteiros (ex.: R$ 9.000,00 → 900000).
 * Tokens WhatsApp NÃO fazem parte destes tipos de persistência.
 */

export type MoedaMonitor = "BRL";

export type CanalNotificacao = "whatsapp";

export type NotificationDeliveryStatus =
  | "pending"
  | "sent"
  | "failed"
  | "skipped";

export type MonitorRunStatus = "running" | "success" | "error";

/** Serviço Baileys externo (Plaina) — não Meta Cloud API. */
export type WhatsAppProvider = "whatsapp_baileys";

/** Configuração persistente do monitor (editável sem republish da app). */
export interface MonitorConfig {
  id: string;
  ativo: boolean;
  moeda: MoedaMonitor;
  /** Limiar total do grupo em centavos. */
  precoMaximoCentavos: number;
  frequenciaMinutos: number;
  origem: "LIS" | "OPO";
  destino: "GIG" | "SDU";
  dataInicio: string;
  dataFim: string;
  adultos: number;
  criancas: number;
  idadeCrianca: number | null;
  malasExigidasTotal: number;
  malasExigidasPorPassageiro: number;
  canalNotificacao: CanalNotificacao;
  umaNotificacaoPorOportunidade: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

/** Destinatário WhatsApp (PII). Sem access token. */
export interface MonitorRecipient {
  id: string;
  monitorConfigId: string;
  ordem: 1 | 2;
  /** E.164, ex. +5511999999999 */
  telefoneE164: string;
  rotulo: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

/**
 * Componentes que entram no fingerprint idempotente.
 * Unicidade garantida na BD por UNIQUE(fingerprint).
 */
export interface OpportunityFingerprintParts {
  origem: string;
  destino: string;
  dataPartidaIso: string;
  companhia: string;
  numeroVoo: string;
  itinerarioKey: string;
  classeTarifaria: string;
  bagagemExigidaMalas: number;
  bagagemConfirmadaMalas: number;
  bagagemCustoAdicionalCentavos: number;
}

export interface OpportunityFingerprint extends OpportunityFingerprintParts {
  id: string;
  fingerprint: string;
  precoPassagensCentavos: number;
  precoTotalCentavos: number;
  moeda: MoedaMonitor;
  disponibilidadeConfirmada: boolean;
  isSimulated: boolean;
  firstSeenAt: string;
  lastSeenAt: string;
}

/** Status de envio individual por destinatário. */
export interface NotificationDelivery {
  id: string;
  fingerprintId: string;
  recipientId: string;
  status: NotificationDeliveryStatus;
  provider: WhatsAppProvider;
  providerMessageId: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  attemptedAt: string | null;
  sentAt: string | null;
  criadoEm: string;
}

export interface MonitorRun {
  id: string;
  monitorConfigId: string;
  status: MonitorRunStatus;
  startedAt: string;
  finishedAt: string | null;
  ofertasPesquisadas: number;
  ofertasElegiveis: number;
  notificacoesEnviadas: number;
  notificacoesFalhadas: number;
  erros: unknown[];
}
