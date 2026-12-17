import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { normalizarOfertasParaBrl } from "@/lib/flights/normalize-brl";
import type { FiltrosVoo, OfertaVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import { AmadeusFlightProvider } from "./amadeus-provider";
import { CompositeFlightProvider } from "./composite-provider";
import { DuffelFlightProvider } from "./duffel-provider";
import { KiwiFlightProvider } from "./kiwi-provider";
import { MockFlightProvider } from "./mock-provider";
import { SerpApiGoogleFlightsProvider } from "./serpapi-google-flights-provider";
import { TravelpayoutsFlightProvider } from "./travelpayouts-provider";
import type { FlightProvider } from "./provider";

function criarProviderPadrao(): FlightProvider {
  const reais: FlightProvider[] = [];

  if (SerpApiGoogleFlightsProvider.isConfigured()) {
    reais.push(new SerpApiGoogleFlightsProvider());
  }
  if (TravelpayoutsFlightProvider.isConfigured()) {
    reais.push(new TravelpayoutsFlightProvider());
  }
  if (DuffelFlightProvider.isConfigured()) {
    reais.push(new DuffelFlightProvider());
  }
  if (KiwiFlightProvider.isConfigured()) {
    reais.push(new KiwiFlightProvider());
  }
  // Amadeus self-service foi desactivado; só útil com Enterprise keys
  if (AmadeusFlightProvider.isConfigured()) {
    reais.push(new AmadeusFlightProvider());
  }

  const forcarMock =
    (process.env.FLIGHT_USE_MOCK || "").toLowerCase() === "true";
  const permitirMockFallback =
    (process.env.FLIGHT_MOCK_FALLBACK || "true").toLowerCase() !== "false";

  if (forcarMock) {
    return new MockFlightProvider();
  }

  if (reais.length === 0) {
    if (permitirMockFallback) {
      console.warn(
        "[flights] Nenhuma API real configurada — mock activo. Defina SERPAPI_API_KEY e/ou TRAVELPAYOUTS_TOKEN.",
      );
      return new MockFlightProvider();
    }
    throw new Error(
      "Nenhuma API de voos configurada. Defina SERPAPI_API_KEY ou TRAVELPAYOUTS_TOKEN.",
    );
  }

  console.info(
    `[flights] Provedores activos: ${reais.map((p) => p.nome).join(", ")}`,
  );
  return new CompositeFlightProvider(reais);
}

let providerAtual: FlightProvider = criarProviderPadrao();

export function definirFlightProvider(provider: FlightProvider): void {
  providerAtual = provider;
}

export function obterFlightProvider(): FlightProvider {
  return providerAtual;
}

export function reiniciarFlightProvider(): FlightProvider {
  providerAtual = criarProviderPadrao();
  return providerAtual;
}

export async function buscarVoos(
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
  filtros?: FiltrosVoo,
): Promise<OfertaVoo[]> {
  // Preço máximo é em BRL — filtrar só depois da conversão.
  const filtrosSemPreco = filtros
    ? { ...filtros, precoMaximoEur: null }
    : undefined;
  const ofertas = await providerAtual.buscarOfertas(config, filtrosSemPreco);
  const emBrl = normalizarOfertasParaBrl(ofertas);
  if (filtros?.precoMaximoEur != null) {
    return emBrl.filter((o) => o.precoTotalEur <= filtros.precoMaximoEur!);
  }
  return emBrl;
}

export function listarProvidersConfigurados(): string[] {
  const nomes: string[] = [];
  if (SerpApiGoogleFlightsProvider.isConfigured()) nomes.push("google_flights");
  if (TravelpayoutsFlightProvider.isConfigured()) nomes.push("travelpayouts");
  if (DuffelFlightProvider.isConfigured()) nomes.push("duffel");
  if (KiwiFlightProvider.isConfigured()) nomes.push("kiwi");
  if (AmadeusFlightProvider.isConfigured()) nomes.push("amadeus");
  if (nomes.length === 0) nomes.push("mock");
  return nomes;
}
