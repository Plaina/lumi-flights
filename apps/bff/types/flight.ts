/** Código IATA (ex.: GRU, GIG, LIS). */
export type CodigoIata = string;
/** @deprecated use CodigoIata */
export type AeroportoOrigem = CodigoIata;
/** @deprecated use CodigoIata */
export type AeroportoDestino = CodigoIata;

/** Nomes conhecidos + qualquer companhia vinda de API real. */
export type CompanhiaAerea =
  | "TAP Air Portugal"
  | "LATAM"
  | "Azul"
  | "GOL"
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
  origem: CodigoIata;
  destino: CodigoIata;
  dataIda: string;
  dataVolta: string | null;
  companhiaPrincipal: CompanhiaAerea;
  /**
   * Valor total do grupo. Após normalização no search = BRL.
   * Nome histórico `precoTotalEur` mantido por compatibilidade da API.
   */
  precoTotalEur: number;
  precoPorPassageiroEur: number;
  /** Moeda dos campos de preço (após normalize: sempre BRL). */
  moeda?: "EUR" | "BRL";
  duracaoTotalMinutos: number;
  escalas: number;
  segmentos: SegmentoVoo[];
  bagagemIncluida: boolean;
  malasDespachadasPorPassageiro: number;
  /** false = oferta de API real. */
  isSimulated: boolean;
  capturadoEm: string;
  /** Origem da oferta (amadeus | duffel | kiwi | mock | google_flights_serpapi). */
  provider?: string;
}

export interface FiltrosVoo {
  /** Preço máximo em BRL (após normalização). */
  precoMaximoEur: number | null;
  companhias: CompanhiaAerea[];
  duracaoMaximaMinutos: number | null;
  escalasMaximas: number | null;
}
