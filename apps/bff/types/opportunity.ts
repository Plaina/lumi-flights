import type { OfertaVoo } from "./flight";

export type MotivoOportunidade =
  | "abaixo_do_limiar"
  | "menor_preco_periodo"
  | "direto_com_bom_preco";

export interface Oportunidade {
  id: string;
  oferta: OfertaVoo;
  motivo: MotivoOportunidade;
  economiaEstimadaEur: number;
  detectadaEm: string;
  isSimulated: boolean;
}
