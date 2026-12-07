import type { FiltrosVoo, OfertaVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";

/**
 * Contrato para provedores de voos.
 * Implementações futuras (Amadeus, etc.) devem respeitar esta interface
 * sem alterar a UI. Não inclui compra nem booking.
 */
export interface FlightProvider {
  readonly nome: string;
  readonly isSimulated: boolean;
  buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]>;
}
