import type { AeroportoDestino, AeroportoOrigem, CompanhiaAerea } from "./flight";

export interface InstantaneoPreco {
  id: string;
  origem: AeroportoOrigem;
  destino: AeroportoDestino;
  dataIda: string;
  companhia: CompanhiaAerea;
  precoTotalEur: number;
  duracaoMinutos: number;
  escalas: number;
  capturadoEm: string;
  isSimulated: true;
}
