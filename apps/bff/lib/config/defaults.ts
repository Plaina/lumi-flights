import type { ConfiguracaoBusca } from "@/types/search-config";
import type { PreferenciasNotificacao } from "@/types/notification";
import type { CompanhiaAerea, FiltrosVoo } from "@/types/flight";
import { ROTULOS_AEROPORTO } from "@/lib/flights/airports";

/** Configuração padrão: Lisboa → Rio, jan–mar 2027, 2 adultos + 1 criança. */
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
  /** Limiar legado em “unidades de preço” (UI usa limiares BRL via env). */
  limiarOportunidadeEur: 15000,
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

export { ROTULOS_AEROPORTO };

export const AVISO_DADOS_SIMULADOS =
  "Os preços e voos exibidos são dados fictícios para demonstração. Nenhuma tarifa real está sendo consultada.";
