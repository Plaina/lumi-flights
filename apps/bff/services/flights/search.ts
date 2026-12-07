import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import type { FiltrosVoo, OfertaVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import { MockFlightProvider } from "./mock-provider";
import type { FlightProvider } from "./provider";

let providerAtual: FlightProvider = new MockFlightProvider();

/** Permite trocar o provedor (ex.: futuro adapter real) sem mudar a UI. */
export function definirFlightProvider(provider: FlightProvider): void {
  providerAtual = provider;
}

export function obterFlightProvider(): FlightProvider {
  return providerAtual;
}

export async function buscarVoos(
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
  filtros?: FiltrosVoo,
): Promise<OfertaVoo[]> {
  return providerAtual.buscarOfertas(config, filtros);
}
