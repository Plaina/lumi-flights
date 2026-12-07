import type { ConfiguracaoBusca } from "@/types/search-config";
import type { PreferenciasNotificacao } from "@/types/notification";
import type { CompanhiaAerea, FiltrosVoo } from "@/types/flight";

/** Configuração padrão: Portugal → Rio, jan–mar 2027, 2 adultos + 1 criança. */
export const CONFIGURACAO_PADRAO: ConfiguracaoBusca = {
  id: "config-padrao",
  origem: "LIS",
  destino: "GIG",
  dataInicio: "2027-01-01",
  dataFim: "2027-03-31",
  passageiros: {
    adultos: 2,
    criancas: 1,
    idadeCrianca: 11,
  },
  bagagem: {
    malasDespachadasPorPassageiro: 2,
  },
  /** Equivalente aproximado a R$ 15.000 com EUR_BRL_RATE=6 (site). */
  limiarOportunidadeEur: 2500,
  /** Timestamp fixo para dados simulados estáveis no prerender. */
  atualizadoEm: "2026-12-04T12:00:00.000Z",
};

export const FILTROS_PADRAO: FiltrosVoo = {
  precoMaximoEur: null,
  companhias: [],
  duracaoMaximaMinutos: null,
  escalasMaximas: null,
};

export const COMPANHIAS_DISPONIVEIS: CompanhiaAerea[] = [
  "TAP Air Portugal",
  "LATAM",
  "Azul",
  "Iberia",
  "Air France",
  "Lufthansa",
];

export const PREFERENCIAS_NOTIFICACAO_PADRAO: PreferenciasNotificacao = {
  email: "",
  ativo: false,
  limiarPrecoEur: 2500,
  frequenciaMaximaHoras: 24,
};

export const ROTULOS_AEROPORTO = {
  LIS: "Lisboa (LIS)",
  OPO: "Porto (OPO)",
  GIG: "Rio de Janeiro – Galeão (GIG)",
  SDU: "Rio de Janeiro – Santos Dumont (SDU)",
} as const;

export const AVISO_DADOS_SIMULADOS =
  "Os preços e voos exibidos são dados fictícios para demonstração. Nenhuma tarifa real está sendo consultada.";
