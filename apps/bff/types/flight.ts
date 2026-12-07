export type AeroportoOrigem = "LIS" | "OPO";
export type AeroportoDestino = "GIG" | "SDU";

/** Nomes conhecidos + qualquer companhia vinda de API real. */
export type CompanhiaAerea =
  | "TAP Air Portugal"
  | "LATAM"
  | "Azul"
  | "Iberia"
  | "Air France"
  | "Lufthansa"
  | (string & {});

export interface SegmentoVoo {
  origem: string;
  destino: string;
  partida: string;
  chegada: string;
  companhia: CompanhiaAerea;
  numeroVoo: string;
  duracaoMinutos: number;
}

export interface OfertaVoo {
  id: string;
  origem: AeroportoOrigem;
  destino: AeroportoDestino;
  dataIda: string;
  dataVolta: string | null;
  companhiaPrincipal: CompanhiaAerea;
  precoTotalEur: number;
  precoPorPassageiroEur: number;
  duracaoTotalMinutos: number;
  escalas: number;
  segmentos: SegmentoVoo[];
  bagagemIncluida: boolean;
  malasDespachadasPorPassageiro: number;
  /** false = oferta de API real. */
  isSimulated: boolean;
  capturadoEm: string;
  /** Origem da oferta (amadeus | duffel | kiwi | mock). */
  provider?: string;
}

export interface FiltrosVoo {
  precoMaximoEur: number | null;
  companhias: CompanhiaAerea[];
  duracaoMaximaMinutos: number | null;
  escalasMaximas: number | null;
}
