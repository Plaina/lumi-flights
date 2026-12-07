export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type MonitorConfigRow = {
  id: string;
  ativo: boolean;
  moeda: string;
  preco_maximo_centavos: number;
  frequencia_minutos: number;
  origem: string;
  destino: string;
  data_inicio: string;
  data_fim: string;
  adultos: number;
  criancas: number;
  idade_crianca: number | null;
  malas_exigidas_total: number;
  malas_exigidas_por_passageiro: number;
  canal_notificacao: string;
  uma_notificacao_por_oportunidade: boolean;
  criado_em: string;
  atualizado_em: string;
};

type MonitorRecipientRow = {
  id: string;
  monitor_config_id: string;
  ordem: number;
  telefone_e164: string;
  rotulo: string;
  ativo: boolean;
  criado_em: string;
  atualizado_em: string;
};

type OpportunityFingerprintRow = {
  id: string;
  fingerprint: string;
  origem: string;
  destino: string;
  data_partida: string;
  companhia: string;
  numero_voo: string;
  itinerario_key: string;
  classe_tarifaria: string;
  bagagem_exigida_malas: number;
  bagagem_confirmada_malas: number;
  bagagem_custo_adicional_centavos: number;
  preco_passagens_centavos: number;
  preco_total_centavos: number;
  moeda: string;
  disponibilidade_confirmada: boolean;
  is_simulated: boolean;
  first_seen_at: string;
  last_seen_at: string;
  /** Deep link id (op-… / oport-site-…). */
  publico_id: string | null;
  duracao_minutos: number;
  escalas: number;
  preco_eur_centavos: number;
  link_lumi: string;
  link_compra: string;
  fonte_label: string;
  companhia_url: string;
  /** Soft-delete: null = ativa na lista. */
  excluido_em: string | null;
};

type NotificationDeliveryRow = {
  id: string;
  fingerprint_id: string;
  recipient_id: string;
  status: string;
  provider: string;
  provider_message_id: string | null;
  error_code: string | null;
  error_message: string | null;
  attempted_at: string | null;
  sent_at: string | null;
  criado_em: string;
};

type MonitorRunRow = {
  id: string;
  monitor_config_id: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  ofertas_pesquisadas: number;
  ofertas_elegiveis: number;
  notificacoes_enviadas: number;
  notificacoes_falhadas: number;
  erros: Json;
};

export interface Database {
  public: {
    Tables: {
      search_configs: {
        Row: {
          id: string;
          origem: string;
          destino: string;
          data_inicio: string;
          data_fim: string;
          adultos: number;
          criancas: number;
          idade_crianca: number | null;
          malas_despachadas_por_passageiro: number;
          limiar_oportunidade_eur: number;
          atualizado_em: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["search_configs"]["Row"],
          "atualizado_em"
        > & { atualizado_em?: string };
        Update: Partial<Database["public"]["Tables"]["search_configs"]["Row"]>;
      };
      price_snapshots: {
        Row: {
          id: string;
          origem: string;
          destino: string;
          data_ida: string;
          companhia: string;
          preco_total_eur: number;
          duracao_minutos: number;
          escalas: number;
          capturado_em: string;
          is_simulated: boolean;
        };
        Insert: Omit<
          Database["public"]["Tables"]["price_snapshots"]["Row"],
          "capturado_em"
        > & { capturado_em?: string };
        Update: Partial<Database["public"]["Tables"]["price_snapshots"]["Row"]>;
      };
      opportunities: {
        Row: {
          id: string;
          oferta_id: string;
          motivo: string;
          economia_estimada_eur: number;
          preco_total_eur: number;
          origem: string;
          destino: string;
          companhia: string;
          detectada_em: string;
          is_simulated: boolean;
        };
        Insert: Omit<
          Database["public"]["Tables"]["opportunities"]["Row"],
          "detectada_em"
        > & { detectada_em?: string };
        Update: Partial<Database["public"]["Tables"]["opportunities"]["Row"]>;
      };
      notification_preferences: {
        Row: {
          id: string;
          email: string;
          ativo: boolean;
          limiar_preco_eur: number;
          frequencia_maxima_horas: number;
          atualizado_em: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["notification_preferences"]["Row"],
          "atualizado_em"
        > & { atualizado_em?: string };
        Update: Partial<
          Database["public"]["Tables"]["notification_preferences"]["Row"]
        >;
      };
      monitor_configs: {
        Row: MonitorConfigRow;
        Insert: Omit<MonitorConfigRow, "id" | "criado_em" | "atualizado_em"> & {
          id?: string;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: Partial<MonitorConfigRow>;
      };
      monitor_recipients: {
        Row: MonitorRecipientRow;
        Insert: Omit<
          MonitorRecipientRow,
          "id" | "criado_em" | "atualizado_em"
        > & {
          id?: string;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: Partial<MonitorRecipientRow>;
      };
      opportunity_fingerprints: {
        Row: OpportunityFingerprintRow;
        Insert: Omit<
          OpportunityFingerprintRow,
          "id" | "first_seen_at" | "last_seen_at"
        > & {
          id?: string;
          first_seen_at?: string;
          last_seen_at?: string;
        };
        Update: Partial<OpportunityFingerprintRow>;
      };
      notification_deliveries: {
        Row: NotificationDeliveryRow;
        Insert: Omit<NotificationDeliveryRow, "id" | "criado_em"> & {
          id?: string;
          criado_em?: string;
        };
        Update: Partial<NotificationDeliveryRow>;
      };
      monitor_runs: {
        Row: MonitorRunRow;
        Insert: Omit<MonitorRunRow, "id" | "started_at"> & {
          id?: string;
          started_at?: string;
        };
        Update: Partial<MonitorRunRow>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
