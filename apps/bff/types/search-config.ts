import type { AeroportoDestino, AeroportoOrigem } from "./flight";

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
  origem: AeroportoOrigem;
  destino: AeroportoDestino;
  dataInicio: string;
  dataFim: string;
  passageiros: PassageirosConfig;
  bagagem: BagagemConfig;
  limiarOportunidadeEur: number;
  atualizadoEm: string;
}
