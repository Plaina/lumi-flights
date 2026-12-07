import { jsonOk, optionsOk } from "@/lib/api/cors";
import { AmadeusFlightProvider } from "@/services/flights/amadeus-provider";
import { DuffelFlightProvider } from "@/services/flights/duffel-provider";
import { KiwiFlightProvider } from "@/services/flights/kiwi-provider";
import { SerpApiGoogleFlightsProvider } from "@/services/flights/serpapi-google-flights-provider";
import {
  listarProvidersConfigurados,
  obterFlightProvider,
} from "@/services/flights/search";

export function OPTIONS() {
  return optionsOk();
}

export async function GET() {
  const activo = obterFlightProvider();
  return jsonOk({
    activo: {
      nome: activo.nome,
      isSimulated: activo.isSimulated,
    },
    configurados: listarProvidersConfigurados(),
    disponiveis: [
      {
        id: "google_flights",
        nome: "Google Flights (SerpAPI)",
        recomendado: true,
        configurado: SerpApiGoogleFlightsProvider.isConfigured(),
        env: ["SERPAPI_API_KEY"],
        registo: "https://serpapi.com/",
        notas: "Free tier (~250 searches/mês). Melhor opção rápida pós-Amadeus.",
      },
      {
        id: "duffel",
        nome: "Duffel",
        recomendado: true,
        configurado: DuffelFlightProvider.isConfigured(),
        env: ["DUFFEL_API_KEY"],
        registo: "https://duffel.com/",
        notas: "Sandbox imediato; live precisa KYC. Ofertas bookable.",
      },
      {
        id: "kiwi",
        nome: "Kiwi Tequila",
        recomendado: false,
        configurado: KiwiFlightProvider.isConfigured(),
        env: ["TEQUILA_API_KEY"],
        registo: "https://tequila.kiwi.com/",
        notas: "Novos parceiros só por convite.",
      },
      {
        id: "amadeus",
        nome: "Amadeus Enterprise",
        recomendado: false,
        configurado: AmadeusFlightProvider.isConfigured(),
        env: ["AMADEUS_CLIENT_ID", "AMADEUS_CLIENT_SECRET", "AMADEUS_HOSTNAME"],
        registo: "https://developers.amadeus.com/",
        notas: "Self-service desactivado. Só Enterprise / contrato.",
      },
      {
        id: "mock",
        nome: "Mock (dados fictícios)",
        recomendado: false,
        configurado: true,
        env: ["FLIGHT_USE_MOCK", "FLIGHT_MOCK_FALLBACK"],
        registo: null,
        notas: "Fallback local quando não há keys.",
      },
    ],
    proximosPossiveis: [
      {
        id: "searchapi_google_flights",
        nome: "SearchAPI Google Flights",
        registo: "https://www.searchapi.io/",
        notas: "Alternativa à SerpAPI (mesmo tipo de dados).",
      },
      {
        id: "travelpayouts",
        nome: "Travelpayouts / Aviasales",
        registo: "https://www.travelpayouts.com/",
        notas: "Affiliate + search; bom para preços, menos “NDC puro”.",
      },
    ],
  });
}
