import type { CodigoIata } from "./flight";

export interface PassageirosConfig {
  adultos: number;
  criancas: number;
  /** Idade em anos; usada apenas para a criança configurada. */
  idadeCrianca: number | null;
}

export interface BagagemConfig {
  malasDespachadasPorPassageiro: number;
}

export interface ConfiguracaoBusca {
  id: string;
  origem: CodigoIata;
  destino: CodigoIata;
  dataInicio: string;
  dataFim: string;
  passageiros: PassageirosConfig;
  bagagem: BagagemConfig;
  limiarOportunidadeEur: number;
  atualizadoEm: string;
}
